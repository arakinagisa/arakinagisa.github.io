import { scale, formFor, commentLimit, packSubmission } from './forms.js?v=41';

// All three published UI bundles supply their own React instance and suite navigation.
export function createSurvey(React, db, tokenKey, nextURL, describeError) {
  const h = React.createElement;
  const numbers = ['①', '②', '③'];
  return function Survey({ room, epoch, accessKey, gender }) {
    const ui = Number(room[2]);
    const participant = room.slice(-3).toUpperCase();
    const [sent, setSent] = React.useState(false);
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');
    const params = { p_room: room, p_key: accessKey, p_epoch: epoch };
    React.useEffect(() => {
      let active = true;
      db.rpc('exp_suite_questionnaire_state', params).then(({data}) => {
        if (active && data === true) setSent(true);
      });
      return () => { active = false; };
    }, [room, accessKey, epoch]);

    if (ui === 2 && gender !== 'male' && gender !== 'female')
      return h('main', {className: 'suite-survey', role: 'alert'}, '質問票の区分を確認できません。研究者にお知らせください。');
    const {ratings, comments} = formFor(ui, gender);
    async function submit(event) {
      event.preventDefault();
      if (busy) return;
      const data = new FormData(event.currentTarget);
      setBusy(true);
      setError('');
      try {
        const answers = packSubmission(ui,
          ratings.map((_, i) => data.get('q' + (i + 1))),
          comments.map((_, i) => data.get(i === 0 ? 'comment' : 'overall'))
        );
        const {error} = await db.rpc('exp_suite_questionnaire_submit', {...params, ...answers});
        if (error) throw error;
        setSent(true);
        window.scrollTo(0, 0);
      } catch {
        setError('回答を送信できませんでした。通信状況を確認して、もう一度お試しください。');
      } finally {
        setBusy(false);
      }
    }
    async function advance() {
      setBusy(true);
      setError('');
      try {
        const token = sessionStorage.getItem(tokenKey);
        if (!token) return setError('共通リンクを開き直し、同じ参加者IDを入力して続けてください。');
        const {data, error} = await db.rpc('exp_suite_start', {p_token: token, p_id: participant});
        if (error) return setError(describeError(error, participant));
        if (!data) throw new Error('Missing next UI');
        location.assign(nextURL(data, 'participant'));
      } catch {
        setError('次の体験を開けませんでした。研究者にお知らせください。');
      } finally {
        setBusy(false);
      }
    }

    return h('main', {className: 'suite-survey'},
      h('h1', null, 'UI' + numbers[ui - 1] + 'の質問票'),
      sent ? h(React.Fragment, null,
        h('p', null, '回答を送信しました。'),
        ui < 3 ? h(React.Fragment, null,
          h('p', null, '次はUI' + numbers[ui] + 'の体験です。'),
          h('p', null, '研究者からシチュエーションの説明を受けたら、「次の体験を開始する」をクリックしてください。'),
          h('button', {onClick: advance, disabled: busy}, '次の体験を開始する')
        ) : h('p', null, 'これで3つの体験は終了です。ご協力ありがとうございました。')
      ) : h('form', {onSubmit: submit},
        h('p', null, 'ご自身がマッチングアプリを利用する立場を想定してお答えください。'),
        h('p', null, '判断できない場合・回答したくない場合は未回答でも構いません。'),
        ratings.map(([, prompt], i) => h('fieldset', {key: i, disabled: busy},
          h('legend', null, 'Q' + (i + 1) + '　' + prompt),
          h('div', {className: 'suite-scale'},
            [...scale, '未回答'].map((label, j) => {
              const value = j === scale.length ? '' : j + 1;
              return h('label', {key: j},
                h('input', {type: 'radio', name: 'q' + (i + 1), value}),
                ' ', value ? value + ' ' + label : label);
            })
          )
        )),
        comments.map(([, prompt], i) => h('label', {key: i, className: 'suite-comment', style: {marginTop: 16}},
          'Q' + (ratings.length + i + 1) + '　' + prompt,
          h('textarea', {name: i === 0 ? 'comment' : 'overall', rows: 4, maxLength: commentLimit(ui),
            disabled: busy, placeholder: commentLimit(ui).toLocaleString('ja-JP') + '文字以内'})
        )),
        h('button', {type: 'submit', disabled: busy}, busy ? '送信中…' : '回答を送信する')
      ),
      error && h('p', {className: 'suite-error', role: 'alert'}, error)
    );
  };
}
