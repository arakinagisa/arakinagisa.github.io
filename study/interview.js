import {titles,feedbackPrompts,overallPrompt,surveyVersion,overallFirstVersion,previousVersion} from './forms.js?v=61';

// Only opaque random receipts live in the tab, never the participant's text.
function receiptName(room) { return 'study-review:'+room; }
export function receiptFor(room,epoch) {
  const name=receiptName(room);
  const saved=sessionStorage.getItem(name);
  if (saved?.startsWith(epoch+':')) return saved.split(':')[1];
  const code=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
  sessionStorage.setItem(name,epoch+':'+code);
  return code;
}
function keysFor(room) {
  return [1,2,3].map(i=>receiptName('ui'+i+room.slice(3)));
}

export const methods = {oral:'口頭', text:'テキスト', both:'口頭＋テキスト', skip:'回答しない'};
export function interviewMethod(oral,skip,texts) {
  const written = texts.some(text=>text.trim().length>0);
  if (skip) return oral || written ? null : 'skip';
  return oral ? written ? 'both' : 'oral' : written ? 'text' : null;
}

export function createInterview(React,db) {
  const h = React.createElement;
  return function Interview({params,onDone,reviewOnly=false,gender}) {
    const [review,setReview]=React.useState(null);
    const [retry,setRetry]=React.useState(0);
    const {p_room,p_epoch,p_key}=params;
    React.useEffect(()=>{
      let active=true;
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),15000);
      async function load() {
        try {
          const p_receipts=reviewOnly ? [] : keysFor(p_room).map(key=>sessionStorage.getItem(key)?.split(':')[1] ?? null);
          const {data,error}=await db.rpc('exp_interview_review',{p_room,p_epoch,p_key,p_receipts}).abortSignal(controller.signal);
          if (error || !data || !(data.version===previousVersion ||
            ([surveyVersion,overallFirstVersion].includes(data.version) && Array.isArray(data.feedback) && data.feedback.length===3 &&
              data.feedback.every(t=>t===null || typeof t==='string')))) throw new Error('Review unavailable');
          if (active) setReview(data);
        } catch {
          if (active) setReview({failed:true});
        } finally { clearTimeout(timer); }
      }
      load();
      return ()=>{active=false;clearTimeout(timer);controller.abort();};
    },[p_room,p_epoch,p_key,reviewOnly,retry]);
    const [texts,setTexts] = React.useState(['','','','']);
    const sending = React.useRef(false);
    const [busy,setBusy] = React.useState(false);
    const [error,setError] = React.useState(false);
    const answers = texts.map(text=>text.trim() ? text : '');

    async function send(e) {
      e.preventDefault();
      if (sending.current) return;
      sending.current=true;
      setBusy(true);
      setError(false);
      try {
        const {error} = await db.rpc('exp_interview_submit_v61',{
          ...params,p_texts:answers
        });
        if (error) throw error;
        try { for (const key of keysFor(p_room)) sessionStorage.removeItem(key); } catch {}
        onDone();
        window.scrollTo(0,0);
      } catch {
        sending.current=false;
        setBusy(false);
        setError(true);
      }
    }
    if (!review) return h('main',{className:'suite-survey',role:'status'},'質問票の回答を確認しています…');
    if (review.failed) return h('main',{className:'suite-survey',role:'alert'},
      '質問票の回答を読み込めませんでした。通信状況を確認して、もう一度お試しください。',
      h('button',{onClick:()=>{setReview(null);setRetry(n=>n+1);}},'再読み込み'));
    const sections=[0,1,2,3].map(ui=>{
      const overall=ui===3;
      const showOriginal=!overall && review.version!==previousVersion;
      const original=review.feedback?.[ui];
      return h('section',{key:ui},
        h('h2',null,'Q'+(ui+1)+'．'+(overall?'3つの機能全体':titles[ui])+'について'),
        h('p',null,overall?overallPrompt:feedbackPrompts[ui]),
        showOriginal && h('div',{className:'previous-answer'},
          h('strong',null,'先ほどの質問票でのご回答'),
          h('p',null,original===null
            ? (reviewOnly?'この実施回に対応する新版の回答はありません。':'このタブでは回答を表示できません。回答したタブでご確認ください。')
            : original || '記入はありません。')),
        !reviewOnly && h('details',null,
          h('summary',null,h('span',null,showOriginal?'文字で補足する':'文字で回答する'),h('span',null,'記入欄を閉じる')),
          h('textarea',{'aria-label':'Q'+(ui+1)+(showOriginal?'の補足':'の文字回答'),value:texts[ui],rows:4,
            placeholder:showOriginal?'補足したいことがあれば、ご記入ください。':'自由にご記入ください。',
            maxLength:4000,disabled:busy,onChange:e=>setTexts(texts.map((text,j)=>ui===j?e.target.value:text))})
        )
      );
    });
    if (reviewOnly) return h('main',{className:'suite-survey interview'},
      h('h1',null,'インタビュー中'),
      h('p',null,'参加者ID　'+p_room.slice(-3).toUpperCase()+'　'+(gender==='male'?'男性':'女性')),
      h('p',null,'参加者が送信すると、自動で回答状況・CSV出力画面に移動します。'),sections);
    return h('main',{className:'suite-survey interview'},
      h('h1',null,'3つの機能を体験してみて'),
      h('form',{onSubmit:send},
        h('p',null,'ここまでご回答いただき、ありがとうございます。'),
        sections,
        h('button',{type:'submit',disabled:busy},busy?'送信中…':'回答を送信して終了する'),
        error && h('p',{role:'alert',className:'suite-error'},'送信できませんでした。通信状況を確認して、もう一度お試しください。')
      )
    );
  };
}
