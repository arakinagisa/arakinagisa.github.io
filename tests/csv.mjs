import assert from 'node:assert/strict';
import {csvText,japanTime} from '../study/csv.js';
import {csvNames} from '../study/responses.js';

assert.deepEqual(csvNames,['UI①_男女共通.csv','UI②_女性.csv','UI②_男性.csv','UI③_男女共通.csv','インタビュー_男女共通.csv']);
assert.equal(japanTime(Date.parse('2026-12-31T15:02:03.456Z')),'2027/01/01 00:02:03');
assert.throws(()=>csvText({columns:['Q1'],rows:[[1,2]]}));
const comment='1行目,「"はい"」\r\n2行目\n🍀';
assert.equal(csvText({columns:['Q1','Q2'],rows:[[null,comment]]}),
  '\uFEFFQ1,Q2\r\n,"1行目,「""はい""」\r\n2行目\n🍀"\r\n');
for(const prefix of ['=','+','-','@','＝','＋','－','＠','  =','\t+','\u200b@','\uFEFF=','\r\n-']) {
  const text=csvText({columns:['コメント'],rows:[[prefix+'1']]});
  assert.ok(text.startsWith('\uFEFFコメント\r\n\'' ) || text.startsWith('\uFEFFコメント\r\n"\'' ));
}
console.log('CSV encoding, quoting, formula protection and JST passed.');
