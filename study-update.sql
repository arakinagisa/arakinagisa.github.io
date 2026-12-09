begin;
create table if not exists public.study_consents (
  participant_id text not null,
  epoch integer not null,
  signature text not null,
  future_use boolean not null,
  signed_at timestamptz not null default now(),
  primary key(participant_id,epoch)
);
alter table public.study_consents enable row level security;
revoke all on public.study_consents from public,anon,authenticated;

create or replace function public.study_sign(p_token text,p_id text,p_epoch integer,p_signature text,p_future boolean)
returns void language plpgsql security definer set search_path=public as $$
begin
  perform exp_suite_validate(p_token,p_id);
  perform pg_advisory_xact_lock(hashtext('exp-suite:' || p_id));
  if exp_suite_presurvey_status(p_token,p_id) is distinct from p_epoch or p_epoch is null then raise exception 'stale survey'; end if;
  if p_future is null or p_signature is null or length(p_signature) not between 120 and 200000
     or p_signature !~ '^data:image/png;base64,[A-Za-z0-9+/=]+$' then raise exception 'invalid consent'; end if;
  insert into study_consents(participant_id,epoch,signature,future_use) values(p_id,p_epoch,p_signature,p_future)
  on conflict(participant_id,epoch) do update set signature=excluded.signature,future_use=excluded.future_use,signed_at=now();
end $$;
revoke all on function public.study_sign(text,text,integer,text,boolean) from public;
grant execute on function public.study_sign(text,text,integer,text,boolean) to anon,authenticated;

create or replace function public.exp_suite_presurvey_submit(p_token text,p_id text,p_epoch integer,p_answers jsonb)
returns void language plpgsql security definer set search_path=public as $$
begin
  perform exp_suite_validate(p_token,p_id);
  perform pg_advisory_xact_lock(hashtext('exp-suite:' || p_id));
  if not exists(select 1 from exp_rooms where room_id='ui1-' || lower(p_id) and epoch=p_epoch)
    or not exists(select 1 from study_consents where participant_id=p_id and epoch=p_epoch) then raise exception 'stale survey'; end if;
  if jsonb_typeof(p_answers) is distinct from 'object' or length(p_answers::text)>4000
    or not (p_answers ?& array['Q1','Q2','Q3','Q4','Q5','Q6','Q7'])
    or p_answers - array['Q1','Q2','Q3','Q4','Q5','Q6','Q7'] <> '{}'::jsonb
    or (p_answers->>'Q2' is not null and (jsonb_typeof(p_answers->'Q2') <> 'number' or p_answers->>'Q2' !~ '^[1-9][0-9]*$'))
    or p_answers->>'Q1' not in ('男性','女性','回答しない')
    or p_answers->>'Q3' not in ('現在利用している','過去に利用していた')
    or p_answers->>'Q4' not in ('ある','ない') or p_answers->>'Q7' not in ('ある','ない')
    or p_answers->>'Q5' not in ('よくあった','ときどきあった','あまりなかった','なかった')
    or p_answers->>'Q6' not in ('よくあった','ときどきあった','あまりなかった','なかった') then raise exception 'invalid answers'; end if;
  insert into exp_suite_presurveys as saved(participant_id,epoch,answers)
  values(p_id,p_epoch,p_answers || '{"version":"v2"}'::jsonb)
  on conflict(participant_id) do update set epoch=excluded.epoch,answers=excluded.answers,submitted_at=now()
  where saved.epoch<>excluded.epoch;
end $$;

create or replace function public.exp_suite_presurvey_export(p_id text) returns jsonb
language plpgsql stable security definer set search_path=public as $$
begin
  if exp_is_researcher() is not true then raise exception 'forbidden'; end if;
  return (select (case when q.answers->>'version'='v2' then q.answers else q.answers || jsonb_build_object('version','v1','Q1',p_id,'Q4',(select string_agg(app,'／') from jsonb_array_elements_text(q.answers->'Q4') as a(app))) end)
   || jsonb_build_object('participant_id',p_id,'submitted_at',q.submitted_at)
   from exp_suite_presurveys q join exp_rooms r on r.room_id='ui1-'||lower(p_id) and r.epoch=q.epoch where q.participant_id=p_id);
end $$;
notify pgrst,'reload schema';
commit;
