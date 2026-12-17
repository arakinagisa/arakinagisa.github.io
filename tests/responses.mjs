import assert from 'node:assert/strict';
import {loadResponses,summary} from '../study/responses.js';
import {exportFile} from '../study/csv.js';
import {packSubmission} from '../study/forms.js';

const mock={};
const calls=[];
function rpc(name,{p_room}) {
  assert.equal(name,'exp_suite_questionnaire_export');
  calls.push(p_room);
  return {abortSignal:async()=>mock[p_room]??{data:[]}};
}
const load=()=>loadResponses({rpc},new AbortController().signal);
const empty=await load();
assert.equal(new Set(calls).size,30);
assert.ok(summary(empty).every(c=>c.count===0));
assert.throws(()=>exportFile(empty),/Empty/);
const {p_answers}=packSubmission(1,[1,null,3,4,5,4,3],'');
const row={participant_id:'P01',participant_gender:'male',epoch:2,submitted_at:'2026-12-31T15:02:03Z',
  ...Object.fromEntries(p_answers.map((v,i)=>['Q'+(i+1),v])),Q10:'study-v6.1:',survey_text:'',chat:'not exported'};
mock['ui1-p01']={data:[row,{...row,epoch:1},...['study-v6.0:','study-v5.0:','study-v4.1:abc.',''].map(Q10=>({Q10}))]};
const rooms=await load();
assert.equal(summary(rooms)[0].count,2);
assert.deepEqual(rooms[0].rows.map(r=>r.epoch),[1,2]);
const csv=await exportFile(rooms,'UI①_男女共通.csv').blob.text();
assert.equal(csv.trim().split('\r\n').length,3);
assert.ok(csv.includes('P01,男性,1,,3,4,5,4,3,,2027/01/01 00:02:03,1\r\n'));
assert.ok(!csv.includes('not exported'));
assert.throws(()=>exportFile(rooms,'unknown.csv'));
assert.throws(()=>exportFile(rooms.slice(1)));
for (const bad of [{error:'offline'},{data:null},...[{participant_id:'P02'},{Q1:6},{participant_gender:'other'},{submitted_at:''},{epoch:null},{survey_text:null}].map(change=>({data:[{...row,...change}]}))]) {
  mock['ui1-p01']=bad;
  const broken=await load();
  assert.equal(summary(broken)[0].count,null);
  assert.throws(()=>exportFile(broken),/Incomplete/);
}
const controller=new AbortController();
controller.abort();
await assert.rejects(loadResponses({rpc},controller.signal),/Cancelled/);
console.log('Empty rooms, multiple rounds, obsolete forms and failed requests passed.');
