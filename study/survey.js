import { scale, formFor, titles, packSubmission } from './forms.js?v=60';
import {createInterview, receiptFor} from './interview.js?v=60';

// All three published UI bundles supply their own React instance and suite navigation.
export function createSurvey(React, db, tokenKey, nextURL, describeError) {
  const h = React.createElement;
  const Interview = createInterview(React, db);
  const numbers = ['①', '②', '③'];
  return function Survey(props) {
    if (props.reviewOnly) return h(Interview,{params:{p_room:props.room,p_epoch:props.epoch,p_key:null},reviewOnly:true,gender:props.gender});
    return h(ParticipantSurvey,props);
  };
  function ParticipantSurvey({ room, epoch, accessKey, gender }) {
    const ui = Number(room[2]);
    const participant = room.slice(-3).toUpperCase();
    const [stage, setStage] = React.useState('loading');
    const sent = stage === 'submitted';
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');
    const [feedback,setFeedback] = React.useState('');
    const [choices, setChoices] = React.useState({});
    const params = { p_room: room, p_key: accessKey, p_epoch: epoch };
    React.useEffect(() => {
      let active = true;
      async function check() {
        try {
          const {data,error} = await db.rpc(ui===3 ? 'exp_interview_status' : 'exp_suite_questionnaire_state', params);
          if (!active) return;
          if (error || (ui===3 ? !['survey','interview','completed'].includes(data) : typeof data!=='boolean'))
            throw new Error('status');
          setStage(ui===3 ? data : data ? 'submitted' : 'survey');
        } catch {
          if (active) setStage('failed');
        }
      }
      check();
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
    if (stage==='loading') return h('main',{className:'suite-survey',role:'status'},'送信状況を確認しています…');
    if (stage==='failed') return h('main',{className:'suite-survey',role:'alert'},
      '送信状況を確認できませんでした。',h('button',{onClick:()=>location.reload()},'再読み込み'));
    if (stage==='interview') return h(Interview,{params, onDone:()=>setStage('completed')});
    if (stage==='completed') return h('main',{className:'suite-survey',role:'status'},
      h('h1',null,'実験終了'), h('p',null,'これで3つの体験とインタビューは終了です。ご協力ありがとうございました。'));
    const {ratings,comments} = formFor(ui, gender);
    // An explicit "回答しない" is an empty string. A missing choice is undefined.
    const missing = ratings.flatMap((_, i) => choices[i] === undefined ? [i + 1] : []);
    async function submit(event) {
      event.preventDefault();
      if (busy || missing.length) return;
      setBusy(true);
      setError('');
      try {
        const answers = packSubmission(ui, ratings.map((_,i)=>choices[i]), feedback);
        const {error} = await db.rpc('exp_survey_submit_v6', {...params, ...answers, p_receipt:receiptFor(room,epoch)});
        if (error) throw error;
        setStage(ui===3 ? 'interview' : 'submitted');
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
      h('h1', null, 'UI' + numbers[ui - 1] + '：' + titles[ui-1] + 'について'),
      sent ? h(React.Fragment, null,
        h('p', null, '回答を送信しました。'),
        error ? h('button', {type:'button', onClick: advance, disabled: busy}, '次の体験への移動を再試行する')
          : h('p', {role:'status'}, 'UI' + numbers[ui] + 'の体験に移動しています…')
      ) : h('form', {onSubmit: submit},
        h('p', null, 'ご自身がマッチングアプリを使う場面を想像しながら、感じたままにお答えください。'),
        h('p', null, '各質問について、最も近いものを1つお選びください。判断が難しい場合や、答えたくない場合は「回答しない」を選べます。'),
        ratings.map(([, prompt], i) => h('fieldset', {key: i, disabled: busy},
          h('legend', null, 'Q' + (i + 1) + '　' + prompt),
          h('div', {className: 'suite-scale'},
            [...scale, '回答しない'].map((label, j) => {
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
        h('label',{className:'suite-comment'},
          'Q'+(ratings.length+1)+'　'+comments[0][1]+'（任意）',
          h('span',null,'感想やよかったところ、懸念点などをお聞かせください。'),
          h('textarea',{name:'comment',rows:4,maxLength:4000,disabled:busy,value:feedback,
            placeholder:'自由にご記入ください。（4,000文字以内）',onChange:e=>setFeedback(e.target.value)})
        ),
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
