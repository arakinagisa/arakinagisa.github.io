import assert from 'node:assert/strict';
import {chatGate, finishEarly} from '../study/transition.js';
import {removeData} from '../study/data-management.js';

// A test run may end early only from a live researcher view. Do not
// release any questionnaire on a failed, stale, or incomplete reply.
const live = {epoch:3, phase:'live', ended_at:null};
let ends = 0;
const end = async () => { ends++; return {epoch:3, ended_at:100}; };
assert.equal(await finishEarly('participant', live, end), null);
assert.equal(await finishEarly('researcher', {...live,phase:'ready'}, end), null);
assert.equal(await finishEarly('researcher', {...live,ended_at:90}, end), null);
assert.equal(ends, 0);
assert.equal(await finishEarly('researcher', live, end), '3:100');
assert.equal(ends, 1);
await assert.rejects(finishEarly('researcher', live, async () => live));
await assert.rejects(finishEarly('researcher', live, async () => ({epoch:4,ended_at:100})));
await assert.rejects(finishEarly('researcher', live, async () => { throw Error('offline'); }));

// Use queued messages to exercise both clients, including retries and stale rooms.
const messages = [], participant = [], researcher = [];
const send = message => messages.push(message);
const r = chatGate('researcher', 3, false, send, stage => researcher.push(stage));
const p = chatGate('participant', 3, false, send, stage => participant.push(stage));
p.finish(); // Only the researcher can initiate the handoff.
for (let i = 0; i < 10; i++) {
  p.retry();
  r.receive(messages.shift());
  r.retry();
}
p.receive({epoch:2, action:'open'});
r.receive({epoch:3, action:'opened'});
assert.deepEqual(messages, []);
assert.deepEqual(participant, []);
assert.deepEqual(researcher, []);

r.finish();
r.finish();
assert.deepEqual(messages.splice(0), [{epoch:3, action:'open'}]); // first signal lost
r.retry();
p.receive(messages.shift());
assert.deepEqual(messages.splice(0), [{epoch:3,action:'opened'}]); // first reply lost
r.receive({epoch:2,action:'opened'});
r.retry();
p.receive(messages.shift());
r.receive(messages.shift());
r.retry();
p.retry();
assert.deepEqual(messages, []);
assert.deepEqual(researcher, ['sending','confirmed']);
assert.deepEqual(participant, ['opened']);

// A participant reconnecting in a different tab can recover even after acknowledgement.
const fresh = chatGate('participant', 3, false, send, stage => participant.push(stage));
fresh.retry();
r.receive(messages.shift());
fresh.receive(messages.shift());
r.receive(messages.shift());
assert.deepEqual(participant, ['opened','opened']);
assert.deepEqual(researcher, ['sending','confirmed']);
const restored = chatGate('researcher', 3, true, send, stage => researcher.push(stage));
restored.retry();
p.receive(messages.shift());
restored.receive(messages.shift());
assert.deepEqual(researcher, ['sending','confirmed','confirmed']);
assert.deepEqual(messages, []);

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
console.log('Researcher-controlled transitions and separate deletion actions passed.');
