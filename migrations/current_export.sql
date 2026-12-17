-- Keep the existing researcher-only RPC and limit its result to the current layout.
CREATE OR REPLACE FUNCTION public.exp_suite_questionnaire_export(p_room text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if public.exp_is_researcher() is not true then raise exception 'forbidden'; end if;
  if p_room is null or p_room !~ '^ui[123]-p(0[1-9]|10)$' then raise exception 'unknown room'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
    'ui_id', upper(left(q.room_id,3)), 'participant_id',upper(right(q.room_id,3)), 'epoch',q.epoch,
    'participant_gender',q.participant_gender, 'Q1',q.answers[1],'Q2',q.answers[2],'Q3',q.answers[3],
    'Q4',q.answers[4],'Q5',q.answers[5],'Q6',q.answers[6],'Q7',q.answers[7],'Q8',q.answers[8],'Q9',q.answers[9],
    'Q10',q.comment,'survey_text',q.survey_text,'submitted_at',q.submitted_at,
    'date_minutes',q.date_minutes,'selected_by',q.selected_by,
    'interview_at',q.interview_at,'interview_method',q.interview_method,'interview_answers',q.interview_answers) order by q.epoch)
    from public.exp_suite_questionnaires q where q.room_id = p_room and q.comment = 'study-v6.1:'), '[]'::jsonb);
end $function$;
