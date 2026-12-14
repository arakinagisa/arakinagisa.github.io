-- Read-only checks. No participant rows.
select c.relname,c.relrowsecurity,c.relpersistence,
 has_table_privilege('anon',c.oid,'SELECT,INSERT,UPDATE,DELETE') as anon_direct,
 has_table_privilege('authenticated',c.oid,'SELECT,INSERT,UPDATE,DELETE') as user_direct
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in ('study5_answers','study5_live');
select proname,has_function_privilege('anon',oid,'EXECUTE') as anon_exec,
 has_function_privilege('authenticated',oid,'EXECUTE') as user_exec
from pg_proc where pronamespace='public'::regnamespace and proname in ('study5_admin','study5_run');
select pubname,tablename from pg_publication_tables where schemaname='public' and tablename like 'study5%';
select name,setting from pg_settings where name in ('log_statement','log_parameter_max_length','log_parameter_max_length_on_error','log_min_duration_statement');
