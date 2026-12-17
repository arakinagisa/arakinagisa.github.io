import {participants, uis, loadResponses, summary, csvNames} from './responses.js?v=62';
import {exportFile} from './csv.js?v=62';
import {managementPanel} from './data-management.js?v=62';

function download({filename,blob}) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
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
    async function refresh(save=null) {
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
          return;
        }
        if (save) {
          if (!status.some(cell=>cell.count>0)) {
            setMessage('出力できる回答がありません。');
            return;
          }
          const file = exportFile(rooms,save.filename);
          download(file);
          setMessage('「'+file.filename+'」を出力しました。');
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
    const interviews = cells.filter(c=>c.interviews>0).length;
    function csvOptions() {
      const disabled = !!busy || failed || !submitted;
      return h('section',{className:'csv-panel','aria-label':'回答のCSV出力'},
        h('h2',null,'回答のCSV出力'),
        h('p',{className:'scope'},'全参加者の回答を出力します。同じ参加者の回答が複数ある場合は、実施回ごとに別の行になります。'),
        h('button',{type:'button',className:'primary',disabled,
          onClick:()=>refresh({})},'全回答をCSVで一括ダウンロード（ZIP）'),
        h('div',{className:'csv-options'},csvNames.map(filename=>
          h('button',{type:'button',key:filename,disabled,onClick:()=>refresh({filename})},filename))),
        !failed && !busy && !submitted && h('p',{className:'scope'},'質問票が送信されると、CSVを出力できます。'));
    }
    function cell(id,ui) {
      const n = ui===4 ? cells.find(c=>c.id===id && c.ui===3)?.interviews :
        cells.find(c=>c.id===id && c.ui===ui)?.count;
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
        h('strong',null,updated?'質問票　'+submitted+' / 30':'確認中…'),
        updated && h('strong',null,'インタビュー　'+interviews+' / 10'),
        h('span',null,updated && updated+' 更新（日本時間）')),
      h('table',{'aria-label':'参加者別の質問票の送信状況'},
        h('thead',null,h('tr',null,...['参加者ID','UI①','UI②','UI③','インタビュー'].map(label=>h('th',{key:label,scope:'col'},label)))),
        h('tbody',null,participants.map(id=>h('tr',{key:id,className:participant===id?'current':''},
          h('th',{scope:'row'},id),[...uis,4].map(ui=>cell(id,ui)))))),
      h('p',{className:'legend'},'✓ 送信済み　－ 未送信　全問空欄でも送信済みになります。'),
      h('p',{className:'scope'},'インタビュー欄は最終送信の有無を示します。口頭回答の内容や録音は保存しません。'),
      csvOptions(),
      busy==='save' && h('p',{role:'status'},'最新の回答を確認中…'),
      message && h('p',{role:'status',className:failed?'error':''},message),
      !participant && h(Management,{busy,setBusy,refresh})
    );
  };
}
