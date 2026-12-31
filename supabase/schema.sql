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

drop policy if exists "members insert own" on public.workspace_members;
create policy "members insert own" on public.workspace_members
  for insert to authenticated with check (user_id = auth.uid());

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
