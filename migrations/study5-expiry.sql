-- Optional after enabling Supabase Cron. Only expired v5 temporary data.
select cron.schedule('study5-expiry','*/5 * * * *',
  $job$delete from public.study5_live where expires<=now()$job$);
