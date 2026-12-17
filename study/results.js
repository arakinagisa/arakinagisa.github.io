import {participants, uis, loadResponses, summary, csvNames, legacyNames} from './responses.js?v=61';
import {surveyVersion,overallFirstVersion,previousVersion,legacyVersion} from './forms.js?v=61';
import {groups, records, sameRecords, exportFile} from './csv.js?v=61';
import {managementPanel} from './data-management.js?v=61';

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
    const [version,chooseVersion] = React.useState(surveyVersion);
    return h(VersionResults, {key:version,participant,version,chooseVersion});
  };
  function VersionResults({participant,version,chooseVersion}) {
    const legacy = version===legacyVersion;
    const [cells,setCells] = React.useState([]);
    const [busy,setBusy] = React.useState('load');
    const [message,setMessage] = React.useState('');
    const [updated,setUpdated] = React.useState('');
    const [entries,setEntries] = React.useState([]);
    const [selection,setSelection] = React.useState(new Map());
    const request = React.useRef(null);
    async function refresh(save=null) {
      request.current?.abort();
      const controller = new AbortController();
      request.current = controller;
      setBusy(save?'save':'load');
      setMessage('');
      try {
        const rooms = await loadResponses(db,controller.signal,version);
        if (controller.signal.aborted) return;
        // Do not keep ratings or free text in the screen state.
        const status = summary(rooms);
        setCells(status);
        setUpdated(new Date().toLocaleTimeString('ja-JP',{timeZone:'Asia/Tokyo'}));
        if (status.some(cell=>cell.count===null)) {
          setMessage('一部の回答を確認できません。研究者のログインと通信状況を確認し、更新してください。');
          return;
        }
        const latest = records(rooms);
        setEntries(latest);
        setSelection(prev=>new Map(latest.filter(row=>prev.has(row.key)).map(row=>[row.key,prev.get(row.key)])));
        if (save) {
          if (!sameRecords(entries,latest)) {
            setMessage('回答一覧が変わったため出力を中止しました。区分を確認し、再度ダウンロードしてください。');
            return;
          }
          const file = exportFile(rooms, selection, save.group, save.filename);
          download(file);
          setMessage(groups[save.group]+'の「'+file.filename+'」を出力しました。');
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
    const older = cells.reduce((n,c)=>n+c.older,0);
    const pending = entries.length - selection.size;
    const kinds = Object.entries(groups);
    function assignAll(kind) {
      setSelection(new Map(entries.map(row=>[row.key,kind])));
      setMessage('');
    }
    function assign(key,kind) {
      const next = new Map(selection);
      if (kind) next.set(key,kind);
      else next.delete(key);
      setSelection(next);
      setMessage('');
    }
    function output(kind,label) {
      const count = entries.filter(row=>selection.get(row.key)===kind).length;
      if (!count) return null;
      const save = filename => refresh({group:kind,filename});
      return h('div',{key:kind,className:'csv-download'},
        h('button',{type:'button',className:'primary',disabled:!!busy || !!pending,
          onClick:()=>save()},label+' '+count+'件のCSVを一括ダウンロード（ZIP）'),
        h('details',null,h('summary',null,label+'のCSVを個別にダウンロード'),
          h('div',{className:'csv-options'},csvNames.map(name=>
            h('button',{type:'button',key:name,disabled:!!busy || !!pending,
              'aria-label':label+' '+name,onClick:()=>save(name)},name)))));
    }
    function csvOptions() {
      return h('section',{className:'csv-panel','aria-label':'回答のCSV出力'},
        h('h2',null,'回答のCSV出力'),
        !legacy && h('p',{className:'scope'},'インタビューは同じ参加者・実施回のUI③と同じ区分で出力します。'),
        h('p',{className:'scope'},'全件の区分を選び、混在する場合は回答ごとに変更してください。区分はこの画面を閉じると消えます。'),
        h('div',{className:'csv-options'},kinds.map(([kind,label])=>
          h('button',{type:'button',key:kind,disabled:!!busy,
            'aria-pressed':selection.size===entries.length && entries.every(row=>selection.get(row.key)===kind),
            onClick:()=>assignAll(kind)},'全件を'+label+'に指定'))),
        h('details',null,
          h('summary',null,'回答ごとに区分を確認・変更（'+entries.length+'件）'),
          h('div',{className:'csv-list'},entries.map(({key,id,ui,epoch,time})=>{
            const label = id+'　UI'+['①','②','③'][ui-1]+'　実施回 '+epoch;
            return h('label',{key},
              h('span',null,label,h('small',null,time+'（日本時間）')),
              h('select',{disabled:!!busy,value:selection.get(key)||'',onChange:e=>assign(key,e.target.value)},
                h('option',{value:''},'未指定'),
                kinds.map(([kind,label])=>h('option',{key:kind,value:kind},label))));
          }))),
        pending>0 && h('p',{className:'scope'},'未指定の回答が'+pending+'件あります。全件を指定すると出力できます。'),
        kinds.map(([kind,label])=>output(kind,label)),
        h('p',{className:'scope'},'ZIPには'+(legacy?4:5)+'種類のCSVが入ります。区分はZIP名で区別します。個別に保存する場合は、本実験とテストでフォルダを分けてください。'));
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
      h('label',{className:'version-select'},'質問票の版　',
        h('select',{value:version,disabled:!!busy,onChange:e=>chooseVersion(e.target.value)},
          h('option',{value:surveyVersion},surveyVersion+'（現行）'),
          h('option',{value:overallFirstVersion},overallFirstVersion+'（旧版）'),
          h('option',{value:previousVersion},previousVersion+'（旧版）'),
          h('option',{value:legacyVersion},legacyVersion+'（旧版）'))),
      h('div',{className:'results-summary'},
        h('strong',null,updated?'質問票　'+submitted+' / 30':'確認中…'),
        !legacy && updated && h('strong',null,'インタビュー　'+interviews+' / 10'),
        h('span',null,updated && updated+' 更新（日本時間）')),
      h('table',{'aria-label':'参加者別の質問票の送信状況'},
        h('thead',null,h('tr',null,...['参加者ID','UI①','UI②','UI③',...(legacy?[]:['インタビュー'])].map(label=>h('th',{key:label,scope:'col'},label)))),
        h('tbody',null,participants.map(id=>h('tr',{key:id,className:participant===id?'current':''},
          h('th',{scope:'row'},id),(legacy?uis:[...uis,4]).map(ui=>cell(id,ui)))))),
      h('p',{className:'legend'},'✓ 送信済み　－ 未送信　全問空欄でも送信済みになります。'),
      !legacy && h('p',{className:'scope'},'インタビュー欄は最終送信の有無を示します。口頭回答の内容や録音は保存しません。'),
      h('p',{className:'scope'},'対象は '+version+' の全実施回です。同じID・UIの複数回の回答は、CSVでは別の行に出力します。'),
      older>0 && h('p',{className:'scope'},'別の版の回答 '+older+' 件は対象外です。'),
      !failed && submitted>0 && csvOptions(),
      !failed && !busy && !submitted && h('p',{className:'scope'},'質問票が送信されると、CSVを出力できます。'),
      busy==='save' && h('p',{role:'status'},'最新の回答を確認中…'),
      message && h('p',{role:'status',className:failed?'error':''},message),
      !participant && h(Management,{busy,setBusy,refresh})
    );
  };
}
