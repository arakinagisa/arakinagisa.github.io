import assert from 'node:assert/strict';
import {questions, packRatings, packComment, unpackRow} from '../study/forms.js';
import {exportPanel} from '../study/workbook.js';
import {writeFileSync} from 'node:fs';
const keys=Array.from({length:10},(_,i)=>'Q'+(i+1));
function sample(a,version){
  const row=Object.fromEntries(packRatings(a).map((x,i)=>[keys[i],x]));
  row.Q10=version==='v3'?packComment('自由記述'):'study-v2:旧回答';
  return row;
}
let total=0;
for(const ui of [1,2,3]){
  for(const role of ['male','female'])assert.equal(questions(ui,role).length,ui+4);
  assert.equal(questions(ui,'male')[0]===questions(ui,'female')[0],ui!==2);
  for(const version of ['v2','v3']){
    const n=version==='v2'?(ui===3?6:5):ui+4;
    for(let i=0;i<6**n;i++){
      const a=Array.from({length:n},(_,j)=>Math.floor(i/6**j)%6||null);
      const r=unpackRow(sample(a,version),ui);
      assert.equal(r.version,version);
      assert.deepEqual(keys.slice(0,n).map(k=>r[k]),a);
      assert.equal(r[keys[n]],version==='v3'?'自由記述':'旧回答');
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
  return {data:[sample(Array(ui===3?6:5).fill(2),'v2'),sample(Array(ui+4).fill(5),'v3')]};
}};
let file;
globalThis.document={createElement:()=>({click(){}})};
globalThis.setTimeout=()=>{};
URL.createObjectURL=b=>{file=b;return 'blob:mock'};
const view=exportPanel(React,db,async()=>[],['id','text'],keys)({participant:'P01'});
await view.children[1].props.onClick();
assert.ok(file?.size>0);
if(process.argv[2])writeFileSync(process.argv[2],Buffer.from(await file.arrayBuffer()));
