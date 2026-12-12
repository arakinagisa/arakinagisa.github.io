-- Operator-only template for an approved UI3 withdrawal. NOT a migration.
-- First preview all Quick rounds. Use participant_id + epoch, never just a reusable ID.
select s.participant_id,s.room_id,s.epoch,s.status,count(*) as quick_events
from public.exp_ui3v2_sessions s join public.exp_ui3v2_events e on e.session_id=s.id
where e.event_type like 'quick:%'
group by s.participant_id,s.room_id,s.epoch,s.status order by 1,3;

-- Default is a no-op. Only for a privileged database operator after approval.
-- Close both clients, reset UI3 to archive the target round, check the preview above.
begin;
do $withdraw$
declare
  target_id text := null;
  target_epoch integer := null;
  confirmation text := null;
  target_room text := 'ui3-' || lower(target_id);
  target_session bigint;
begin
  if target_id is null and target_epoch is null and confirmation is null then return; end if;
  if target_id is null or target_id !~ '^P(0[1-9]|10)$' or target_epoch is null
    or confirmation is distinct from ('撤回 '||target_id||' '||target_epoch)
    then raise exception 'confirmation mismatch'; end if;
  perform 1 from public.exp_ui3_rooms where room_id=target_room and epoch>target_epoch for update;
  if not found then raise exception 'only archived rounds may be withdrawn'; end if;
  select id into strict target_session from public.exp_ui3v2_sessions s
    where s.room_id=target_room and s.participant_id=target_id and s.epoch=target_epoch
    and s.status not in ('not_started','in_progress')
    and exists(select 1 from public.exp_ui3v2_events e where e.session_id=s.id and e.event_type='quick:suggested')
    for update;
  delete from public.exp_suite_questionnaires where room_id=target_room and epoch=target_epoch;
  delete from public.exp_ui3v2_events where session_id=target_session;
  delete from public.exp_ui3v2_messages where session_id=target_session;
  delete from public.exp_ui3v2_answers where session_id=target_session;
  delete from public.exp_ui3v2_sessions where id=target_session;
  if exists(select 1 from public.exp_ui3v2_events where room_id=target_room and epoch=target_epoch and event_type like 'quick:%')
    then raise exception 'incomplete withdrawal'; end if;
end $withdraw$;
rollback; -- Keep rollback for a dry run. Only change to commit for an approved withdrawal.
