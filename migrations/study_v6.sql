-- v6 saves immediate feedback separately from the four final interview fields.
-- No change to v5 or earlier responses, permissions or retention.
alter table public.exp_suite_questionnaires
  add column survey_text text check (length(survey_text)<=4000),
  add column receipt_hash bytea;

CREATE OR REPLACE FUNCTION public.exp_survey_submit_v6(p_room text, p_key text, p_epoch integer, p_answers integer[], p_text text, p_receipt text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare g text; minutes smallint; actor text;
begin
  g := exp_suite_questionnaire_gender(p_room,p_key,p_epoch);
  if cardinality(p_answers) is distinct from 9 or
     exists (select 1 from unnest(p_answers) a where a is null or a not between 1 and 5)
     or p_text is null or length(p_text)>4000
     or p_receipt is null or p_receipt !~ '^[0-9a-f]{64}$' then raise exception 'invalid answers'; end if;
  if left(p_room,3)='ui3' then
    -- Use the same first invitation and agreed duration as quick_date().
    select (e.detail->>'hours')::int * 60, m.sender_side into minutes, actor
      from exp_ui3v2_events e join exp_ui3v2_messages m on m.session_id=e.session_id
      where e.room_id=p_room and e.epoch=p_epoch and e.event_type='quick:day'
        and m.body in ('今度、カフェで1時間だけでもお話ししませんか？','今度、カフェで2時間だけでもお話ししませんか？')
      order by m.sent_at,m.id limit 1;
    if minutes is null or actor is null then raise exception 'missing date details'; end if;
  end if;
  insert into exp_suite_questionnaires (room_id, epoch, participant_gender, answers, comment, survey_text, receipt_hash, date_minutes, selected_by)
  values (p_room,p_epoch,g,p_answers,'study-v6.0:',p_text,sha256(convert_to(p_receipt,'UTF8')),minutes,actor)
  on conflict (room_id,epoch) do nothing;
end $function$
;

CREATE OR REPLACE FUNCTION public.exp_suite_next(p_token text, p_id text)
 RETURNS integer
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare suffix text := lower(p_id); n int;
begin
  perform exp_suite_validate(p_token, p_id);
  select min(x.ui) into n from (
    select 1 as ui, room_id, epoch from exp_rooms where room_id = 'ui1-' || suffix
    union all select 2, room_id, epoch from exp_ui2_rooms where room_id = 'ui2-' || suffix
    union all select 3, room_id, epoch from exp_ui3_rooms where room_id = 'ui3-' || suffix
  ) x left join exp_suite_questionnaires q using (room_id, epoch) where q.room_id is null
    or (x.ui=3 and q.comment in ('study-v5.0:','study-v6.0:') and q.interview_at is null);
  return n;
end $function$
;

CREATE OR REPLACE FUNCTION public.exp_suite_watch(p_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare n int; r text; g text; signal_epoch int; current_epoch int;
begin
  if exp_is_researcher() is not true then raise exception 'forbidden'; end if;
  select ui, epoch into n, signal_epoch from exp_suite_starts where participant_id = p_id;
  if n is null then return null; end if;
  r := 'ui' || n || '-' || lower(p_id);
  if n = 1 then
    select participant_gender, epoch into g, current_epoch from exp_rooms where room_id = r;
  elsif n = 2 then
    select epoch into current_epoch from exp_ui2_rooms where room_id = r;
  else
    select case when not exists (
      select 1 from exp_ui3v2_sessions s where s.room_id = r and s.epoch = v.epoch
    ) and v.epoch <= coalesce(v.v2_last_epoch,v.epoch) then v.epoch + 1 else v.epoch end
    into current_epoch from exp_ui3_rooms v where v.room_id = r;
  end if;
  if signal_epoch is distinct from current_epoch or exists (
    select 1 from exp_suite_questionnaires where room_id = r and epoch = signal_epoch
      and not (n=3 and coalesce(comment,'') in ('study-v5.0:','study-v6.0:') and interview_at is null)
  ) then return null; end if;
  return jsonb_build_object('ui',n,'room',r,'role',case when g = 'male' then 'female' else 'male' end);
end $function$
;

CREATE OR REPLACE FUNCTION public.exp_interview_status(p_room text, p_epoch integer, p_key text)
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare result text;
begin
  if p_room is null or p_room !~ '^ui3-p(0[1-9]|10)$' or
    not exists(select 1 from exp_ui3_rooms where room_id=p_room and epoch=p_epoch)
    then raise exception 'stale room'; end if;
  if p_key is null then
    if exp_is_researcher() is not true then raise exception 'forbidden'; end if;
  elsif exp_ui3v2_side(p_room,p_key) is distinct from 'participant' then
    raise exception 'forbidden';
  end if;
  select case when q.comment in ('study-v5.0:','study-v6.0:') and q.interview_at is null then 'interview'
      else 'completed' end into result
    from exp_suite_questionnaires q where room_id=p_room and epoch=p_epoch;
  return coalesce(result,'survey');
end $function$
;

CREATE OR REPLACE FUNCTION public.exp_interview_submit(p_room text, p_epoch integer, p_key text, p_oral boolean, p_skip boolean, p_texts text[])
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare has_text boolean; method text;
begin
  if p_key is null or p_room is null or p_room !~ '^ui3-p(0[1-9]|10)$'
    then raise exception 'invalid room'; end if;
  perform exp_suite_questionnaire_gender(p_room,p_key,p_epoch);
  if array_dims(p_texts) is distinct from '[1:4]' or p_oral is null or p_skip is null or
     exists(select from unnest(p_texts) t where t is null or length(t)>4000)
    then raise exception 'invalid interview'; end if;
  select exists(select from unnest(p_texts) t where t ~ '[^[:space:]　]') into has_text;
  if p_skip = (p_oral or has_text) then raise exception 'invalid method'; end if;
  method := case when p_skip then 'skip' when p_oral and has_text then 'both'
                 when p_oral then 'oral' else 'text' end;
  update exp_suite_questionnaires set interview_answers=p_texts,
      interview_method=method, interview_at=clock_timestamp()
    where room_id=p_room and epoch=p_epoch and comment in ('study-v5.0:','study-v6.0:') and interview_at is null;
  if not found and not exists (select 1 from exp_suite_questionnaires where room_id=p_room
      and epoch=p_epoch and comment in ('study-v5.0:','study-v6.0:') and interview_at is not null)
    then raise exception 'missing UI3 response'; end if;
end $function$
;

CREATE OR REPLACE FUNCTION public.exp_suite_questionnaire_export(p_room text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if exp_is_researcher() is not true then raise exception 'forbidden'; end if;
  if p_room is null or p_room !~ '^ui[123]-p(0[1-9]|10)$' then raise exception 'unknown room'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
    'ui_id', upper(left(q.room_id,3)), 'participant_id',upper(right(q.room_id,3)), 'epoch',q.epoch,
    'participant_gender',q.participant_gender, 'Q1',q.answers[1],'Q2',q.answers[2],'Q3',q.answers[3],
    'Q4',q.answers[4],'Q5',q.answers[5],'Q6',q.answers[6],'Q7',q.answers[7],'Q8',q.answers[8],'Q9',q.answers[9],
    'Q10',q.comment,'survey_text',q.survey_text,'submitted_at',q.submitted_at,
    'date_minutes',q.date_minutes,'selected_by',q.selected_by,
    'interview_at',q.interview_at,'interview_method',q.interview_method,'interview_answers',q.interview_answers) order by q.epoch)
    from exp_suite_questionnaires q where q.room_id = p_room), '[]'::jsonb);
