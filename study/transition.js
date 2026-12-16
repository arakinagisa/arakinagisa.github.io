// The chat must be ended on the server before the researcher can release
// the questionnaire, whether the five-minute timer elapsed or testing ended early.
export function chatGate(side, epoch, released, send, update) {
  const researcher = side === 'researcher';
  let confirmed = false;
  const publish = action => send({epoch, action});
  function retry() {
    if (researcher && released && !confirmed) publish('open');
    if (!researcher && !released) publish('waiting');
  }
  function finish() {
    if (!researcher || released) return;
    released = true;
    update('sending');
    retry();
  }
  function receive(message) {
    if (message?.epoch !== epoch) return;
    if (researcher) {
      if (!released) return;
      if (message.action === 'waiting') publish('open');
      if (message.action === 'opened' && !confirmed) {
        confirmed = true;
        update('confirmed');
      }
    } else if (message.action === 'open') {
      if (!released) {
        released = true;
        update('opened');
      }
      // Acknowledge duplicates too, in case the first reply was lost.
      publish('opened');
    }
  }
  return {retry, finish, receive};
}

function roundOf(state) {
  return state?.ended_at == null ? null : state.epoch + ':' + state.ended_at;
}

export async function finishEarly(side, state, endChat) {
  if (side !== 'researcher' || state?.phase !== 'live' || state.ended_at != null)
    return null;
  const ended = await endChat();
  if (ended?.epoch !== state.epoch || ended.ended_at == null)
    throw new Error('The active chat did not finish');
  return roundOf(ended);
}

export function useChatSurvey(React, side, room, state, channel, endChat) {
  const h = React.createElement;
  const gate = React.useRef(null);
  const dialog = React.useRef(null);
  const [view, setView] = React.useState(null);
  const epoch = state?.ended_at != null ? state.epoch : null;
  const key = 'ui1-survey:' + side + ':' + room;
  const round = roundOf(state);
  const [earlyRound, setEarlyRound] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const live = side === 'researcher' && !!endChat && round == null;
  const stage = view?.round === round ? view.stage : 'waiting';
  React.useEffect(() => {
    if (round == null) return;
    // Keep a single release marker per room in this tab, never any answers.
    let released = false;
    try { released = sessionStorage.getItem(key) === round; } catch {}
    function update(stage) {
      if (stage === 'sending' || stage === 'opened') {
        try { sessionStorage.setItem(key, round); } catch {}
      }
      setView({round, stage});
    }
    function send(payload) {
      const current = channel.current;
      if (current?.state === 'joined')
        void current.send({type:'broadcast', event:'survey', payload});
    }
    const session = chatGate(side, epoch, released, send, update);
    gate.current = session;
    if (released) update(side === 'researcher' ? 'sending' : 'opened');
    session.retry();
    // Polling or the two browsers reconnecting may happen in either order.
    const id = setInterval(session.retry, 2000);
    return () => { clearInterval(id); gate.current = null; };
  }, [key, round, epoch, side, channel]);

  // A single confirmation during testing covers both steps. Wait for the
  // matching server snapshot, even when the broadcast precedes the RPC reply.
  React.useEffect(() => {
    if (round && earlyRound === round) gate.current?.finish();
  }, [round, earlyRound]);

  const ready = round != null && stage === 'waiting';
  async function confirm() {
    if (busy || side !== 'researcher') return;
    if (!live) {
      dialog.current?.close();
      if (ready) gate.current?.finish();
      return;
    }
    setBusy(true);
    setFailed(false);
    try {
      setEarlyRound(await finishEarly(side, state, endChat));
      dialog.current?.close();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  const button = side === 'researcher' && h('button', {
    type:'button', className: live ? 'live-end' : 'header-end' + (ready ? ' is-ready' : ''),
    disabled: busy || (!live && !ready),
    onClick:() => { setFailed(false); dialog.current?.showModal(); },
    title:live ? 'テスト用に5分を待たずに終了します' : undefined
  }, stage === 'confirmed' ? '終了済み' : stage === 'sending' ? '送信中…' : '終了');
  const confirmation = side === 'researcher' && (live || ready) &&
    h('dialog', {key:state.epoch, ref:dialog, className:'invite-card confirm-card chat-end-dialog',
      'aria-labelledby':'finish-title', onCancel:event => { if (busy) event.preventDefault(); }},
      h('h2', {id:'finish-title'}, live ? '5分を待たずに終了しますか？' : '体験を終了しますか？'),
      h('p', null, live ? 'テスト用の操作です。チャットを終了し、参加者の画面に質問票を表示します。'
        : '終了すると、参加者の画面に質問票が表示されます。'),
      failed && h('p', {role:'alert'}, '終了を確認できませんでした。もう一度お試しください。'),
      h('div', {className:'confirm-actions'},
        h('button', {className:'confirm-secondary', disabled:busy, onClick:() => dialog.current.close()}, 'キャンセル'),
        h('button', {className:'confirm-primary', disabled:busy, onClick:confirm}, busy ? '終了中…' : '終了する')
      )
    );
  const note = side === 'participant' ? '質問票が表示されるまで、このままお待ちください。'
    : stage === 'confirmed' ? '参加者の画面に質問票が表示されました。'
    : stage === 'sending' ? '参加者の画面に接続しています。両方の画面を開いたままお待ちください。'
    : ready ? '右上の「終了」を押すと、参加者の画面に質問票が表示されます。'
    : 'チャットの終了を確認しています…';
  return {gate, button, confirmation, note, opened:side === 'participant' && stage === 'opened'};
}
