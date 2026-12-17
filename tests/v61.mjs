import assert from 'node:assert/strict';
import {packSubmission,formFor,unpackRow} from '../study/forms.js';
import {loadResponses,responseSheets,summary,csvNames} from '../study/responses.js';
import {japanTime,exportFile} from '../study/csv.js';

const blank = ['','','',''];
const notes = ['テスト, 1','感想\n"追記"','=1+2','🍀'];
const fixture = {};
const rpc = (name,{p_room})=>({abortSignal: async()=>({data:fixture[p_room]||[]})});
const load = ()=>loadResponses({rpc},new AbortController().signal);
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
    const p_comment='study-v6.1:';
    const raw = {participant_id:id,participant_gender:role,epoch:2,
      submitted_at:'2026-12-31T15:01:00Z',Q10:p_comment,survey_text:p_text,
      ...Object.fromEntries(p_answers.map((v,j)=>['Q'+(j+1),v]))};
    const decoded = unpackRow(raw,ui);
    assert.equal(decoded.version,'v6.1');
    assert.deepEqual(values,ratings.map((_,j)=>decoded['Q'+(j+1)]));
    assert.equal(decoded['Q'+(ratings.length+1)],comment);
    if (ui===3) {
      raw.date_minutes=i%2?60:120;
      raw.selected_by=i<=5?'participant':'researcher';
      if (i!==10) {
        const texts=i%4===1 || i%4===0?blank:notes;
        raw.interview_at='2026-12-31T15:05:00Z';
        raw.interview_method=null;
        raw.interview_answers=texts;
      }
    }
    fixture['ui'+ui+'-'+id.toLowerCase()] = [raw];
  }
}
fixture['ui1-p01'].push({epoch:1,Q10:'study-v6.0:',survey_text:'旧回答'});
const rooms=await load();
assert.equal(summary(rooms).filter(c=>c.count===1).length,30);
assert.equal(summary(rooms).filter(c=>c.interviews).length,9);
assert.throws(()=>packSubmission(1,Array(7).fill(5),'a'.repeat(4001)));
assert.equal(packSubmission(2,Array(6).fill(4),'　 ').p_text,'');
assert.equal(packSubmission(3,Array(7).fill(2),'a'.repeat(4000)).p_text.length,4000);
const sheets=responseSheets(rooms,japanTime);
assert.deepEqual(sheets.map(s=>s.rows.length),[10,5,5,10,9]);
assert.deepEqual(sheets.map(s=>s.columns.length),[12,11,11,14,8]);
assert.deepEqual(sheets.map(s=>s.name+'.csv'),csvNames);
assert.deepEqual(sheets[3].rows[0].slice(2,4),[60,'参加者']);
assert.deepEqual(sheets[3].rows[5].slice(2,4),[120,'研究者']);
assert.equal(sheets[3].columns[6],'Q3_安心感（共通）');
assert.deepEqual(sheets[4].rows[0].slice(2,6),blank);
assert.deepEqual(sheets[4].rows[1].slice(2,6),notes);
assert.deepEqual(sheets[4].columns,['参加者ID','参加者区分','Q1_リアルタイムチャット補足','Q2_会う意思に応じた誘いの制限補足','Q3_Quick初デート補足','Q4_全体コメント','回答日時（日本時間）','実施回']);
for (const [i,ui] of [1,2,2,3].entries()) {
  assert.equal(sheets[i].columns.at(-3),'Q'+(ui===2?'7':'8')+'_自由記述');
  for (const row of sheets[i].rows)
    assert.equal(row.at(-3),fixture['ui'+ui+'-'+row[0].toLowerCase()][0].survey_text);
}
for(const sheet of sheets) {
  const {blob}=exportFile(rooms,sheet.name+'.csv');
  assert.deepEqual([...new Uint8Array(await blob.arrayBuffer()).slice(0,3)],[239,187,191]);
  const text=await blob.text();
  assert.ok(!text.includes('版')&&!text.includes('旧回答'));
  if(sheet===sheets[4]) {
    assert.ok(text.includes('"テスト, 1","感想\n""追記""",\'=1+2,🍀,2027/01/01 00:05:00,2'));
  }
}
assert.ok((await exportFile(rooms,csvNames[0]).blob.text()).includes('P10,女性,,,,,,,,,2027/01/01 00:01:00,2'));
const zip=exportFile(rooms);
assert.equal(zip.filename,'全回答.zip');
assert.equal(zip.blob.type,'application/zip');
fixture['ui3-p10'][0].interview_at='2027-01-01T10:00:00Z';
const invalid = await load(); assert.throws(()=>responseSheets(invalid),/Incomplete/);
Object.assign(fixture['ui3-p10'][0],{interview_method:null,interview_answers:blank});
assert.equal(summary(await load()).filter(c=>c.interviews===1).length,10);
console.log('Current survey, interview, five CSVs and ZIP passed.');
