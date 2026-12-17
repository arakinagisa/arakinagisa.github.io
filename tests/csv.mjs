// Regression test for v4.1 downloads. See v5.mjs for the current format.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {packLegacy as packSubmission,legacyForm as formFor} from '../study/forms.js';
import {loadResponses, responseSheets, legacyNames as csvNames} from '../study/responses.js';
import {csvText, records, sameRecords, japanTime, exportFile} from '../study/csv.js';

const names=['UI①_男女共通.csv','UI②_女性.csv','UI②_男性.csv','UI③_男女共通.csv'];
assert.deepEqual(csvNames,names);
const fixture={};
const comment='1行目,「"はい"」\r\n2行目\n🍀';
const overall=' \t=SUM(1,2)';
function answer(id,role,ui,epoch,blank=false) {
  const ratings=formFor(ui,role).ratings.map((_,n)=>blank?null:[1,2,null,4,5,3,2,1][n]);
  const notes=ui===3?[comment,overall]:[comment];
  const {p_answers,p_comment}=packSubmission(ui,ratings,blank?notes.map(()=>''):notes);
  return {participant_id:id,participant_gender:role,epoch,submitted_at:'2026-12-31T15:02:03.456Z',
    ...Object.fromEntries(p_answers.map((v,i)=>['Q'+(i+1),v])),Q10:p_comment,chat:'not exported'};
}
for (const [id,role] of [['P01','female'],['P02','male']]) {
  for (const ui of [1,2,3]) {
    fixture['ui'+ui+'-'+id.toLowerCase()]=[answer(id,role,ui,2),answer(id,role,ui,1,true)];
  }
}
const rpc=(name,{p_room})=>{
  assert.equal(name,'exp_suite_questionnaire_export');
  return {abortSignal:async()=>({data:fixture[p_room]??[]})};
};
const rooms=await loadResponses({rpc},new AbortController().signal,'v4.1');
const entries=records(rooms);
assert.equal(entries.length,12);
assert.ok(!JSON.stringify(entries).includes(comment));
assert.ok(sameRecords(entries,records(rooms)));
assert.ok(!sameRecords(entries,entries.slice(1)));
assert.ok(!sameRecords(entries,entries.toReversed()));
const groups=new Map(entries.map(row=>[row.key,row.epoch===1?'test':'main']));
assert.throws(()=>exportFile(rooms,new Map(),'main'),/Unclassified/);
assert.throws(()=>exportFile(rooms,groups,'other'));
assert.throws(()=>exportFile(rooms.slice(1),groups,'main'));
const sheets=responseSheets(rooms,japanTime);
for(const [idx,name] of names.entries()) {
  const sheet=sheets[idx];
  const {filename,blob}=exportFile(rooms,groups,'main',name);
  assert.equal(filename,name);
  assert.equal(blob.type,'text/csv;charset=utf-8');
  const bytes=new Uint8Array(await blob.arrayBuffer());
  assert.deepEqual([...bytes.slice(0,3)],[239,187,191]);
  const text=new TextDecoder().decode(bytes);
  assert.equal(text.split('\r\n')[0],sheet.columns.join(','));
  assert.ok(text.includes('"1行目,「""はい""」\r\n2行目\n🍀"'));
  assert.ok(text.includes(',2027/01/01 00:02:03,v4.1,2\r\n'));
  assert.ok(!text.includes('not exported'));
  assert.ok(text.includes(idx===2?'P02,男性,1,2,,4,5,3,':'P01,女性,1,2,,4,5,3,'));
  if(idx===3) assert.ok(text.includes(',"\' \t=SUM(1,2)",'));
  const empty=await exportFile(rooms,groups,'test',name).blob.text();
  const cells=empty.split('\r\n')[1].split(',');
  assert.equal(cells.length,sheet.columns.length);
  assert.ok(cells.slice(2,-3).every(c=>c===''));
  assert.equal(cells.at(-1),'1');
}
for(const prefix of ['=','+','-','@','＝','＋','－','＠','  =','\t+','\u200b@','\uFEFF=','\r\n-']) {
  const text=csvText({columns:['コメント'],rows:[[prefix+'1']]});
  assert.ok(text.startsWith('\uFEFFコメント\r\n\'' ) || text.startsWith('\uFEFFコメント\r\n"\'' ));
}
for(const kind of ['main','test']) {
  const {filename,blob}=exportFile(rooms,groups,kind);
  assert.equal(filename,kind==='main'?'質問票_本実験.zip':'質問票_テスト.zip');
  assert.equal(blob.type,'application/zip');
  if(process.argv[2]) writeFileSync(process.argv[2]+'/'+kind+'.zip',new Uint8Array(await blob.arrayBuffer()));
}
console.log('CSV encoding, quoting, formula protection, JST and group separation passed.');
