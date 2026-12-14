-- 検証専用。作成したばかりの空のプロジェクトで、研究者を1名だけ登録して実行。
begin;
do $$
begin
 if to_regprocedure('public.exp_is_researcher()') is not null
    or to_regprocedure('public.exp_ui2_is_invite(text)') is not null
    or to_regprocedure('public.exp_ui2_v2_script()') is not null
    or exists(select from pg_tables where schemaname='public')
 then raise exception 'Use an empty staging project only'; end if;
 if (select count(*) from auth.users) <> 1 or
    (select count(*) from auth.users where email_confirmed_at is not null) <> 1
 then raise exception 'Create exactly one confirmed researcher first'; end if;
end $$;
create schema study5_staging;
revoke all on schema study5_staging from public, anon, authenticated;
create table study5_staging.researcher(id uuid primary key references auth.users(id));
insert into study5_staging.researcher select id from auth.users;
create function public.exp_is_researcher() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select from study5_staging.researcher where id=auth.uid());
$$;
revoke all on function public.exp_is_researcher() from public,anon;
grant execute on function public.exp_is_researcher() to authenticated;
commit;
