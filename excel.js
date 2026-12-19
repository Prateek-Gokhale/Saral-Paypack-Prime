// Small offline OOXML writer. References remain text, including leading zeroes.
function excel(data,keys,title){
 const enc=new TextEncoder(),xml=v=>esc(v).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'')
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
 const relationships=(type,target)=>`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/${type}" Target="${target}"/></Relationships>`
 const lines=[keys.map(label),...data.map(r=>keys.map(k=>r[k]))]
 const files={
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
 '_rels/.rels':relationships('officeDocument','xl/workbook.xml'),
 'xl/workbook.xml':`<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${rel}"><sheets><sheet name="PayPack" sheetId="1" r:id="rId1"/></sheets></workbook>`,
 'xl/_rels/workbook.xml.rels':relationships('worksheet','worksheets/sheet1.xml'),
 'xl/worksheets/sheet1.xml':`<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="${keys.length}" width="23" customWidth="1"/></cols><sheetData>${lines.map((line,i)=>'<row r="'+(i+1)+'">'+line.map(v=>typeof v==='number'?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t>'+xml(v)+'</t></is></c>').join('')+'</row>').join('')}</sheetData></worksheet>`
 }
 const u16=n=>[n&255,n>>>8&255],u32=n=>[...u16(n),...u16(n>>>16)]
 let parts=[],central=[],pos=0
 for(const [path,content] of Object.entries(files)){
 const name=enc.encode(path),bytes=enc.encode(content)
 let crc=-1
 for(let b of bytes){crc^=b;for(let j=0;j<8;j++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1}
 let meta=[20,0,0,0,0,0,0,0,33,0,...u32(~crc),...u32(bytes.length),...u32(bytes.length),...u16(name.length),0,0]
 const header=new Uint8Array([80,75,3,4,...meta,...name])
 parts.push(header,bytes)
 central.push(80,75,1,2,20,0,...meta,...Array(10).fill(0),...u32(pos),...name)
 pos+=header.length+bytes.length
 }
 const count=Object.keys(files).length
 return new Blob([...parts,new Uint8Array(central),new Uint8Array([80,75,5,6,0,0,0,0,...u16(count),...u16(count),...u32(central.length),...u32(pos),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
