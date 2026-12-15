const encoder = new TextEncoder();
const spreadsheet = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const relationships = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const escapeXML = value => String(value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/_x[0-9a-f]{4}_/gi, s=>'_x005F_'+s.slice(1)).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

// Native XLSX types keep scores numeric, dates sortable and comments literal.
const formats = [
  [0,0,'center'], [1,2,'center'], [0,0,'left'], [0,0,'center',164],
  [0,3,'center'], [0,3,'left'], [0,3,'center',164]
];
const styles = '<styleSheet xmlns="'+spreadsheet+'">'+
  '<numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy/mm/dd hh:mm:ss"/></numFmts>'+
  '<fonts count="2"><font><sz val="11"/><name val="Yu Gothic"/><color rgb="FF213A30"/></font>'+
  '<font><b/><sz val="11"/><name val="Yu Gothic"/><color rgb="FFFFFFFF"/></font></fonts>'+
  '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+
  ['285C45','EDF5F0'].map(rgb=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+rgb+'"/><bgColor indexed="64"/></patternFill></fill>').join('')+
  '</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'+
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
  '<cellXfs count="'+formats.length+'">'+formats.map(([font,fill,align,fmt=0])=>
    '<xf numFmtId="'+fmt+'" fontId="'+font+'" fillId="'+fill+'" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyNumberFormat="1">'+
    '<alignment horizontal="'+align+'" vertical="center" wrapText="1"/></xf>').join('')+
  '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

function sheetXML({columns,rows,widths,ratingCount}) {
  const last = String.fromCharCode(64+columns.length);
  const cols = widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('');
  const table = [columns,...rows].map((values,index)=>{
    const cells=values.map((value,i)=>{
      const ref=String.fromCharCode(65+i)+(index+1);
      const comment=i>=2+ratingCount && i<columns.length-3;
      const date=i===columns.length-3;
      let style=1;
      if (index) {
        style=date?3:comment?2:0;
        if (index%2===0) style=style===0?4:style+3;
      }
      const cell='<c r="'+ref+'" s="'+style+'"';
      if (value==null || value==='') return cell+'/>';
      if (typeof value==='number' && Number.isFinite(value)) return cell+'><v>'+value+'</v></c>';
      return cell+' t="inlineStr"><is><t xml:space="preserve">'+escapeXML(value)+'</t></is></c>';
    }).join('');
    return '<row r="'+(index+1)+'"'+(index?'':' ht="62" customHeight="1"')+'>'+cells+'</row>';
  }).join('');
  return '<worksheet xmlns="'+spreadsheet+'"><sheetViews><sheetView workbookViewId="0" showGridLines="0">'+
    '<pane xSplit="2" ySplit="1" topLeftCell="C2" activePane="bottomRight" state="frozen"/>'+
    '<selection pane="bottomRight" activeCell="C2" sqref="C2"/></sheetView></sheetViews>'+
    '<sheetFormatPr defaultRowHeight="26"/><cols>'+cols+'</cols><sheetData>'+table+'</sheetData>'+
    '<autoFilter ref="A1:'+last+(rows.length+1)+'"/></worksheet>';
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
    ['[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'],
    ['_rels/.rels',relRoot+rel(1,'officeDocument','xl/workbook.xml')+'</Relationships>'],
    ['xl/workbook.xml','<workbook xmlns="'+spreadsheet+'" xmlns:r="'+relationships+'"><sheets>'+sheets.map((s,i)=>'<sheet name="'+escapeXML(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels',relRoot+rel(sheets.length+1,'styles','styles.xml')+sheets.map((_,i)=>rel(i+1,'worksheet','worksheets/sheet'+(i+1)+'.xml')).join('')+'</Relationships>'],
    ['xl/styles.xml',styles],
    ...sheets.map((s,i)=>['xl/worksheets/sheet'+(i+1)+'.xml',sheetXML(s)])
  ];
  return zip(files);
}
