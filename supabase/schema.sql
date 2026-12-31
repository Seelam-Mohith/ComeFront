create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Come Front',
  join_code text not null unique,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  person_id text not null check (person_id in ('p1', 'p2')),
  display_name text not null default '',
  reminders_enabled boolean not null default true,
  reminder_hour int not null default 8 check (reminder_hour between 0 and 23),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create or replace function public.my_workspace_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select workspace_id from public.workspace_members where user_id = auth.uid();
$$;

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;

drop policy if exists "workspaces select members" on public.workspaces;
create policy "workspaces select members" on public.workspaces
  for select to authenticated using (id in (select public.my_workspace_ids()));

drop policy if exists "workspaces insert authenticated" on public.workspaces;
create policy "workspaces insert authenticated" on public.workspaces
  for insert to authenticated with check (auth.uid() is not null);

drop policy if exists "workspaces update members" on public.workspaces;
create policy "workspaces update members" on public.workspaces
  for update to authenticated using (id in (select public.my_workspace_ids()))
  with check (id in (select public.my_workspace_ids()));

drop policy if exists "members read own" on public.workspace_members;
create policy "members read own" on public.workspace_members
  for select to authenticated using (user_id = auth.uid() or workspace_id in (select public.my_workspace_ids()));

create or replace function public.enforce_max_two_members()
returns trigger
language plpgsql
as $$
begin
  if (select count(*) from public.workspace_members where workspace_id = new.workspace_id) > 2 then
    raise exception 'This space is full';
  end if;
  return new;
end;
$$;

drop trigger if exists workspace_members_max_two on public.workspace_members;
create trigger workspace_members_max_two before insert on public.workspace_members
  for each row execute function public.enforce_max_two_members();

create or replace function public.create_workspace(p_data jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  code text;
  ws public.workspaces;
  display text;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  if exists (select 1 from public.workspace_members where user_id = uid) then
    raise exception 'You already belong to a workspace';
  end if;
  loop
    code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    exit when not exists (select 1 from public.workspaces where join_code = code);
  end loop;
  display := coalesce(nullif((select raw_user_meta_data->>'display_name' from auth.users where id = uid), ''), split_part((select email from auth.users where id = uid), '@', 1));
  insert into public.workspaces (join_code, name, data)
  values (code, 'Come Front', coalesce(p_data, '{}'::jsonb)) returning * into ws;
  insert into public.workspace_members (workspace_id, user_id, person_id, display_name)
  values (ws.id, uid, 'p1', display);
  return jsonb_build_object('workspace_id', ws.id, 'join_code', ws.join_code, 'person_id', 'p1', 'data', ws.data, 'display_name', display);
end;
$$;

create or replace function public.join_workspace(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  code text := upper(trim(coalesce(p_code, '')));
  ws public.workspaces;
  cnt int;
  pid text;
  display text;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  if exists (select 1 from public.workspace_members where user_id = uid) then
    raise exception 'You already belong to a workspace';
  end if;
  select * into ws from public.workspaces where join_code = code for update;
  if not found then raise exception 'Invite code not found'; end if;
  select count(*) into cnt from public.workspace_members where workspace_id = ws.id;
  if cnt >= 2 then raise exception 'This space is full'; end if;
  pid := case when exists (select 1 from public.workspace_members where workspace_id = ws.id and person_id = 'p1') then 'p2' else 'p1' end;
  display := coalesce(nullif((select raw_user_meta_data->>'display_name' from auth.users where id = uid), ''), split_part((select email from auth.users where id = uid), '@', 1));
  insert into public.workspace_members (workspace_id, user_id, person_id, display_name)
  values (ws.id, uid, pid, display);
  return jsonb_build_object('workspace_id', ws.id, 'join_code', ws.join_code, 'person_id', pid, 'data', ws.data, 'display_name', display);
end;
$$;

create or replace function public.my_workspace()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'workspace_id', m.workspace_id,
    'user_id', m.user_id,
    'person_id', m.person_id,
    'display_name', m.display_name,
    'reminders_enabled', m.reminders_enabled,
    'reminder_hour', m.reminder_hour,
    'join_code', w.join_code,
    'name', w.name,
    'data', w.data,
    'members', coalesce(
      (select jsonb_agg(
        jsonb_build_object(
          'user_id', wm.user_id,
          'person_id', wm.person_id,
          'display_name', wm.display_name
        ) order by wm.created_at
      )
      from public.workspace_members wm
      where wm.workspace_id = m.workspace_id),
      '[]'::jsonb
    )
  )
  from public.workspace_members m
  join public.workspaces w on w.id = m.workspace_id
  where m.user_id = auth.uid()
  order by m.created_at desc
  limit 1;
$$;

grant execute on function public.create_workspace(jsonb) to authenticated;
grant execute on function public.join_workspace(text) to authenticated;
grant execute on function public.my_workspace() to authenticated;

create or replace function public.save_workspace_data(p_data jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Not signed in'; end if;
  update public.workspaces w
  set data = coalesce(p_data, '{}'::jsonb)
  where exists (
    select 1 from public.workspace_members m
    where m.workspace_id = w.id and m.user_id = uid
  );
  if not found then raise exception 'Workspace not found'; end if;
end;
$$;

grant execute on function public.save_workspace_data(jsonb) to authenticated;

drop policy if exists "members update own" on public.workspace_members;
create policy "members update own" on public.workspace_members
  for update to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid());

create or replace function public.touch_workspace_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists workspaces_touch on public.workspaces;
create trigger workspaces_touch before update on public.workspaces
  for each row execute function public.touch_workspace_updated_at();
