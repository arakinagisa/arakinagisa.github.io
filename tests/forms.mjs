import assert from 'node:assert/strict';
import {formFor,packSubmission,unpackRow,scale} from '../study/forms.js';

assert.equal(scale.length,5);
assert.throws(()=>formFor(2,'unknown'));
assert.throws(()=>packSubmission(3,Array(8).fill(5),''));
assert.throws(()=>packSubmission(1,Array(7).fill(6),''));
assert.equal(unpackRow({Q10:'study-v6.0:'},1),null);
for (const ui of [1,2]) {
  const count=formFor(ui,'male').ratings.length;
  for (let number=0;number<6**count;number++) {
    let value=number;
    const ratings=Array.from({length:count},()=>{
      const digit=value%6;
      value=Math.floor(value/6);
      return digit || null;
    });
    const {p_answers}=packSubmission(ui,ratings,'');
    const raw={Q10:'study-v6.1:',survey_text:''};
    p_answers.forEach((v,i)=>raw['Q'+(i+1)]=v);
    const decoded=unpackRow(raw,ui);
    for (let i=0;i<count;i++) assert.equal(decoded['Q'+(i+1)],ratings[i]);
  }
}
console.log('All combinations of 6 and 7 ratings including blank answers passed.');
