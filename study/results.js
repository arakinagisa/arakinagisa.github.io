import {participants, uis, loadResponses, summary, responseSheets} from './responses.js?v=1';
import {surveyVersion} from './forms.js?v=41';
import {workbook} from './workbook.js?v=all1';
import {managementPanel} from './data-management.js?v=1';

function download(rooms) {
  const url = URL.createObjectURL(workbook(responseSheets(rooms)));
  const link = document.createElement('a');
  link.href = url;
  link.download = '卒業研究_質問票_全員分.xlsx';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}

export function exportPanel(React,db) {
  const h = React.createElement;
  const Management = managementPanel(React,db);
  return function Results({participant}) {
    const [cells,setCells] = React.useState([]);
    const [busy,setBusy] = React.useState('load');
    const [message,setMessage] = React.useState('');
    const [updated,setUpdated] = React.useState('');
    const request = React.useRef(null);
    async function refresh(save=false) {
      request.current?.abort();
      const controller = new AbortController();
      request.current = controller;
      setBusy(save?'save':'load');
      setMessage('');
      try {
        const rooms = await loadResponses(db,controller.signal);
        if (controller.signal.aborted) return;
        // Do not keep ratings or free text in the screen state.
        const status = summary(rooms);
        setCells(status);
        setUpdated(new Date().toLocaleTimeString('ja-JP',{timeZone:'Asia/Tokyo'}));
        if (status.some(cell=>cell.count===null)) {
          setMessage('一部の回答を確認できません。研究者のログインと通信状況を確認し、更新してください。');
        } else if (save) {
          if (status.some(cell=>cell.count)) {
            download(rooms);
            setMessage('全員分のExcelを出力しました。');
          } else setMessage('まだ送信された質問票がありません。');
        }
      } catch {
        if (!controller.signal.aborted) setMessage('処理に失敗しました。もう一度更新してください。');
      } finally {
        if (!controller.signal.aborted) setBusy('');
      }
    }
    React.useEffect(()=>{
      const start = setTimeout(()=>refresh(),0);
      return ()=>{ clearTimeout(start); request.current?.abort(); };
    },[]);
    const failed = cells.some(c=>c.count===null);
    const submitted = cells.filter(c=>c.count>0).length;
    const older = cells.reduce((n,c)=>n+c.older,0);
    function cell(id,ui) {
      const n = cells.find(c=>c.id===id && c.ui===ui)?.count;
      const label = n===undefined?'確認中':n===null?'確認不可':n===0?'未送信':n===1?'送信済み':n+'回送信済み';
      return h('td',{key:ui},h('span',{
        className:n>0?'saved':n===null?'error':'pending',title:label,'aria-label':label
      }, n===undefined?'…':n===null?'確認不可':!n?'－':n===1?'✓':'✓ '+n+'回'));
    }
    return h('section',{className:'results','aria-busy':!!busy},
      h('div',{className:'results-head'},
        h('h2',null,'質問票の回答状況'),
        h('button',{type:'button',disabled:!!busy,onClick:()=>refresh()},busy==='load'?'確認中…':'更新')),
      h('div',{className:'results-summary'},
        h('strong',null,updated?'送信済み '+submitted+' / 30':'確認中…'),
        h('span',null,updated && updated+' 更新（日本時間）')),
      h('table',{'aria-label':'参加者別の質問票の送信状況'},
        h('thead',null,h('tr',null,...['参加者ID','UI①','UI②','UI③'].map(label=>h('th',{key:label,scope:'col'},label)))),
        h('tbody',null,participants.map(id=>h('tr',{key:id,className:participant===id?'current':''},
          h('th',{scope:'row'},id),uis.map(ui=>cell(id,ui)))))),
      h('p',{className:'legend'},'✓ 送信済み　－ 未送信　全問空欄でも送信済みになります。'),
      h('p',{className:'scope'},'対象は '+surveyVersion+' の全実施回です。同じID・UIの複数回の回答は、Excelでは別の行に出力します。'),
      older>0 && h('p',{className:'scope'},'設問が異なる旧版の回答 '+older+' 件は対象外です。'),
      h('button',{type:'button',className:'primary',disabled:!!busy || failed || !submitted,
        onClick:()=>refresh(true)},busy==='save'?'最新の回答を確認中…':'全員分の回答をExcelで出力'),
      message && h('p',{role:'status',className:failed?'error':''},message),
      !participant && h(Management,{busy,setBusy,refresh})
    );
  };
}
