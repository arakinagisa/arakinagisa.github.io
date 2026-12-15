import assert from 'node:assert/strict';
import {mock} from 'node:test';
import {useChatSurvey, useInviteSurvey} from '../study/transition.js';
import {removeData} from '../study/data-management.js';

// Exercise the timers with no connection to the shared study database.
mock.timers.enable({apis:['setTimeout']});
let cleanup;
const react = {useEffect: effect => { cleanup = effect(); }};
let opened = 0;
const open = epoch => { opened = epoch; };
const ended = {epoch:3, ended_at:500};
useChatSurvey(react, 'researcher', ended, open);
useChatSurvey(react, 'participant', {epoch:3}, open);
mock.timers.tick(2000);
assert.equal(opened,0);
useChatSurvey(react, 'participant', ended, open);
mock.timers.tick(1499);
assert.equal(opened,0);
mock.timers.tick(1);
assert.equal(opened,3);

globalThis.document = {hidden:false};
const invitation = {role:'male', t:'chat', inv:true, at:500, k:'m'};
const delivered = {epoch:1, active:true, unlocked:true, timeline:[invitation]};
const ref = {current:delivered};
let finishes = 0;
function attempt(side='participant',visible=true) {
  useInviteSurvey(react,side,ref,visible,()=>finishes++);
  return cleanup;
}
attempt('researcher');
attempt('participant',false);
for (const change of [{active:false},{unlocked:false},{ended:true},{timeline:[]},
    {timeline:[{...invitation,at:null}]},{timeline:[{...invitation,inv:false}]}]) {
  ref.current = {...delivered,...change};
  attempt();
}
ref.current = delivered;
const cancel = attempt();
cancel();
attempt();
ref.current = {...delivered,epoch:2};
mock.timers.tick(5500);
assert.equal(finishes,0);
attempt();
mock.timers.tick(4999);
assert.equal(finishes,0);
mock.timers.tick(1);
assert.equal(finishes,1);
mock.timers.reset();
delete globalThis.document;

const calls = [];
const db = {rpc:(...args)=>{calls.push(args); return {data:3};}};
const chat = 'チャットログを削除', reset = '全員分を初期化';
await assert.rejects(removeData(db,'chat',reset));
await assert.rejects(removeData(db,'reset',chat));
await assert.rejects(removeData(db,'other',reset));
assert.equal(calls.length,0);
await removeData(db,'chat',chat);
await removeData(db,'reset',reset);
assert.deepEqual(calls,[
  ['exp_suite_delete_bulk',{p_kind:'chat',p_confirm:chat}],
  ['study_reset_all',{p_confirm:reset}]
]);
db.rpc = name => {calls.push(name); return {error:new Error('missing')};};
await assert.rejects(removeData(db,'chat',chat),/missing/);
assert.deepEqual(calls.slice(2),['exp_suite_delete_bulk']);
console.log('Automatic transitions and separate deletion actions passed.');
