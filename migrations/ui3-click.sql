-- Apply to an existing Quick date environment. Older browser tabs can finish their current session.
CREATE OR REPLACE FUNCTION public.quick_date(p_room text, p_token text, p_action text, p_epoch integer, p_version integer, p_data jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  s exp_ui3v2_sessions;
  who text;
  st jsonb;
  q jsonb;
  phase text;
  v int;
  start_at timestamp;
  hours int;
  msg text;
  mid text;
  invites constant text[] := array['今度、カフェで1時間だけでもお話ししませんか？','今度、カフェで2時間だけでもお話ししませんか？'];
  stamp timestamptz;
  shown int;
  history jsonb;
begin
  if p_room is null or p_room !~ '^ui3-p(0[1-9]|10)$' then raise exception 'invalid room'; end if;
  perform 1 from exp_ui3_rooms where room_id=p_room for update;
  who:=exp_ui3v2_side(p_room,p_token);
  if p_action='read' then
    st:=exp_ui3v2_open(p_room,p_token);
    if not (st->>'ready')::boolean then return st - 'settings'; end if;
  end if;
  select x.* into s from exp_ui3v2_sessions x join exp_ui3_rooms r using(room_id,epoch)
    where x.room_id=p_room for update of x;
  if s.id is null or (p_action is distinct from 'read' and p_epoch is distinct from s.epoch) then raise exception 'stale epoch'; end if;
  select detail into q from exp_ui3v2_events where session_id=s.id and event_type like 'quick:%' order by id desc limit 1;
  if p_action='reset' then
    if who<>'researcher' then raise exception 'forbidden'; end if;
    perform exp_ui3v2_require_researcher();
    if q is not null then
      perform exp_ui3v2_log(s,who,'quick:reset',q,'quick:reset');
      update exp_ui3v2_sessions set status=case when status='not_started' then 'cancelled' else 'interrupted' end,
        end_reason='manual',ended_by=who,feature_ended_at=clock_timestamp(),experiment_ended_at=clock_timestamp()
        where id=s.id and status in ('not_started','in_progress');
    end if;
    perform exp_ui3v2_reset(p_room);
    update exp_suite_starts set epoch=(select epoch from exp_ui3_rooms where room_id=p_room)
      where participant_id=s.participant_id and ui=3 and epoch=s.epoch;
    return jsonb_build_object('reset',true);
  end if;
  if q is null then
    if s.status<>'not_started' or exists(select 1 from exp_ui3v2_answers where session_id=s.id) then
      if p_action='read' then return (st - 'settings') || '{"legacy":true}'::jsonb; end if;
      raise exception 'legacy session';
    end if;
    q:='{"phase":"suggested","version":0,"participant":false,"researcher":false}';
    perform exp_ui3v2_log(s,who,'quick:suggested',q,'quick:0');
  end if;
  v:=(q->>'version')::int;
  phase:=q->>'phase';
  stamp:=clock_timestamp();
  if p_action='read' then null;
  elsif s.status not in ('not_started','in_progress') then raise exception 'closed';
  else
    update exp_ui3v2_sessions set status='in_progress',experiment_started_at=coalesce(experiment_started_at,stamp),
      feature_started_at=coalesce(feature_started_at,stamp) where id=s.id and status='not_started';
    if p_action in ('chat','invite') then
      msg:=btrim(p_data->>'body');
      mid:=s.id||':'||who||':'||((p_data->>'id')::uuid)::text;
      if msg is null or length(msg) not between 1 and 2000 or mid is null then raise exception 'invalid message'; end if;
      if p_action='invite' and (phase<>'suggested' or not (msg=any(invites)) or exists (
        select 1 from exp_ui3v2_messages where session_id=s.id and body=any(invites) and id<>mid
      )) then raise exception 'invalid invitation'; end if;
      insert into exp_ui3v2_messages(id,participant_id,participant_gender,room_id,epoch,sender_side,sender_role,body,chat_type,session_type,session_id)
        values(mid,s.participant_id,s.participant_gender,p_room,s.epoch,who,
        case when who='participant' then s.participant_gender when s.participant_gender='female' then 'male' else 'female' end,
        msg,'quick_date',s.session_type,s.id) on conflict(id) do nothing;
    else
      if p_action='interrupt' and who='participant' then
        q:=q||'{"phase":"interrupted"}'::jsonb;
      elsif p_version is distinct from v then raise exception 'stale version';
      -- Store one step in the existing event stream. No scripted text is inserted into chat.
      elsif who='researcher' and p_action='step' and phase in ('suggested','day') then
        shown:=coalesce((q->>'line')::int,case when phase='day' then 1 else 0 end);
        if phase='suggested' then
          if shown>=4 or not exists (
            select from (select sender_side,sent_at from exp_ui3v2_messages
              where session_id=s.id and body=any(invites) order by sent_at,id limit 1) i
            join exp_ui3v2_messages r on r.session_id=s.id and r.sender_side<>i.sender_side and r.sent_at>i.sent_at
          ) then raise exception 'check schedule'; end if;
        elsif shown>=3 then raise exception 'meeting complete';
        end if;
        q:=q||jsonb_build_object('line',shown+1);
      elsif who='researcher' and p_action='day' and phase='suggested' then
        if q ? 'line' and (q->>'line')::int<>4 then raise exception 'schedule incomplete'; end if;
        -- Only the researcher evaluates agreement. Check freshness and a reply, not sentiment.
        if (p_data->>'count')::bigint is distinct from
          (select count(*) from exp_ui3v2_messages where session_id=s.id)
          then raise exception 'check chat'; end if;
        select array_position(invites,i.body) into hours
          from (select body,sender_side,sent_at from exp_ui3v2_messages
            where session_id=s.id and body=any(invites) order by sent_at,id limit 1) i
          where exists (select 1 from exp_ui3v2_messages r
            where r.session_id=s.id and r.sender_side<>i.sender_side and r.sent_at>i.sent_at);
        if hours is null then raise exception 'check chat'; end if;
        start_at:=(p_data->>'start')::timestamp;
        if start_at is null or not isfinite(start_at) or hours is null or hours not in (1,2)
          or to_char(start_at,'YYYY-MM-DD"T"HH24:MI')<>p_data->>'start'
          or start_at::time not between time '10:00' and time '21:00'
          or extract(minute from start_at) not in (0,30) then raise exception 'invalid plan'; end if;
        q:=jsonb_build_object('phase','day','participant',true,'researcher',true,'proposal',v+1,
          'start',p_data->>'start','hours',hours,'end',to_char(start_at+make_interval(hours=>hours),'YYYY-MM-DD"T"HH24:MI'));
        if p_data->>'mode'='click' then q:=q||'{"line":1}'::jsonb; end if;
      elsif who='researcher' and p_action='day' and phase='confirmed' then
        q:=q||'{"phase":"day","line":1}'::jsonb;
      elsif who='researcher' and p_action='notify' and phase='day' then
        if q ? 'line' and (q->>'line')::int<>3 then raise exception 'meeting incomplete'; end if;
        q:=q||'{"phase":"notified"}'::jsonb;
      elsif who='participant' and p_action='seen' and phase='notified' and not q ? 'seen' then
        q:=q||'{"seen":true}'::jsonb;
      elsif who='researcher' and p_action='finish' and phase='notified' and q ? 'seen' then
        q:=q||'{"phase":"completed"}'::jsonb;
        update exp_ui3v2_sessions set status='completed',end_reason='completed',ended_by=who,
          experiment_ended_at=stamp,feature_ended_at=stamp where id=s.id;
      else raise exception 'invalid transition';
      end if;
      q:=q||jsonb_build_object('version',v+1);
      if not exp_ui3v2_log(s,who,'quick:'||p_action,q,'quick:'||(v+1),stamp) then raise exception 'duplicate'; end if;
      if p_action='interrupt' then
        update exp_ui3v2_sessions set status='ended_early',end_reason='manual',ended_by=who,
          feature_ended_at=stamp,experiment_ended_at=stamp where id=s.id;
      end if;
    end if;
    st:=exp_ui3v2_state(p_room,who);
  end if;
  -- Reconstruct the chat timeline from the existing event log; no extra tracking.
  select jsonb_agg(jsonb_build_object('action',substr(event_type,7),'at',exp_ui3v2_ms(occurred_at),
    'side',side,'plan',detail) order by id) into history
    from exp_ui3v2_events where session_id=s.id and event_type like 'quick:%';
  return (st - 'settings' - 'session' - 'preset')||jsonb_build_object('plan',q,'history',history);
end $function$;
