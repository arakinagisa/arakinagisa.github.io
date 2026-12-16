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
    const [choices, setChoices] = React.useState({});
    const params = { p_room: room, p_key: accessKey, p_epoch: epoch };
    React.useEffect(() => {
      let active = true;
      db.rpc('exp_suite_questionnaire_state', params).then(({data}) => {
        if (active && data === true) setSent(true);
      });
      return () => { active = false; };
    }, [room, accessKey, epoch]);

    // A successful submission and a reload of an already-sent form follow
    // the same path. A failed launch can be retried without resubmitting.
    React.useEffect(() => {
      if (!sent || ui >= 3) return;
      const timer = window.setTimeout(advance, 300);
      return () => window.clearTimeout(timer);
    }, [sent, ui, participant, epoch]);

    if (ui === 2 && gender !== 'male' && gender !== 'female')
      return h('main', {className: 'suite-survey', role: 'alert'}, '質問票の区分を確認できません。研究者にお知らせください。');
    const {ratings, comments} = formFor(ui, gender);
    // An explicit "未回答" is an empty string. A missing choice is undefined.
    const missing = ratings.flatMap((_, i) => choices[i] === undefined ? [i + 1] : []);
    async function submit(event) {
      event.preventDefault();
      if (busy || missing.length) return;
      const data = new FormData(event.currentTarget);
      setBusy(true);
      setError('');
      try {
        const answers = packSubmission(ui,
          ratings.map((_, i) => choices[i]),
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
        if (!data || Number(data.ui) <= ui || ![2,3].includes(Number(data.ui)))
          throw new Error('Missing next UI');
        location.replace(nextURL(data, 'participant'));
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
        ui === 3 ? h('p', null, 'これで3つの体験は終了です。ご協力ありがとうございました。')
          : error ? h('button', {type:'button', onClick: advance, disabled: busy}, '次の体験への移動を再試行する')
          : h('p', {role:'status'}, 'UI' + numbers[ui] + 'の体験に移動しています…')
      ) : h('form', {onSubmit: submit},
        h('p', null, 'ご自身がマッチングアプリを使う場面を想像しながら、感じたままにお答えください。'),
        h('p', null, '各質問について、最も近いものを1つお選びください。判断が難しい場合や、答えたくない場合は「未回答」を選べます。'),
        ratings.map(([, prompt], i) => h('fieldset', {key: i, disabled: busy},
          h('legend', null, 'Q' + (i + 1) + '　' + prompt),
          h('div', {className: 'suite-scale'},
            [...scale, '未回答'].map((label, j) => {
              const value = j === scale.length ? '' : j + 1;
              return h('label', {key: j},
                h('input', {type: 'radio', name: 'q' + (i + 1), value, required: true,
                  checked: choices[i] === value,
                  onChange: () => setChoices(previous => ({...previous, [i]: value}))}),
                value && h('span', {className: 'suite-value'}, value),
                h('span', null, label));
            })
          )
        )),
        comments.map(([, prompt], i) => h('label', {key: i, className: 'suite-comment', style: {marginTop: 16}},
          'Q' + (ratings.length + i + 1) + '　' + prompt,
          h('textarea', {name: i === 0 ? 'comment' : 'overall', rows: 4, maxLength: commentLimit(ui),
            disabled: busy, placeholder: commentLimit(ui).toLocaleString('ja-JP') + '文字以内'})
        )),
        h('p', {role: 'status', style: {marginTop: 16, fontSize: 14}},
          missing.length ? '未選択の設問　' + missing.map(n => 'Q' + n).join('、') : '選択済み　' + ratings.length + ' / ' + ratings.length + '問'),
        h('button', {type: 'submit', disabled: busy || missing.length > 0}, busy ? '送信中…' : '回答を送信する'),
        missing.length > 0 && h('button', {type: 'button',
          style: {background: 'transparent', color: '#285c45', textDecoration: 'underline'},
          onClick: event => {
            const radio = event.currentTarget.form.elements.namedItem('q' + missing[0])[0];
            radio.closest('fieldset').scrollIntoView({block: 'center'});
            radio.focus({preventScroll: true});
          }
        }, 'Q' + missing[0] + 'に戻る')
      ),
      error && h('p', {className: 'suite-error', role: 'alert'}, error)
    );
  };
}
