import assert from 'node:assert/strict';
import {shouldShowProposal, proposalSheet} from '../ui1/proposal.js';

const initial = {phase:'initial', epoch:7, list_opened_at:1000, proposals:{}};
for (const side of ['participant', 'researcher']) {
  const other = side === 'participant' ? 'researcher' : 'participant';
  const waiting = {...initial, phase:'waiting', ['consent_'+other]:true};
  assert.equal(shouldShowProposal(initial, side, true, 10999, null), false);
  assert.equal(shouldShowProposal(initial, side, false, 11000, null), false);
  assert.equal(shouldShowProposal(initial, side, true, 11000, null), true);
  assert.equal(shouldShowProposal(waiting, side, false, 12000, 7), true);
  // A reload or an old dismissal event cannot strand the other party.
  for (const result of [null, 'dismissed', 'declined', 'accepted']) {
    const restored = {...waiting, proposals:{[side]:{shown:true, result}}};
    assert.equal(shouldShowProposal(restored, side, false, 12000, null), true);
  }
  assert.equal(shouldShowProposal({...waiting, ['consent_'+side]:true}, side, true, 12000, 7), false);
  for (const phase of ['ready', 'live', 'ended', 'cancelled']) {
    assert.equal(shouldShowProposal({...initial, phase}, side, true, 12000, 7), false);
  }
  assert.equal(shouldShowProposal({...initial, epoch:8, list_opened_at:null}, side, true, 12000, 7), false);
}

for (const [pending, online] of [[false,true],[true,true],[false,false],['failed',true]]) {
  const handlers = [];
  const react = {createElement(tag, props, ...children) {
    if (props?.onClick || tag === 'button') handlers.push({tag, props, children});
  }};
  const accept = () => {};
  proposalSheet(react,'ななみ',accept,pending,online);
  assert.equal(handlers.length,1);
  assert.equal(handlers[0].tag,'button');
  assert.equal(handlers[0].props.onClick,accept);
  assert.equal(handlers[0].props.disabled,pending === true || !online);
  assert.equal(handlers[0].children[0],'2分30秒だけ話してみる');
}
console.log('UI1 persistent proposal, consent order, reconnect, reload and reset passed.');
