// Presence gates the first display only. On reconnect the current round's
// recorded display also restores the prompt until this side has consented.
export function shouldShowProposal(state, side, online, now, shownEpoch) {
  if (!state || !['initial', 'waiting'].includes(state.phase)) return false;
  if (state['consent_' + side]) return false;
  if (shownEpoch === state.epoch || state.proposals?.[side]?.shown) return true;
  return online && state.list_opened_at != null && now >= state.list_opened_at + 10000;
}

export function proposalSheet(React, name, accept, submission, online) {
  const pending = submission === true;
  const h = React.createElement;
  return h('div', {className:'online-toast sheet', role:'dialog', 'aria-label':'リアルタイムチャットの提案'},
    h('div', {className:'online-toast-body', style:{paddingRight:0}},
      h('div', {className:'online-toast-title'},
        online && h('span', {className:'online-toast-dot'}), name,
        online ? 'さんがオンラインです' : 'さんとの接続を待っています'),
      h('p', {className:'sheet-lead'}, '2分30秒だけ、リアルタイムチャットしてみませんか？'),
      h('p', null, '入力中の文字がお互いに見えるチャットです。中断したいときは研究者にお知らせください。')),
    submission === 'failed' && h('p', {role:'alert'}, '接続を確認して、もう一度ボタンを押してください。'),
    h('div', {className:'sheet-actions'},
      h('button', {type:'button', className:'online-toast-button', disabled:pending || !online,
        style:pending || !online ? {opacity:0.55} : undefined, onClick:accept},
        '2分30秒だけ話してみる')));
}
