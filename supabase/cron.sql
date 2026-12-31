create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule('come-front-daily-reminder')
where exists (select 1 from cron.job where jobname = 'come-front-daily-reminder');

select cron.schedule(
  'come-front-daily-reminder',
  '0 * * * *',
  $$
  select net.http_post(
    url := 'https://aqaylgddzuwlikpyrtff.supabase.co/functions/v1/daily-reminder',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', 'sb_publishable_WDH1ONeIGBhatdcK1iZ1kg_qsoZY-xI',
      'Authorization', 'Bearer sb_publishable_WDH1ONeIGBhatdcK1iZ1kg_qsoZY-xI'
    ),
    body := '{}'::jsonb
  );
  $$
);
