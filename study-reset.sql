-- Apply after study-update.sql. Installing this function does not reset any data.
begin;
create or replace function public.study_reset_all(p_confirm text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if public.exp_is_researcher() is not true then raise exception 'forbidden'; end if;
  if p_confirm is distinct from '全員分を初期化' then raise exception 'confirmation_required'; end if;
  perform public.exp_suite_reset_all(p_confirm);
  delete from public.study_consents where participant_id ~ '^P(0[1-9]|10)$';
end $$;
revoke all on function public.study_reset_all(text) from public, anon;
grant execute on function public.study_reset_all(text) to authenticated;
notify pgrst, 'reload schema';
commit;
