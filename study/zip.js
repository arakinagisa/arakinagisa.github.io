const encoder = new TextEncoder();
// Store files without compression. Bit 11 marks UTF-8 filenames in both headers.
export function zip(files, type='application/zip') {
  const entries=[],directory=[];
  let offset=0;
  function header(size, fields) {
    const bytes=new Uint8Array(size), view=new DataView(bytes.buffer);
    for(const [pos,value,width] of fields) view[width===4?'setUint32':'setUint16'](pos,value,true);
    return bytes;
  }
  for(const [path,text] of files) {
    const name=encoder.encode(path), data=encoder.encode(text);
    let crc=-1;
    for(const byte of data){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
    crc=(~crc)>>>0;
    const local=header(30,[[0,0x04034b50,4],[4,20],[6,0x800],[12,33],[14,crc,4],[18,data.length,4],[22,data.length,4],[26,name.length]]);
    entries.push(local,name,data);
    directory.push(header(46,[[0,0x02014b50,4],[4,20],[6,20],[8,0x800],[14,33],[16,crc,4],[20,data.length,4],[24,data.length,4],[28,name.length],[42,offset,4]]),name);
    offset+=30+name.length+data.length;
  }
  const size=directory.reduce((n,b)=>n+b.length,0);
  return new Blob([...entries,...directory,header(22,[[0,0x06054b50,4],[8,files.length],[10,files.length],[12,size,4],[16,offset,4]])],{type});
}
