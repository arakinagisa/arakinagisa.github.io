import {formFor,unpackRow,surveyVersion} from './forms.js?v=41';

const encoder = new TextEncoder();
const spreadsheet = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const relationships = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const escapeXML = value => String(value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

function sheetXML({columns,rows}) {
  const table = [columns,...rows.map(row=>columns.map(key=>row[key]))];
  return '<worksheet xmlns="'+spreadsheet+'"><sheetData>'+table.map((values,index)=>
    '<row r="'+(index+1)+'">'+values.map((v,i)=>{
      let name='', n=i+1;
      while(n){n--;name=String.fromCharCode(65+n%26)+name;n=Math.floor(n/26);}
      const ref=name+(index+1);
      if(v==null) return '';
      if(typeof v==='number' && Number.isFinite(v)) return '<c r="'+ref+'"><v>'+v+'</v></c>';
      return '<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+escapeXML(v)+'</t></is></c>';
    }).join('')+'</row>').join('')+'</sheetData></worksheet>';
}

// ZIP stored entries keep the workbook self-contained on the static site.
function zip(files) {
  const entries=[],directory=[];
  let offset=0;
  function header(size, fields) {
    const bytes=new Uint8Array(size), view=new DataView(bytes.buffer);
    for(const [pos,value,width] of fields) view[width===4?'setUint32':'setUint16'](pos,value,true);
    return bytes;
  }
  for(const [path,xml] of files) {
    const name=encoder.encode(path), data=encoder.encode(xml);
    let crc=-1;
    for(const byte of data){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
    crc=(~crc)>>>0;
    const local=header(30,[[0,0x04034b50,4],[4,20],[12,33],[14,crc,4],[18,data.length,4],[22,data.length,4],[26,name.length]]);
    entries.push(local,name,data);
    directory.push(header(46,[[0,0x02014b50,4],[4,20],[6,20],[14,33],[16,crc,4],[20,data.length,4],[24,data.length,4],[28,name.length],[42,offset,4]]),name);
    offset+=30+name.length+data.length;
  }
  const size=directory.reduce((n,b)=>n+b.length,0);
  return new Blob([...entries,...directory,header(22,[[0,0x06054b50,4],[8,files.length],[10,files.length],[12,size,4],[16,offset,4]])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
export function workbook(sheets) {
  const relRoot='<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
  const rel=(id,type,target)=>'<Relationship Id="rId'+id+'" Type="'+relationships+'/'+type+'" Target="'+target+'"/>';
  const files=[
    ['[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'],
    ['_rels/.rels',relRoot+rel(1,'officeDocument','xl/workbook.xml')+'</Relationships>'],
    ['xl/workbook.xml','<workbook xmlns="'+spreadsheet+'" xmlns:r="'+relationships+'"><sheets>'+sheets.map((s,i)=>'<sheet name="'+escapeXML(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels',relRoot+sheets.map((_,i)=>rel(i+1,'worksheet','worksheets/sheet'+(i+1)+'.xml')).join('')+'</Relationships>'],
    ...sheets.map((s,i)=>['xl/worksheets/sheet'+(i+1)+'.xml',sheetXML(s)])
  ];
  return zip(files);
}
export function exportPanel(React,db,chat,chatColumns,ratingColumns) {
  const h=React.createElement;
  return function Export({participant}) {
    const [busy,wait]=React.useState(false),[message,report]=React.useState('');
    async function save(){
      wait(true);report('');
      try {
        async function rpc(name,args){const {data,error}=await db.rpc(name,args);if(error)throw error;return data;}
        const pre=await rpc('exp_suite_presurvey_export',{p_id:participant});
        const count=pre && pre.version!=='v2'?11:7;
        const sheets=[{name:'事前アンケート',columns:['participant_id','version',...Array.from({length:count},(_,i)=>'Q'+(i+1)),'submitted_at'],rows:pre?[pre]:[]}];
        for(const ui of [1,2,3]){
          const room='ui'+ui+'-'+participant.toLowerCase(), prefix='UI'+['①','②','③'][ui-1];
          const logs=await chat(ui,participant,room);
          const columns=ui===1?chatColumns.slice(1):ui===2?[...chatColumns,'phase','invitation_unlocked','is_invitation','input_source']:chatColumns;
          sheets.push({name:prefix+' チャットログ',columns,rows:logs});
          const answers=(await rpc('exp_suite_questionnaire_export',{p_room:room})).map(row=>unpackRow(row,ui));
          // UI2 has the same number of items for both roles.
          const {ratings,comments}=formFor(ui,'female');
          sheets.push({name:prefix+' 質問票',columns:['version',...ratingColumns.filter(k=>!/^Q\d+$/.test(k)||Number(k.slice(1))<=ratings.length+comments.length||answers.some(row=>k in row))],rows:answers});
        }
        const {data:events,error:exportError}=await db.rpc('quick_date_export',{p_room:'ui3-'+participant.toLowerCase()});
        // An installation without Quick yet can still export historical rows.
        if(exportError && exportError.code!=='PGRST202') throw exportError;
        if(exportError && sheets.at(-1).rows.some(row=>['v3','v4',surveyVersion].includes(row.version))) throw exportError;
        if(events)
        sheets.push({name:'UI③ Quick初デート',columns:['participant_id','epoch','version','action','side','occurred_at','phase','start','hours','end','participant','researcher','seen'],rows:events.map(e=>({...e,participant:Number(e.participant),researcher:Number(e.researcher),seen:Number(!!e.seen)}))});
        const url=URL.createObjectURL(workbook(sheets)),a=document.createElement('a');
        a.href=url;a.download=participant+'_実験記録.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
        report('Excelファイルを書き出しました。');
      }catch{report('書き出せませんでした。ログインと通信状況を確認して再試行してください。');}
      finally{wait(false);}
    }
    return h('section',null,h('h2',null,participant+' の書き出し'),h('button',{disabled:busy,onClick:save},busy?'書き出し中…':'実験記録をExcelで書き出す'),h('p',{role:'status'},message));
  };
}
