// UI①'s five-minute timer already ends the server-side chat. Opening the
// questionnaire is a separate researcher action on the room's live channel.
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

export function useChatSurvey(React, side, room, state, channel) {
  const h = React.createElement;
  const gate = React.useRef(null);
  const dialog = React.useRef(null);
  const [view, setView] = React.useState(null);
  const epoch = state?.ended_at != null ? state.epoch : null;
  const key = 'ui1-survey:' + side + ':' + room;
  const round = epoch == null ? null : epoch + ':' + state.ended_at;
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

  const ready = round != null && stage === 'waiting';
  const button = side === 'researcher' && h(React.Fragment, null,
    h('button', {
      type:'button', className:'header-end' + (ready ? ' is-ready' : ''),
      disabled:!ready, onClick:() => dialog.current?.showModal(),
      title:round == null ? '5分間のチャットが終わると終了できます' : undefined
    }, stage === 'confirmed' ? '終了済み' : stage === 'sending' ? '送信中…' : '終了'),
    ready && h('dialog', {ref:dialog, className:'invite-card confirm-card', 'aria-labelledby':'finish-title'},
      h('h2', {id:'finish-title'}, '体験を終了しますか？'),
      h('p', null, '終了すると、参加者の画面に質問票が表示されます。'),
      h('div', {className:'confirm-actions'},
        h('button', {className:'confirm-secondary', onClick:() => dialog.current.close()}, 'キャンセル'),
        h('button', {className:'confirm-primary', onClick:() => {
          dialog.current.close();
          gate.current?.finish();
        }}, '終了する')
      )
    )
  );
  const note = side === 'participant' ? '質問票が表示されるまで、このままお待ちください。'
    : stage === 'confirmed' ? '参加者の画面に質問票が表示されました。'
    : stage === 'sending' ? '参加者の画面に接続しています。両方の画面を開いたままお待ちください。'
    : ready ? '右上の「終了」を押すと、参加者の画面に質問票が表示されます。'
    : 'チャットの終了を確認しています…';
  return {gate, button, note, opened:side === 'participant' && stage === 'opened'};
}