end $function$
;

-- A shared participant ID or a new tab alone must not reveal written feedback.
-- Researchers use their existing authenticated role. Only the original tab has
-- the per-response receipts. Read only current rounds during the interview.
create function public.exp_interview_review(p_room text,p_epoch integer,p_key text,p_receipts text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare feedback jsonb;
begin
  if public.exp_interview_status(p_room,p_epoch,p_key) is distinct from 'interview'
    then raise exception 'interview unavailable'; end if;
  if exists(select 1 from public.exp_suite_questionnaires
      where room_id=p_room and epoch=p_epoch and comment='study-v5.0:') then
    return jsonb_build_object('version','v5.0');
  end if;
  select jsonb_agg(case when p_key is null or
       q.receipt_hash=sha256(convert_to(p_receipts[r.ui],'UTF8'))
       then q.survey_text end order by r.ui) into feedback
  from (
    select 1 as ui,room_id,epoch from public.exp_rooms where room_id='ui1-'||right(p_room,3)
    union all select 2,room_id,epoch from public.exp_ui2_rooms where room_id='ui2-'||right(p_room,3)
    union all select 3,room_id,epoch from public.exp_ui3_rooms where room_id=p_room
  ) r left join public.exp_suite_questionnaires q
    on q.room_id=r.room_id and q.epoch=r.epoch and q.comment='study-v6.0:';
  if jsonb_array_length(feedback) is distinct from 3 then raise exception 'missing room'; end if;
  return jsonb_build_object('version','v6.0','feedback',feedback);
end $$;

revoke all on function public.exp_survey_submit_v6(text,text,integer,integer[],text,text) from public;
revoke all on function public.exp_interview_review(text,integer,text,text[]) from public;
grant execute on function public.exp_survey_submit_v6(text,text,integer,integer[],text,text) to anon,authenticated;
grant execute on function public.exp_interview_review(text,integer,text,text[]) to anon,authenticated;
notify pgrst,'reload schema';
