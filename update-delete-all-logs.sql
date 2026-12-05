-- Install separate researcher actions. Applying this file does not delete experiment data.
begin;
create or replace function public.exp_suite_delete_bulk(p_kind text, p_confirm text) returns bigint
language plpgsql security definer set search_path = public as $$
declare removed bigint := 0; affected bigint;
begin
  if public.exp_is_researcher() is not true then raise exception 'forbidden'; end if;

  case p_kind
    when 'chat' then
      if p_confirm is distinct from 'チャットログを削除' then raise exception 'confirmation_required'; end if;
      delete from public.exp_messages where room_id ~ '^ui1-p(0[1-9]|10)$';
      get diagnostics affected = row_count;
      removed := removed + affected;
      delete from public.exp_ui2_chat_logs where room_id ~ '^ui2-p(0[1-9]|10)$';
      get diagnostics affected = row_count;
      removed := removed + affected;
      delete from public.exp_ui2_messages where room_id ~ '^ui2-p(0[1-9]|10)$';
      get diagnostics affected = row_count;
      removed := removed + affected;
      delete from public.exp_ui3v2_messages where room_id ~ '^ui3-p(0[1-9]|10)$';
      get diagnostics affected = row_count;
      removed := removed + affected;
      delete from public.exp_ui3_messages where room_id ~ '^ui3-p(0[1-9]|10)$';
      get diagnostics affected = row_count;
      removed := removed + affected;
    when 'questionnaire' then
      if p_confirm is distinct from '質問票を削除' then raise exception 'confirmation_required'; end if;
      delete from public.exp_suite_questionnaires where room_id ~ '^ui[123]-p(0[1-9]|10)$';
      get diagnostics removed = row_count;
    else
      raise exception 'unknown deletion target';
  end case;
  return removed;
end $$;
revoke all on function public.exp_suite_delete_bulk(text, text) from public, anon;
grant execute on function public.exp_suite_delete_bulk(text, text) to authenticated;
drop function if exists public.exp_suite_delete_all_logs(text);
notify pgrst, 'reload schema';
commit;
begin;
create table if not exists public.exp_suite_presurveys (
  participant_id text primary key check (participant_id ~ '^P(0[1-9]|10)$'),
  epoch integer not null,
  answers jsonb not null,
  submitted_at timestamptz not null default now()
);
alter table public.exp_suite_presurveys enable row level security;
revoke all on public.exp_suite_presurveys from public, anon, authenticated;

-- Return the epoch when a survey is needed, and null once it has been submitted.
create or replace function public.exp_suite_presurvey_status(p_token text, p_id text) returns integer
language plpgsql stable security definer set search_path = public as $$
declare current_epoch integer;
begin
  perform exp_suite_validate(p_token, p_id);
  select epoch into current_epoch from exp_rooms where room_id = 'ui1-' || lower(p_id);
  if not found then raise exception 'room unavailable'; end if;
  if exists (select 1 from exp_suite_presurveys where participant_id = p_id and epoch = current_epoch) then
    return null;
  end if;
  return current_epoch;
end $$;

create or replace function public.exp_suite_presurvey_submit(p_token text, p_id text, p_epoch integer, p_answers jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare current_epoch integer; question text;
begin
  perform exp_suite_validate(p_token, p_id);
  perform pg_advisory_xact_lock(hashtext('exp-suite:' || p_id));
  select epoch into current_epoch from exp_rooms where room_id = 'ui1-' || lower(p_id) for update;
  if current_epoch is null or p_epoch is distinct from current_epoch then raise exception 'stale survey'; end if;
  if jsonb_typeof(p_answers) is distinct from 'object' or octet_length(p_answers::text) > 4000
     or jsonb_typeof(p_answers->'Q3') is distinct from 'number'
     or coalesce(p_answers->>'Q3','') !~ '^([1-9][0-9]?|1[0-2][0-9]|130)$'
     or jsonb_typeof(p_answers->'Q4') is distinct from 'array' then raise exception 'invalid survey answers'; end if;
  if jsonb_array_length(p_answers->'Q4') not between 1 and 6 or exists (
    select 1 from jsonb_array_elements_text(p_answers->'Q4') as a(app)
    where app is null or app not in ('Pairs','with','タップル','Tinder','Omiai','その他')
  ) then raise exception 'invalid survey answers'; end if;
  foreach question in array array['Q2','Q5','Q6','Q7','Q8','Q9','Q10','Q11'] loop
    if jsonb_typeof(p_answers->question) is distinct from 'string'
       or nullif(btrim(p_answers->>question), '') is null then raise exception 'invalid survey answers'; end if;
  end loop;
  insert into exp_suite_presurveys as saved (participant_id, epoch, answers)
  values (p_id, current_epoch, p_answers)
  on conflict (participant_id) do update
    set epoch = excluded.epoch, answers = excluded.answers, submitted_at = now()
    where saved.epoch <> excluded.epoch;
end $$;

create or replace function public.exp_suite_presurvey_export(p_id text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if exp_is_researcher() is not true then raise exception 'forbidden'; end if;
  return (select q.answers || jsonb_build_object(
    'Q1', q.participant_id,
    'Q4', (select string_agg(app, '／') from jsonb_array_elements_text(q.answers->'Q4') as a(app)),
    'submitted_at', q.submitted_at
  ) from exp_suite_presurveys q
  join exp_rooms r on r.room_id = 'ui1-' || lower(q.participant_id) and r.epoch = q.epoch
  where q.participant_id = p_id);
end $$;

revoke all on function public.exp_suite_presurvey_status(text,text), public.exp_suite_presurvey_submit(text,text,integer,jsonb),
  public.exp_suite_presurvey_export(text) from public, anon, authenticated;
grant execute on function public.exp_suite_presurvey_status(text,text), public.exp_suite_presurvey_submit(text,text,integer,jsonb) to anon, authenticated;
grant execute on function public.exp_suite_presurvey_export(text) to authenticated;

create or replace function public.exp_suite_reset_all(p_confirm text) returns void
language plpgsql security definer set search_path = public as $$
declare n integer; participant_id_text text; suffix text;
begin
  if public.exp_is_researcher() is not true then raise exception 'forbidden'; end if;
  if p_confirm is distinct from '全員分を初期化' then raise exception 'confirmation_required'; end if;

  -- Use the same per-participant lock as exp_suite_start before taking room locks.
  for n in 1..10 loop
    participant_id_text := 'P' || lpad(n::text, 2, '0');
    perform pg_advisory_xact_lock(hashtext('exp-suite:' || participant_id_text));
  end loop;

  for n in 1..10 loop
    suffix := '-p' || lpad(n::text, 2, '0');
    perform public.exp_reset_room('ui1' || suffix);
    perform public.exp_ui2_reset_fixed('ui2' || suffix);
    perform public.exp_ui3v2_reset('ui3' || suffix);
  end loop;

  delete from public.exp_suite_starts where participant_id ~ '^P(0[1-9]|10)$';
  perform public.exp_suite_delete_bulk('chat', 'チャットログを削除');
  perform public.exp_suite_delete_bulk('questionnaire', '質問票を削除');
  delete from public.exp_suite_presurveys;
end $$;
revoke all on function public.exp_suite_reset_all(text) from public, anon;
grant execute on function public.exp_suite_reset_all(text) to authenticated;
notify pgrst, 'reload schema';
commit;
