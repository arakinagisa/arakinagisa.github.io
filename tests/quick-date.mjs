// Node 24+. No database connection.
import assert from 'node:assert/strict';
import {adapt} from '../ui3-source/src/quickDateAdapter.ts';
import {START_TIMES,upcomingDates,FIXED_DATES} from '../ui3-source/src/experiment.ts';
const dates=upcomingDates(new Date(2026,11,31));
assert.equal(dates.length,14);
assert.equal(dates[0],'2027-01-01');
assert.equal(dates.at(-1),'2027-01-14');
FIXED_DATES.push('2027-02-20');
assert.deepEqual(upcomingDates(),['2027-02-20']);
assert.deepEqual(START_TIMES,Array.from({length:23},(_,i)=>600+i*30));
const plan={phase:'proposed',proposal:1,start:'2027-01-01T10:30',hours:1};
const next={...plan,proposal:3,start:'2027-01-02T21:00',hours:2};
const history=[
 {action:'propose',plan,side:'researcher',at:100},
 {action:'agree',plan,side:'participant',at:101},
 {action:'propose',plan:next,side:'participant',at:102},
];
const raw={epoch:4,side:'participant',participantGender:'male',messages:[],history};
const state=adapt(raw);
assert.equal(state.proposals[0].supersededAt,102);
assert.equal(state.proposals[1].pAgreedAt,null);
assert.equal(state.proposals[1].duration,120);
assert.equal(state.proposals[1].start,1260);
assert.equal(state.confirmedId,null);
history.push({action:'agree',plan:next,side:'researcher',at:103},
 {action:'agree',plan:{...next,phase:'confirmed'},side:'participant',at:104},
 {action:'day',at:105},{action:'notify',at:106},{action:'seen',at:107});
const restored=adapt(raw);
assert.equal(restored.confirmedId,3);
assert.equal(restored.confirmedAt,104);
assert.equal(restored.endAt,106);
assert.equal(restored.proposals[1].rAgreedAt,103);
console.log('Quick date timeline and date settings passed');
