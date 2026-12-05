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
-- Install a single transaction for room resets and removal of exported data.
-- Applying this migration does not perform the reset.
begin;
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
end $$;
revoke all on function public.exp_suite_reset_all(text) from public, anon;
grant execute on function public.exp_suite_reset_all(text) to authenticated;
notify pgrst, 'reload schema';
commit;
