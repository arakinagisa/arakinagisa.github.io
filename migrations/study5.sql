-- Run on a separate staging project first. Requires existing exp_is_researcher().
begin;
select 'public.exp_ui2_is_invite(text)'::regprocedure, 'public.exp_ui2_v2_script()'::regprocedure;
create table public.study5_answers(
 pid text check(pid ~ '^P(0[1-9]|10)$'), ui smallint check(ui between 1 and 3),
 version text not null default 'v5' check(version='v5'),
 submitted_at timestamptz not null default clock_timestamp(),
 variant text, ratings smallint[] not null, comment text, overall text,
 primary key(pid,ui),
 check((ui=2 and variant is not null and variant in ('男性用','女性用')) or (ui<>2 and variant is null)),
 check(ui=3 or overall is null),
 check(cardinality(ratings)=case ui when 1 then 7 when 2 then 6 else 8 end),
 check(1<=all(ratings) and 5>=all(ratings)),
 check(length(comment)<=4000 and length(overall)<=4000)
);
-- Single concurrent Zoom session. Temporary working state, no message/event history tables.
create unlogged table public.study5_live(
 singleton boolean primary key default true check(singleton),
 pid text not null check(pid ~ '^P(0[1-9]|10)$'), gender text not null check(gender in ('female','male')),
 secret bytea not null, channel uuid not null default gen_random_uuid(),
 ui int not null check(ui between 1 and 4), stage text not null default 'chat',
 expires timestamptz not null default now()+interval '2 hours',
 state jsonb not null default '{}'
);
alter table public.study5_live enable row level security;
alter table public.study5_answers enable row level security;
revoke all on public.study5_answers,public.study5_live from public,anon,authenticated;

create function public.study5_admin(op text, id text default null, gender_code text default null)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare s study5_live; k text; n int;
begin
 if auth.uid() is null or exp_is_researcher() is not true then raise exception 'forbidden'; end if;
 if op='export' then
  return coalesce((select jsonb_agg(a order by pid,ui) from study5_answers a where id is null or pid=id),'[]');
 end if;
 if op='status' then
  return jsonb_build_object('session',(select jsonb_build_object('pid',pid,'gender',gender,'ui',ui,'stage',stage)
   from study5_live where expires>now()),'saved',coalesce((select jsonb_agg(jsonb_build_object('pid',pid,'ui',ui,'variant',variant)) from study5_answers),'[]'));
 end if;
 perform pg_advisory_xact_lock(hashtext('study5_session'));
 select * into s from study5_live for update;
 if op='close' and s.pid=id then
  delete from study5_live where pid=id;
  return 'true';
 end if;
 if op<>'start' or op is null or id is null or id !~ '^P(0[1-9]|10)$'
    or gender_code is null or gender_code not in ('female','male') then raise exception 'invalid start'; end if;
 if s.expires>now() then raise exception 'active session'; end if;
 select min(x) into n from generate_series(1,3) x where not exists(select from study5_answers where pid=id and ui=x);
 if n is null then raise exception 'already submitted'; end if;
 if exists(select from study5_answers where pid=id and ui=2 and variant<>case gender_code when 'male' then '男性用' else '女性用' end) then raise exception 'wrong variant'; end if;
 k:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
 delete from study5_live;
 insert into study5_live(pid,gender,secret,ui) values(id,gender_code,sha256(convert_to(k,'UTF8')),n);
 return to_jsonb(k);
end $$;

