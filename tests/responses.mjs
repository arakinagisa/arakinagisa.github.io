// Regression test for v4.1 downloads. See v5.mjs for the current format.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {loadResponses, responseSheets, summary} from '../study/responses.js';
import {packLegacy as packSubmission, legacyForm as formFor} from '../study/forms.js';
import {workbook} from '../study/workbook.js';

function answer(id,ui,role,epoch,ratings,comments) {
  const {p_answers,p_comment}=packSubmission(ui,ratings,comments);
  return {
    participant_id:id, participant_gender:role, epoch,
    submitted_at:'2026-12-18T16:02:03+00:00',
    ...Object.fromEntries(p_answers.map((v,i)=>['Q'+(i+1),v])), Q10:p_comment
  };
}
const mock={};
for (let n=1;n<=10;n++) {
  const id='P'+String(n).padStart(2,'0');
  const role=n%2?'female':'male';
  for (const ui of [1,2,3]) {
    const {ratings}=formFor(ui,role);
    const scores=ratings.map((_,j)=>n===1&&ui===1?null:[5,null,4,3,2,1,5,4][j]);
    const text=n===1&&ui===1?'':n===2?'=2+2':'改行と記号\n<&>🌱';
    mock['ui'+ui+'-'+id.toLowerCase()]=[answer(id,ui,role,3,scores,ui===3?[text,'全体の感想']:[text])];
  }
}
mock['ui2-p01'].push({...mock['ui2-p01'][0],epoch:2,Q10:'study-v4:旧版'});
mock['ui3-p10'].push({...mock['ui3-p10'][0],epoch:1});
const calls=[];
function rpc(name,{p_room}) {
  calls.push([name,p_room]);
  return {abortSignal:async()=>({data:mock[p_room]})};
}
const load=()=>loadResponses({rpc},new AbortController().signal,'v4.1');
const rooms=await load();
assert.equal(calls.length,30);
assert.equal(new Set(calls.map(c=>c[1])).size,30);
assert.ok(calls.every(c=>c[0]==='exp_suite_questionnaire_export'));
assert.equal(summary(rooms)[0].count,1);
assert.equal(summary(rooms)[1].older,1);
assert.equal(summary(rooms)[29].count,2);
assert.ok(!JSON.stringify(summary(rooms)).includes('全体の感想'));
const sheets=responseSheets(rooms);
assert.deepEqual(sheets.map(s=>s.name),['UI①_男女共通','UI②_女性','UI②_男性','UI③_男女共通']);
assert.deepEqual(sheets.map(s=>s.rows.length),[10,5,5,11]);
assert.deepEqual(sheets.map(s=>s.columns.length),[13,12,12,15]);
assert.equal(sheets[1].columns[4],'Q3_安心感（共通）');
assert.equal(sheets[2].columns[5],'Q4_安心感（共通）');
assert.equal(sheets[3].columns[11],'Q10_全体コメント');
assert.equal(sheets[3].rows[0][11],'全体の感想');
assert.deepEqual(sheets[3].rows.slice(-2).map(r=>r.at(-1)),[1,3]);
assert.ok(sheets[0].rows[0].slice(2,9).every(v=>v===null));
assert.equal(sheets[2].rows[0][0],'P02');
assert.equal(sheets[2].rows[0][3],null);
assert.equal(sheets[2].rows[0][8],'=2+2');
assert.equal(new Date(Math.round((sheets[0].rows[0].at(-3)-25569)*86400000)).toISOString(),'2026-12-19T01:02:03.000Z');
const blob=workbook(sheets);
assert.ok(blob.size>1000);
if (process.argv[2]) writeFileSync(process.argv[2],new Uint8Array(await blob.arrayBuffer()));
if (process.argv[3]) writeFileSync(process.argv[3],JSON.stringify(mock));
mock['ui1-p01']=[];
assert.equal(summary(await load())[0].count,0);
mock['ui2-p01'][0].participant_gender='unknown';
delete mock['ui3-p03'];
const broken=await load();
assert.equal(summary(broken)[1].count,null);
assert.equal(summary(broken)[8].count,null);
assert.throws(()=>responseSheets(broken));
console.log('Questionnaire status, grouping and export checks passed.');
