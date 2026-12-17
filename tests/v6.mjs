import assert from 'node:assert/strict';
import {packSubmission,formFor,unpackRow,packLegacy} from '../study/forms.js';
import {interviewMethod} from '../study/interview.js';
import {loadResponses,responseSheets,summary,csvNames} from '../study/responses.js';
import {records,sameRecords,japanTime,exportFile} from '../study/csv.js';

const blank = ['','','',''];
const notes = ['テスト, 1','感想\n"追記"','=1+2','🍀'];
assert.equal(interviewMethod(false,false,['  ','　','','']),null);
assert.equal(interviewMethod(false,true,notes),null);
assert.equal(interviewMethod(true,true,blank),null);
const fixture = {};
const rpc = (name,{p_room})=>({abortSignal: async()=>({data:fixture[p_room]||[]})});
const load = ()=>loadResponses({rpc},new AbortController().signal,'v6.0');
for (let i=1;i<=10;i++) {
  const id = 'P'+String(i).padStart(2,'0');
  const role = i<=5?'male':'female';
  for (const ui of [1,2,3]) {
    const {ratings,comments} = formFor(ui,role);
    assert.equal(comments.length,1);
    assert.equal(ratings.length,[0,7,6,7][ui]);
    assert.equal(ratings[ui===2 && i<=5?3:2][0],'安心感（共通）');
    const values = ratings.map((_,j)=>i===10?null:[1,2,3,4,5,null,2][j]);
    const comment = i===10 ? '' : notes[(i+ui)%4];
    const {p_answers,p_text} = packSubmission(ui,values,comment);
    const p_comment='study-v6.0:';
    const raw = {participant_id:id,participant_gender:role,epoch:2,
      submitted_at:'2026-12-31T15:01:00Z',Q10:p_comment,survey_text:p_text,
      ...Object.fromEntries(p_answers.map((v,j)=>['Q'+(j+1),v]))};
    const decoded = unpackRow(raw,ui);
    assert.equal(decoded.version,'v6.0');
    assert.deepEqual(values,ratings.map((_,j)=>decoded['Q'+(j+1)]));
    assert.equal(decoded['Q'+(ratings.length+1)],comment);
    if (ui===3) {
      raw.date_minutes=i%2?60:120;
      raw.selected_by=i<=5?'participant':'researcher';
      if (i!==10) {
        const texts=i%4===1 || i%4===0?blank:notes;
        raw.interview_at='2026-12-31T15:05:00Z';
        raw.interview_method=interviewMethod(i%2===1,i%4===0,texts);
        raw.interview_answers=texts;
      }
    }
    fixture['ui'+ui+'-'+id.toLowerCase()] = [raw];
  }
}
const archive=packLegacy(1,Array(7).fill(2),['旧回答']);
fixture['ui1-p01'].push({...fixture['ui1-p01'][0],epoch:1,Q10:archive.p_comment,
  ...Object.fromEntries(archive.p_answers.map((v,j)=>['Q'+(j+1),v]))});
const rooms=await load();
const rows=records(rooms);
const selection=new Map(rows.map(row=>[row.key,row.id==='P10'?'test':'main']));
assert.equal(rows.length,30);
assert.equal(summary(rooms)[0].older,1);
assert.equal(summary(rooms).filter(c=>c.interviews).length,9);
assert.throws(()=>packSubmission(1,Array(7).fill(5),'a'.repeat(4001)));
assert.equal(packSubmission(2,Array(6).fill(4),'　 ').p_text,'');
assert.equal(packSubmission(3,Array(7).fill(2),'a'.repeat(4000)).p_text.length,4000);
const sheets=responseSheets(rooms,japanTime);
assert.deepEqual(sheets.map(s=>s.rows.length),[10,5,5,10,9]);
assert.deepEqual(sheets.map(s=>s.columns.length),[13,12,12,15,10]);
assert.deepEqual(sheets.map(s=>s.name+'.csv'),csvNames);
assert.deepEqual(sheets[3].rows[0].slice(2,4),[60,'参加者']);
assert.deepEqual(sheets[3].rows[5].slice(2,4),[120,'研究者']);
assert.equal(sheets[3].columns[6],'Q3_安心感（共通）');
assert.deepEqual(sheets[4].rows.slice(0,4).map(r=>r[2]),['口頭','テキスト','口頭＋テキスト','回答しない']);
assert.deepEqual(sheets[4].rows[1].slice(3,7),notes);
assert.deepEqual(sheets[4].columns.slice(3,7),['Q1_全体コメント','Q2_UI①補足','Q3_UI②補足','Q4_UI③補足']);
for (const [i,ui] of [1,2,2,3].entries()) {
  assert.equal(sheets[i].columns.at(-4),'Q'+(ui===2?'7':'8')+'_自由記述');
  for (const row of sheets[i].rows)
    assert.equal(row.at(-4),fixture['ui'+ui+'-'+row[0].toLowerCase()][0].survey_text);
}
for(const sheet of sheets) {
  const {blob}=exportFile(rooms,selection,'main',sheet.name+'.csv');
  assert.deepEqual([...new Uint8Array(await blob.arrayBuffer()).slice(0,3)],[239,187,191]);
  const text=await blob.text();
  assert.ok(!text.includes('P10')&&!text.includes('旧回答'));
  if(sheet===sheets[4]) {
    assert.ok(text.includes('"テスト, 1","感想\n""追記""",\'=1+2,🍀,2027/01/01 00:05:00,v6.0,2'));
  }
}
assert.equal((await exportFile(rooms,selection,'test',csvNames[4]).blob.text()).trim().split('\r\n').length,1);
fixture['ui3-p10'][0].interview_at='2027-01-01T10:00:00Z';
const invalid = await load(); assert.throws(()=>responseSheets(invalid),/Incomplete/);
Object.assign(fixture['ui3-p10'][0],{interview_method:'skip',interview_answers:blank});
assert.equal(sameRecords(rows,records(await load())),false);
console.log('v6 survey, interview, 5 CSVs, versions, timing and classification OK');
