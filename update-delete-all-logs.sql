-- Add the authenticated bulk chat and event log action. Applying this SQL deletes no data.
begin;
create or replace function public.exp_suite_delete_all_logs(p_confirm text) returns bigint
language plpgsql security definer set search_path = public as $$
declare removed bigint := 0; affected bigint;
begin
  if public.exp_is_researcher() is not true then raise exception 'forbidden'; end if;
  if p_confirm is distinct from '全員分を削除' then raise exception 'confirmation_required'; end if;
  delete from public.exp_messages where room_id ~ '^ui1-p(0[1-9]|10)$';
  get diagnostics affected = row_count;
  removed := removed + affected;
  delete from public.exp_events where room_id ~ '^ui1-p(0[1-9]|10)$';
  get diagnostics affected = row_count;
  removed := removed + affected;
  delete from public.exp_ui2_chat_logs where room_id ~ '^ui2-p(0[1-9]|10)$';
  get diagnostics affected = row_count;
  removed := removed + affected;
  delete from public.exp_ui2_event_logs where room_id ~ '^ui2-p(0[1-9]|10)$';
  get diagnostics affected = row_count;
  removed := removed + affected;
  delete from public.exp_ui2_messages where room_id ~ '^ui2-p(0[1-9]|10)$';
  get diagnostics affected = row_count;
  removed := removed + affected;
  delete from public.exp_ui2_events where room_id ~ '^ui2-p(0[1-9]|10)$';
  get diagnostics affected = row_count;
  removed := removed + affected;
  delete from public.exp_ui3v2_messages where room_id ~ '^ui3-p(0[1-9]|10)$';
  get diagnostics affected = row_count;
  removed := removed + affected;
  delete from public.exp_ui3v2_events where room_id ~ '^ui3-p(0[1-9]|10)$';
  get diagnostics affected = row_count;
  removed := removed + affected;
  delete from public.exp_ui3_messages where room_id ~ '^ui3-p(0[1-9]|10)$';
  get diagnostics affected = row_count;
  removed := removed + affected;
  delete from public.exp_ui3_events where room_id ~ '^ui3-p(0[1-9]|10)$';
  get diagnostics affected = row_count;
  removed := removed + affected;
  return removed;
end $$;
revoke all on function public.exp_suite_delete_all_logs(text) from public, anon;
grant execute on function public.exp_suite_delete_all_logs(text) to authenticated;
notify pgrst, 'reload schema';
commit;
