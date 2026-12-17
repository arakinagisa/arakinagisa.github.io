import {titles} from './forms.js?v=50';

const prompts = [
  'メッセージの入力途中の文字がお互いに見える機能について、どのように感じましたか？',
  'お互いの会う意思に応じて、デートのお誘いが制限・解除される機能について、どのように感じましたか？',
  '初デートの時間をあらかじめ1時間または2時間に設定し、終了時刻に双方へ通知が届く機能について、どのように感じましたか？',
  '今回体験した3つの機能を通して感じたことや、改善してほしい点、追加してほしい機能などがありましたら、お聞かせください。'
];

export const methods = {oral:'口頭', text:'テキスト', both:'口頭＋テキスト', skip:'回答しない'};
export function interviewMethod(oral,skip,texts) {
  const written = texts.some(text=>text.trim().length>0);
  if (skip) return oral || written ? null : 'skip';
  return oral ? written ? 'both' : 'oral' : written ? 'text' : null;
}

export function createInterview(React,db) {
  const h = React.createElement;
  return function Interview({params,onDone}) {
    const [texts,setTexts] = React.useState(['','','','']);
    const [oral,setOral] = React.useState(false);
    const [skip,setSkip] = React.useState(false);
    const [busy,setBusy] = React.useState(false);
    const [error,setError] = React.useState(false);
    const answers = texts.map(text=>text.trim() ? text : '');
    const method = interviewMethod(oral,skip,answers);

    async function send(e) {
      e.preventDefault();
      if (!method || busy) return;
      setBusy(true);
      setError(false);
      try {
        const {error} = await db.rpc('exp_interview_submit',{
          ...params,p_oral:oral,p_skip:skip,p_texts:answers
        });
        if (error) throw error;
        onDone();
        window.scrollTo(0,0);
      } catch {
        setBusy(false);
        setError(true);
      }
    }
    return h('main',{className:'suite-survey interview'},
      h('h1',null,'3つの機能を体験してみて'),
      h('form',{onSubmit:send},
        h('p',null,'ここまでご回答いただき、ありがとうございます。最後に、今回体験した3つの機能について、ご感想をお聞かせください。'),
        h('p',null,'研究者の案内に沿って、口頭でお答えください。口頭での回答が難しい場合や補足したい場合は、各質問の記入欄をご利用いただけます。答えたくない質問にはお答えいただかなくても構いません。'),
        prompts.map((prompt,i)=>h('section',{key:i},
          h('h2',null,'Q'+(i+1)+'．'+(titles[i]||'3つの機能全体')+'について'),
          h('p',null,prompt),
          i<3 && h('p',null,'良かった点や気になった点、そのように感じた理由などをお聞かせください。'),
          h('details',null,
            h('summary',null,h('span',null,'文字で回答する'),h('span',null,'記入欄を閉じる')),
            h('textarea',{'aria-label':'Q'+(i+1)+'の文字回答（任意）',value:texts[i],rows:4,
              placeholder:'自由にご記入ください。（任意・4,000文字以内）',maxLength:4000,
              disabled:busy || skip,onChange:e=>setTexts(texts.map((text,j)=>i===j?e.target.value:text))})
          )
        )),
        h('section',null,
          h('h2',null,'回答の完了'),
          h('p',null,'口頭で回答された方は、以下にチェックを入れてください。文字のみで回答された方はそのまま送信できます。'),
          h('label',null,h('input',{type:'checkbox',checked:oral,disabled:busy || skip,
            onChange:e=>setOral(e.target.checked)}),'口頭で回答した'),
          h('label',null,h('input',{type:'checkbox',checked:skip,disabled:busy || oral || answers.some(Boolean),
            onChange:e=>setSkip(e.target.checked)}),'回答しない'),
          h('p',{role:'status'},method ? '回答方法　'+methods[method] : '文字を入力するか、いずれかにチェックを入れてください。'),
          h('button',{type:'submit',disabled:busy || !method},busy?'送信中…':'回答を送信して終了する'),
          error && h('p',{role:'alert',className:'suite-error'},'送信できませんでした。通信状況を確認して、もう一度お試しください。')
        )
      )
    );
  };
}
