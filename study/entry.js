import {pre} from './forms.js';
const sections = ['研究の概要','研究協力の任意性と撤回の自由','個人情報の保護','研究成果の発表','研究参加者にもたらされる利益及び不利益','研究終了後の資料等の取扱方針','費用負担','その他・連絡先'];
export function entryComponent(React, db) {
  const h = React.createElement;
  return function Entry({token,id,epoch,onSaved,onBack}) {
    const [page,show] = React.useState(0);
    const [error,report] = React.useState('');
    const [busy,wait] = React.useState(false);
    const pad = React.useRef(null), last = React.useRef(null), signed = React.useRef(false);
    const params = {p_token:token,p_id:id,p_epoch:epoch};
    function move(page) { report(''); show(page); window.scrollTo(0,0); }
    function draw(e) {
      const canvas = e.currentTarget, rect = canvas.getBoundingClientRect();
      const point = [(e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height];
      if (e.type === 'pointerdown') {
        canvas.setPointerCapture(e.pointerId); last.current = point; return;
      }
      if (!last.current || !canvas.hasPointerCapture(e.pointerId)) return;
      const pen = canvas.getContext('2d');
      pen.lineWidth=3; pen.lineCap='round'; pen.beginPath(); pen.moveTo(...last.current); pen.lineTo(...point); pen.stroke();
      last.current=point; signed.current=true;
    }
    async function submit(e) {
      e.preventDefault(); if (busy) return;
      const data = new FormData(e.currentTarget);
      if (page === 1 && !signed.current) { report('署名欄に氏名をお書きください。'); return; }
      wait(true); report('');
      try {
        if (page === 1) {
          const {error} = await db.rpc('study_sign',{...params,p_signature:pad.current.toDataURL(),p_future:data.get('future')==='yes'});
          if (error) throw error;
          move(2);
        } else {
          const answers = Object.fromEntries(pre.map((_,i)=>{const key='Q'+(i+1), v=data.get(key); return [key,v ? (i===1?Number(v):v) : null];}));
          const {error} = await db.rpc('exp_suite_presurvey_submit',{...params,p_answers:answers});
          if (error) throw error;
          onSaved();
        }
      } catch {report('保存できませんでした。研究者にお知らせいただくか、通信を確認して再送してください。');}
      finally {wait(false);}
    }
    const link=h('a',{href:'/study/explanation.pdf',target:'_blank',rel:'noopener'},'研究説明書を別の画面で開く');
    const explanation = h('section',{hidden:page!==0},
      h('h2',null,'研究についての説明'),
      h('p',null,'では、同意書の内容をご確認いただき、同意いただける場合は署名をお願いします。'),
      link,h('iframe',{title:'研究説明書（全3ページ）',src:'/study/explanation.pdf',style:{width:'100%',height:'60vh',margin:'1rem 0'}}),
      h('div',{className:'actions'},h('button',{onClick:onBack},'戻る'),h('button',{className:'primary',onClick:()=>move(1)},'次へ')));
    const choice=(name,value,label,required=false)=>h('label',{key:value},h('input',{type:'radio',name,value,required}),label);
    const form = stage => h('form',{key:stage,hidden:page!==stage,onSubmit:submit,className:'pre-survey'},stage===1 ? [
      h('h2',{key:'title'},'研究参加同意書'),h('p',{key:'topic'},'マッチングアプリにおける初デート前の女性の安心感に着目したUIの提案と評価'),
      h('p',{key:'instruction'},'私は研究説明書の内容について説明を受け、理解したうえで、自らの意思で本研究への参加に同意します。理解した項目にチェックし、資料の将来利用について選んでください。同意いただける場合は氏名を手書きし、「次へ」を押してください。'),
      ...sections.map(s=>h('label',{key:s},h('input',{type:'checkbox',required:true}),s)),
      h('fieldset',{key:'future'},h('legend',null,'将来の研究での資料の利用に同意しますか？'),choice('future','yes','はい',true),choice('future','no','いいえ',true)),
      h('p',{key:'date'},new Date().toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'})),
      h('p',{key:'guide'},'署名後、次に進んで事前アンケートにご回答ください。回答が終わりましたら、次にすすんでください。'),h('p',{key:'name'},'氏名（自署）　指・ペン・マウスでお書きください。'),
      h('canvas',{key:'pad',ref:pad,width:800,height:190,'aria-label':'氏名の手書き署名欄',style:{width:'100%',height:135,border:'1px solid #888',touchAction:'none'},onPointerDown:draw,onPointerMove:draw,onLostPointerCapture:()=>last.current=null}),
      h('button',{key:'clear',type:'button',onClick:()=>{pad.current.getContext('2d').clearRect(0,0,800,190);signed.current=false;}},'書き直す')
    ] : [h('h2',{key:'title'},'事前アンケート'),h('p',{key:'optional'},'回答できる項目を選び、最後に「次へ」を押してください。回答したくない質問は空欄のまま進めます。'),
      ...pre.map(([q,options],i)=>{const key='Q'+(i+1);return h('fieldset',{key},h('legend',null,key+'. '+q),options ? h('select',{name:key,'aria-label':q,defaultValue:''},['',...options].map(v=>h('option',{key:v,value:v},v||'未回答'))) : h('input',{name:key,'aria-label':q,type:'number',min:1,step:1}));})],
      error && h('p',{role:'alert'},error),h('div',{className:'actions'},h('button',{type:'button',disabled:busy,onClick:()=>move(stage-1)},'戻る'),h('button',{className:'primary',disabled:busy},'次へ')));
    return h(React.Fragment,null,explanation,form(1),form(2));
  };
}
