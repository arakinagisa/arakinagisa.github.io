-- Use a distinct marker for new surveys. Do not reinterpret existing responses.
CREATE OR REPLACE FUNCTION public.exp_survey_submit_v61(p_room text, p_key text, p_epoch integer, p_answers integer[], p_text text, p_receipt text)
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
  values (p_room,p_epoch,g,p_answers,'study-v6.1:',p_text,sha256(convert_to(p_receipt,'UTF8')),minutes,actor)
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
    or (x.ui=3 and q.comment in ('study-v5.0:','study-v6.0:','study-v6.1:') and q.interview_at is null);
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
      and not (n=3 and coalesce(comment,'') in ('study-v5.0:','study-v6.0:','study-v6.1:') and interview_at is null)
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
  select case when q.comment in ('study-v5.0:','study-v6.0:','study-v6.1:') and q.interview_at is null then 'interview'
      else 'completed' end into result
    from exp_suite_questionnaires q where room_id=p_room and epoch=p_epoch;
  return coalesce(result,'survey');
end $function$
;

CREATE OR REPLACE FUNCTION public.exp_interview_review(p_room text, p_epoch integer, p_key text, p_receipts text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare feedback jsonb; form_tag text;
begin
  if public.exp_interview_status(p_room,p_epoch,p_key) is distinct from 'interview'
    then raise exception 'interview unavailable'; end if;
  if exists(select 1 from public.exp_suite_questionnaires
      where room_id=p_room and epoch=p_epoch and comment='study-v5.0:') then
    return jsonb_build_object('version','v5.0');
  end if;
  select comment into form_tag from public.exp_suite_questionnaires
    where room_id=p_room and epoch=p_epoch;
  select jsonb_agg(case when p_key is null or
       q.receipt_hash=sha256(convert_to(p_receipts[r.ui],'UTF8'))
       then q.survey_text end order by r.ui) into feedback
  from (
    select 1 as ui,room_id,epoch from public.exp_rooms where room_id='ui1-'||right(p_room,3)
    union all select 2,room_id,epoch from public.exp_ui2_rooms where room_id='ui2-'||right(p_room,3)
    union all select 3,room_id,epoch from public.exp_ui3_rooms where room_id=p_room
  ) r left join public.exp_suite_questionnaires q
    on q.room_id=r.room_id and q.epoch=r.epoch and q.comment in ('study-v6.0:','study-v6.1:');
  if jsonb_array_length(feedback) is distinct from 3 then raise exception 'missing room'; end if;
  return jsonb_build_object('version',case when form_tag='study-v6.1:' then 'v6.1' else 'v6.0' end,'feedback',feedback);
end $function$
;

-- No inferred oral/declined status. All four fields may be empty.
-- v6.0 had the overall answer first. Keep that layout on an old resumed round.
create function public.exp_interview_submit_v61(p_room text,p_epoch integer,p_key text,p_texts text[])
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_key is null or p_room is null or p_room !~ '^ui3-p(0[1-9]|10)$'
    then raise exception 'invalid room'; end if;
  perform public.exp_suite_questionnaire_gender(p_room,p_key,p_epoch);
  if array_dims(p_texts) is distinct from '[1:4]' or
     exists(select from unnest(p_texts) t where t is null or length(t)>4000)
    then raise exception 'invalid interview'; end if;
  update public.exp_suite_questionnaires
    set interview_answers=case when comment='study-v6.0:'
          then array[p_texts[4],p_texts[1],p_texts[2],p_texts[3]] else p_texts end,
        interview_method=null, interview_at=clock_timestamp()
    where room_id=p_room and epoch=p_epoch and comment in ('study-v5.0:','study-v6.0:','study-v6.1:')
      and interview_at is null;
  if not found and not exists (
    select from public.exp_suite_questionnaires where room_id=p_room and epoch=p_epoch
      and comment in ('study-v5.0:','study-v6.0:','study-v6.1:') and interview_at is not null
  ) then raise exception 'missing UI3 response'; end if;
end $$;

revoke all on function public.exp_survey_submit_v61(text,text,integer,integer[],text,text) from public;
revoke all on function public.exp_interview_submit_v61(text,integer,text,text[]) from public;
grant execute on function public.exp_survey_submit_v61(text,text,integer,integer[],text,text) to anon,authenticated;
grant execute on function public.exp_interview_submit_v61(text,integer,text,text[]) to anon,authenticated;
notify pgrst,'reload schema';
