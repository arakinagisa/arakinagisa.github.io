// Node 24+. No database connection.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {adapt} from '../ui3-source/src/quickDateAdapter.ts';
import {initialChat,START_TIMES,upcomingDates,FIXED_DATES} from '../ui3-source/src/experiment.ts';
const ui2Script = readFileSync(new URL('../migrations/ui2_history.sql',import.meta.url),'utf8').split('$json$')[1];
assert.deepEqual(initialChat,JSON.parse(ui2Script).history);
assert.equal(initialChat.filter(entry=>entry.sp!=='day').length,8);
const dates=upcomingDates(new Date(2026,11,31));
assert.equal(dates.length,14);
assert.equal(dates[0],'2027-01-01');
assert.equal(dates.at(-1),'2027-01-14');
FIXED_DATES.push('2027-02-20');
assert.deepEqual(upcomingDates(),['2027-02-20']);
assert.deepEqual(START_TIMES,Array.from({length:23},(_,i)=>600+i*30));
const plan={phase:'proposed',proposal:1,start:'2027-01-01T10:30',hours:1};
const next={...plan,proposal:3,start:'2027-01-02T21:00',hours:2};
const history=[
 {action:'propose',plan,side:'researcher',at:100},
 {action:'agree',plan,side:'participant',at:101},
 {action:'propose',plan:next,side:'participant',at:102},
];
const raw={epoch:4,side:'participant',participantGender:'male',messages:[],history};
const state=adapt(raw);
assert.equal(state.proposals[0].supersededAt,102);
assert.equal(state.proposals[1].pAgreedAt,null);
assert.equal(state.proposals[1].duration,120);
assert.equal(state.proposals[1].start,1260);
assert.equal(state.confirmedId,null);
history.push({action:'agree',plan:next,side:'researcher',at:103},
 {action:'agree',plan:{...next,phase:'confirmed'},side:'participant',at:104},
 {action:'day',at:105},{action:'notify',at:106},{action:'seen',at:107});
const restored=adapt(raw);
assert.equal(restored.confirmedId,3);
assert.equal(restored.confirmedAt,104);
assert.equal(restored.endAt,106);
assert.equal(restored.proposals[1].rAgreedAt,103);
console.log('Quick date timeline and date settings passed');

import {invitation,findInvitation,pendingReplyId} from '../ui3-source/src/experiment.ts';
for (const me of ['participant','researcher']) {
  const other = me === 'participant' ? 'researcher' : 'participant';
  for (const hours of [1,2]) {
    const invite = {side:other, body:invitation(hours), id:'request', at:100};
    const chat = {side:me, body:'こんにちは', id:'msg', at:101};
    assert.equal(pendingReplyId([chat], me, 'female'), null);
    assert.equal(pendingReplyId([invite], me, 'female'), invite.id);
    assert.equal(pendingReplyId([invite], me, 'male'), null);
    assert.equal(pendingReplyId([invite], other, 'female'), null);
    assert.equal(pendingReplyId([invite, chat], me, 'female'), null);
  }
}
for(const hours of [1,2]){
  const messages=[{side:'participant',body:'カフェ巡りが好きで、よく行きます！'}];
  assert.equal(findInvitation(messages),null);
  messages.push({side:'researcher',body:invitation(hours)});
  assert.deepEqual(findInvitation(messages),{hours,replied:false});
  messages.push({side:'participant',body:'来週の予定を確認します'});
  assert.deepEqual(findInvitation(messages),{hours,replied:true});
  messages.forEach((m,i)=>Object.assign(m,{id:String(i),sentAt:i}));
  assert.equal(adapt({...raw,messages,history:[]}).confirmedAt,null);
  const confirmed=adapt({...raw,messages,history:[
    {action:'confirm',side:'researcher',at:125,plan:{...plan,hours,phase:'confirmed'}}
  ]});
  assert.equal(confirmed.confirmedAt,125);
  assert.equal(confirmed.proposals[0].duration,60*hours);
}

const direct=adapt({...raw,history:[
  {action:'day',at:150,plan:{...plan,phase:'day',hours:2}},
  {action:'notify',at:160}
]});
assert.equal(direct.confirmedAt,null);
assert.equal(direct.confirmedId,1);
assert.equal(direct.proposals[0].duration,120);
assert.equal(direct.dayAt,150);
assert.equal(direct.endAt,160);

import {scheduleDialogue} from '../ui3-source/src/experiment.ts';
for (const hours of [1,2]) {
  const invite = {side:'researcher',body:invitation(hours),sentAt:20};
  const reply = {side:'participant',body:'いいですよ！',sentAt:200};
  assert.deepEqual(scheduleDialogue([invite,{...reply,body:'難しいです'}]),[]);
  assert.deepEqual(scheduleDialogue([invite,{...reply,side:invite.side}]),[]);
  const lines = scheduleDialogue([invite,reply,reply]);
  assert.deepEqual(lines.map(m=>m.side),['researcher','participant','researcher','participant']);
  assert.ok(lines[1].body.includes(hours===1?'14:00':'15:00'));
  assert.equal('at' in lines[0],false);
}

import {meetingDialogue,scriptedChat} from '../ui3-source/src/experiment.ts';
for (const role of ['female','male']) {
  const lines = meetingDialogue(role);
  assert.equal(lines[0].side,role==='male'?'participant':'researcher');
  assert.notEqual(lines[0].side,lines[1].side);
  assert.equal(lines[2].body,'見つけました！');
  const sender=lines[0].side;
  const receiver=lines[1].side;
  for (const hours of [1,2]) {
    const invite={side:sender,body:invitation(hours)};
    assert.equal(scriptedChat([invite],role,[],'suggested').next,undefined);
    assert.equal(scriptedChat([invite,{side:receiver,body:'保留します'}],role,[],'suggested').next,undefined);
    const messages=[invite,{side:receiver,body:'いいですよ'}];
    const events=[];
    let phase='suggested';
    for (const action of ['step','step','step','step','day','step','step','notify']) {
      const {next,lines}=scriptedChat(messages,role,events,phase);
      assert.equal(next.action,action);
      assert.equal(lines.length,events.length);
      assert.deepEqual(lines.map(m=>m.at),events.map(e=>e.at));
      if (action==='day') phase='day';
      if (action==='notify') phase='notified';
      events.push({action,at:1000+events.length*120000,plan:{phase}});
    }
    const final=scriptedChat(messages,role,events,phase);
    assert.equal(final.next,undefined);
    assert.equal(final.lines.length,7);
    assert.equal(final.lines[6].body,'見つけました！');
    assert.ok(final.lines[1].body.includes(hours===1?'14:00':'15:00'));
    assert.deepEqual(scriptedChat(messages,role,events,'completed'),final);
  }
}
console.log('One scripted message per click, day transition, restore and notification passed.');
