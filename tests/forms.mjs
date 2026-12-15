import assert from 'node:assert/strict';
import {questions, packRatings, packComment, unpackRow} from '../study/forms.js';
import {exportPanel} from '../study/workbook.js';
import {writeFileSync} from 'node:fs';
const keys=Array.from({length:10},(_,i)=>'Q'+(i+1));
import {formFor,scale,packSubmission,commentLimit,surveyVersion} from '../study/forms.js';
assert.deepEqual(scale,['全くそう思わない','あまりそう思わない','どちらともいえない','ややそう思う','非常にそう思う']);
function current(ui, ratings, comments) {
  const {p_answers,p_comment}=packSubmission(ui, ratings, comments);
  assert.equal(p_answers.length,9);
  assert.ok(p_answers.every(digit=>Number.isInteger(digit) && digit>=1 && digit<=5));
  assert.ok(p_comment.length<=4000);
  return {...Object.fromEntries(p_answers.map((d,i)=>[keys[i],d])),Q10:p_comment};
}

const shared = ['安心感（共通）','利用意向（共通）','出会い促進（共通）'];
for (const [ui, role, indices] of [[1,'male',[3,5,7]],[1,'female',[3,5,7]],[2,'female',[3,5,6]],[2,'male',[4,5,6]],[3,'male',[4,7,8]],[3,'female',[4,7,8]]]) {
  const {ratings,comments}=formFor(ui,role);
  assert.equal(ratings.length,[0,7,6,8][ui]);
  assert.equal(comments.length,ui===3?2:1);
  assert.deepEqual(indices.map(n=>ratings[n-1][0]),shared);
  assert.ok(comments.every(([,text])=>text.endsWith('（任意）')));
  const full='あ'.repeat(commentLimit(ui));
  for (const text of [comments.map(()=>''),comments.map(()=>full),['改行\n😀:study-v4:.  ', ''].slice(0,comments.length),['','全体'].slice(0,comments.length)]) {
    const values=ratings.map((_,i)=>[null,1,2,3,4,5,'',null][i]);
    const row=unpackRow(current(ui,values,text),ui);
    assert.equal(row.version,surveyVersion);
    assert.deepEqual(keys.slice(0,ratings.length+comments.length).map(k=>row[k]),[...values.map(v=>v||null),...text]);
  }
}
assert.throws(()=>formFor(2,undefined));
assert.equal(formFor(3).ratings[2][1],'合意した終了時刻に双方へ同時に通知が届く機能があることで、初デート前の安心感が高まると思いますか？');
assert.throws(()=>packSubmission(3,Array(8).fill(1),['x'.repeat(commentLimit(3)+1),'']));
assert.throws(()=>packSubmission(3,Array(8).fill(1),['only one']));
assert.throws(()=>packRatings(Array(9).fill(1)));
assert.throws(()=>packRatings([6]));

function sample(a,version){
  const row=Object.fromEntries(packRatings(a).map((x,i)=>[keys[i],x]));
  row.Q10=version==='v4'?packComment('自由記述'):'study-'+version+':旧回答';
  return row;
}
for(const [ui,role,index] of [[1,'female',2],[1,'male',2],[2,'female',2],[2,'male',3],[3,'female',3],[3,'male',3]]){
  assert.equal(questions(ui,role)[index],'通常のマッチングアプリと比べて、この機能があることで、初デート前の安心感が高まると感じましたか？');
}
let total=0;
for(const ui of [1,2,3]){
  for(const role of ['male','female'])assert.equal(questions(ui,role).length,ui+4);
  assert.equal(questions(ui,'male')[0]===questions(ui,'female')[0],ui!==2);
  for(const version of ['v2','v3','v4',surveyVersion]){
    const n=version===surveyVersion?formFor(ui,'female').ratings.length:version==='v2'?(ui===3?6:5):ui+4;
    for(let i=0;i<6**n;i++){
      const a=Array.from({length:n},(_,j)=>Math.floor(i/6**j)%6||null);
      const row=version===surveyVersion?current(ui,a,ui===3?['自由記述','全体']:['自由記述']):sample(a,version);
      const r=unpackRow(row,ui);
      if(version===surveyVersion && ui===3)assert.equal(r.Q10,'全体');
      assert.equal(r.version,version);
      assert.deepEqual(keys.slice(0,n).map(k=>r[k]),a);
      assert.equal(r[keys[n]],version==='v4'||version===surveyVersion?'自由記述':'旧回答');
      total++;
    }
  }
}
console.log(total);
assert.deepEqual(unpackRow({Q10:'旧'},3),{Q10:'旧',version:'v1'});
const React={createElement:(tag,props,...children)=>({tag,props,children}),useState:v=>[v,()=>{}]};
const db={rpc:async(_,args)=>{
  if(_==='quick_date_export')return {data:[]};
  if(!args.p_room)return {data:null};
  const ui=Number(args.p_room[2]);
  return {data:[sample(Array(ui===3?6:5).fill(2),'v2'),sample(Array(ui+4).fill(5),'v3'),sample(Array(ui+4).fill(4),'v4'),
    current(ui,Array(formFor(ui,'male').ratings.length).fill(3),ui===3?['記述<&>','全体\nコメント']:['記述'])]};
}};
let file;
globalThis.document={createElement:()=>({click(){}})};
globalThis.setTimeout=()=>{};
URL.createObjectURL=b=>{file=b;return 'blob:mock'};
const view=exportPanel(React,db,async()=>[],['id','text'],keys)({participant:'P01'});
await view.children[1].props.onClick();
assert.ok(file?.size>0);
if(process.argv[2])writeFileSync(process.argv[2],Buffer.from(await file.arrayBuffer()));