create function public.study5_run(k text, op text, room_key uuid default null, data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
 s study5_live; actor text; g text; st jsonb; msgs jsonb; plan jsonb; phase text;
 inv boolean:=false; unlocked boolean; stamp bigint; body text; mid text; result text:='ok'; scores smallint[]; hours int; start_at timestamp;
 invites constant text[]:=array['今度、カフェで1時間だけでもお話ししませんか？','今度、カフェで2時間だけでもお話ししませんか？'];
begin
 select * into s from study5_live for update;
 if not found or s.expires<=clock_timestamp() then raise exception 'expired'; end if;
 if k is null and auth.uid() is not null and exp_is_researcher() is true then actor:='researcher';
 elsif auth.uid() is null and k is not null and s.secret=sha256(convert_to(k,'UTF8')) then actor:='participant';
 else raise exception 'forbidden'; end if;
 if op is null or (op<>'status' and room_key is distinct from s.channel) then raise exception 'stale'; end if;
 g:=case when actor='participant' then s.gender when s.gender='male' then 'female' else 'male' end;
 stamp:=floor(extract(epoch from clock_timestamp())*1000);
 st:=s.state; msgs:=coalesce(st->'messages','[]'); plan:=coalesce(st->'plan','{"phase":"suggested","version":0}');
 phase:=plan->>'phase';
 if op='submit' and actor='participant' and s.stage='survey' then
  if jsonb_typeof(data->'ratings') is distinct from 'array'
    or exists(select from jsonb_array_elements(data->'ratings') v where v<>'null' and (jsonb_typeof(v)<>'number' or v::text !~ '^[1-5]$'))
    or coalesce(jsonb_typeof(data->'comment'),'null') not in ('string','null')
    or coalesce(jsonb_typeof(data->'overall'),'null') not in ('string','null')
    then raise exception 'invalid answers'; end if;
  scores:=array(select jsonb_array_elements_text(data->'ratings')::smallint);
  insert into study5_answers(pid,ui,variant,ratings,comment,overall)
   values(s.pid,s.ui,case when s.ui=2 then case g when 'male' then '男性用' else '女性用' end end,
    scores,case when data->>'comment' ~ '[^[:space:]]' then data->>'comment' end,case when data->>'overall' ~ '[^[:space:]]' then data->>'overall' end);
  s.ui:=s.ui+1; s.stage:=case when s.ui=4 then 'done' else 'chat' end; s.channel:=gen_random_uuid(); st:='{}';
 elsif op='status' then null;
 elsif s.stage<>'chat' then raise exception 'closed';
 elsif op='interrupt' and actor='participant' then s.stage:='stopped';
 elsif op='finish' and actor='participant' and (
   (s.ui=1 and stamp >= (st->>'start')::bigint+300000)
   or (s.ui=2 and msgs @> '[{"inv":true}]')
   or (s.ui=3 and phase='notified' and plan ? 'seen')) then
  s.stage:='survey';
 elsif op='read' then
  if not st ? 'opened' and (s.ui<>1 or actor='participant') then st:=st||jsonb_build_object('opened',stamp); end if;
 elsif op='send' or (s.ui=3 and op='invite') then
  body:=btrim(data->>'body'); mid:=data->>'id';
  if body is null or length(body) not between 1 and 2000 or mid is null or length(mid) not between 1 and 120 then raise exception 'invalid'; end if;
  if op='invite' and (phase<>'suggested' or not body=any(invites) or st ? 'inviter') then raise exception 'invalid invitation'; end if;
  if s.ui=2 then inv:=public.exp_ui2_is_invite(body); end if;
  if inv and not (st @> '{"male":true,"female":true}') then result:='blocked';
  elsif not exists(select from jsonb_array_elements(msgs) v where v->>'id'=mid) then
   if s.ui=3 and body=any(invites) and not st ? 'inviter' then
    st:=st||jsonb_build_object('inviter',actor,'hours',array_position(invites,body));
   elsif s.ui=3 and st->>'inviter'<>actor then st:=st||'{"reply":true}'; end if;
   msgs:=msgs||jsonb_build_array(jsonb_build_object('id',mid,'side',actor,'role',g,'body',body,'at',stamp,'sentAt',stamp,'inv',inv));
   st:=st||jsonb_build_object('messages',msgs);
  end if;
 elsif s.ui=1 and op='consent' then st:=st||jsonb_build_object(actor,true);
 elsif s.ui=1 and op='typing' and st @> '{"participant":true,"researcher":true}' then
  if not st ? 'start' then st:=st||jsonb_build_object('start',stamp); end if;
 elsif s.ui=2 and op='intent' and jsonb_typeof(data->'on')='boolean' then
  unlocked:=st @> '{"male":true,"female":true}';
  st:=st||jsonb_build_object(g,data->'on','rev',coalesce((st->>'rev')::int,0)+1);
  if unlocked <> (st @> '{"male":true,"female":true}') then
   if unlocked then st:=st||jsonb_build_object('relock_seq',coalesce((st->>'relock_seq')::int,0)+1);
   else st:=st||jsonb_build_object('unlock_seq',coalesce((st->>'unlock_seq')::int,0)+1); end if;
  end if;
 elsif s.ui=3 and op='day' and actor='researcher' and phase='suggested' and st ? 'reply' and data @> '{"agreed":true}' and (data->>'count')::int=jsonb_array_length(msgs) then
  hours:=(st->>'hours')::int; start_at:=(data->>'start')::timestamp;
  if start_at is null or not isfinite(start_at) then raise exception 'invalid'; end if;
  plan:=jsonb_build_object('phase','day','version',1,'proposal',1,'start',data->>'start','hours',hours,
   'end',to_char(start_at+make_interval(hours=>hours),'YYYY-MM-DD"T"HH24:MI'));
  st:=st||jsonb_build_object('plan',plan,'day',stamp);
 elsif s.ui=3 and op='notify' and phase='day' and actor='researcher' then
  plan:=plan||'{"phase":"notified","version":2}'; st:=st||jsonb_build_object('plan',plan,'notify',stamp);
 elsif s.ui=3 and op='seen' and phase='notified' and actor='participant' then
  st:=st||jsonb_build_object('plan',plan||'{"seen":true,"version":3}');
 elsif s.ui=3 and op='reset' and actor='researcher' then
  st:='{}'; s.channel:=gen_random_uuid();
 else raise exception 'invalid transition'; end if;
 if s.ui=1 and (st->>'start')::bigint+300000<=stamp and s.stage='chat' then s.stage:='survey'; end if;
 if s.stage<>'chat' then st:='{}'; end if;
 if s.state is distinct from st or op in ('submit','interrupt','finish','reset') or s.stage='survey' then
  update study5_live set state=st,ui=s.ui,stage=s.stage,channel=s.channel where singleton and (state,ui,stage,channel) is distinct from (st,s.ui,s.stage,s.channel);
 end if;
 if s.ui=2 and s.stage='chat' and op<>'status' then
  st:=st||jsonb_build_object('intro',public.exp_ui2_v2_script()->'history');
 end if;
 return jsonb_build_object('pid',s.pid,'ui',s.ui,'gender',s.gender,'role',g,'side',actor,'stage',s.stage,'channel',s.channel,
  'wire',case when s.ui=1 and s.stage='chat' and op='status'
    then encode(sha256(s.secret || uuid_send(s.channel)), 'hex') end,
  'now',stamp,'result',result,'state',case when op='status' then '{}'::jsonb else st end);
end $$;
revoke all on function public.study5_admin(text,text,text),public.study5_run(text,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.study5_admin(text,text,text) to authenticated;
grant execute on function public.study5_run(text,text,uuid,jsonb) to anon,authenticated;
commit;
