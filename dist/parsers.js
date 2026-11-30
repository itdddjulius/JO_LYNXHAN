'use strict';
globalThis.Parsers=(()=>{
 const xml=s=>{const d=new DOMParser().parseFromString(s,'application/xml');if(d.querySelector('parsererror'))throw Error('Invalid Office XML.');return d};
 const text=d=>[...d.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].map(t=>t.textContent).join('')).filter(Boolean).join('\n');
 async function officeZip(file){
  const z=await JSZip.loadAsync(await file.arrayBuffer());let total=0;
  for(const f of Object.values(z.files)){const n=f._data?.uncompressedSize||0;total+=n;if(n>15000000||total>70000000)throw Error('Expanded Office archive exceeds the 70 MB safety limit.');}
  return z;
 }
 async function pdf(file){
  pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js';
  const doc=await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
  if(doc.numPages>100){await doc.destroy();throw Error('RFP PDF exceeds 100 pages.')}
  const pages=[];try{for(let i=1;i<=doc.numPages;i++){
   const p=await doc.getPage(i),t=await p.getTextContent();let lines=[],line='',lastY=null;
   for(const item of t.items){if(!('str'in item))continue;const y=item.transform[5];if(lastY!=null&&Math.abs(y-lastY)>3){lines.push(line);line=''}line+=(line?' ':'')+item.str;if(item.hasEOL){lines.push(line);line='';lastY=null}else lastY=y}
   if(line)lines.push(line);pages.push({page:i,text:lines.join('\n')});
  }}finally{await doc.destroy()}
  if(pages.some(p=>p.text.trim().length<10)&&!pages.every(p=>p.text.trim().length<10))throw Error('Some PDF pages have too little extractable text. OCR or review these pages before uploading: '+pages.filter(p=>p.text.trim().length<10).map(p=>p.page).join(', '));
  if(pages.every(p=>p.text.trim().length<10))throw Error('The PDF has no usable text. OCR is required; upload a searchable PDF.');
  return RFP.pdfChunks(pages,file.name);
 }
 async function pptx(file){
  const z=await officeZip(file),p=z.file('ppt/presentation.xml'),r=z.file('ppt/_rels/presentation.xml.rels');
  if(!p||!r)throw Error('Not a PPTX file. Convert legacy PPT to PPTX first.');
  const doc=xml(await p.async('string')),rels=xml(await r.async('string')),map=new Map([...rels.getElementsByTagNameNS('*','Relationship')].filter(n=>n.getAttribute('TargetMode')!=='External').map(n=>[n.getAttribute('Id'),n.getAttribute('Target')]));
  const ids=[...doc.getElementsByTagNameNS('*','sldId')],out=[];
  if(ids.length>250)throw Error('Maximum 250 slides.');
  const resolve=(base,target)=>{const u=new URL(target,'https://local/'+base);return u.pathname.slice(1)};
  for(let i=0;i<ids.length;i++){
   const id=ids[i].getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'),target=map.get(id);
   if(!target)throw Error('Missing slide relationship.');const path=resolve('ppt/',target),entry=z.file(path);if(!entry)throw Error('Missing slide XML.');
   const sd=xml(await entry.async('string')),body=text(sd);let notes='';
   const dir=path.slice(0,path.lastIndexOf('/')+1),rp=z.file(dir+'_rels/'+path.split('/').pop()+'.rels');
   if(rp){const nr=[...xml(await rp.async('string')).getElementsByTagNameNS('*','Relationship')].find(n=>/\/notesSlide$/.test(n.getAttribute('Type'))&&n.getAttribute('TargetMode')!=='External');if(nr){const nf=z.file(resolve(dir,nr.getAttribute('Target')));if(nf){const nd=xml(await nf.async('string'));for(const sp of [...nd.getElementsByTagNameNS('*','sp')]){const ph=sp.getElementsByTagNameNS('*','ph')[0];if(!ph||ph.getAttribute('type')==='body')notes+=text(sp)+'\n'}}}}
   const all=body+(notes?'\nSpeaker notes:\n'+notes:'');for(let j=0;j<all.length;j+=3600)out.push({kind:'pptx',doc:file.name,slide:i+1,title:body.split('\n')[0]||'Untitled slide',text:all.slice(j,j+4200),notes:Boolean(notes),refs:[]});
  }
  return out;
 }
 async function xlsx(file){
  await officeZip(file);
  const bytes=await file.arrayBuffer(),wb=XLSX.read(bytes,{type:'array',cellFormula:true,cellDates:false}),chunks=[],tables=[],warnings=[];
  for(const name of wb.SheetNames){
   const sh=wb.Sheets[name];if(!sh['!ref'])continue;
   const range=XLSX.utils.decode_range(sh['!ref']);if(range.e.r-range.s.r>10000||range.e.c-range.s.c>199)throw Error('Each sheet must fit within 10,000 rows and 200 columns.');
   if(sh['!merges']?.length)warnings.push(name+': merged cells need manual review.');
   const all=XLSX.utils.sheet_to_json(sh,{header:1,raw:true,defval:null,blankrows:true});
   const hi=all.findIndex(r=>r.filter(v=>v!==null&&v!=='').length>=2);
   if(hi<0){warnings.push(name+': no labelled table found.');continue}
   const used=new Set(),headers=all[hi].map((v,i)=>{let s=String(v??'Column '+(i+1));while(used.has(s))s+=' ('+(i+1)+')';used.add(s);return s}),rows=[];
   for(let i=hi+1;i<all.length;i++){
    if(all[i].every(v=>v===null||v===''))continue;
    const obj={};headers.forEach((h,j)=>obj[h]=all[i][j]??null);
    rows.push({row:range.s.r+i+1,values:obj});
   }
   for(const [address,cell] of Object.entries(sh))if(!address.startsWith('!')&&cell.f){warnings.push(name+': formula cells use cached values; no recalculation is performed.');if(cell.v===undefined)warnings.push(name+'!'+address+': formula has no cached result.');}
   const table={sheet:name,doc:file.name,headers,rows};tables.push(table);
   for(let i=0;i<rows.length;i+=8){const batch=rows.slice(i,i+8);chunks.push({kind:'xlsx',doc:file.name,sheet:name,title:name,range:XLSX.utils.encode_cell({r:batch[0].row-1,c:range.s.c})+':'+XLSX.utils.encode_cell({r:batch.at(-1).row-1,c:range.s.c+headers.length-1}),text:batch.map(r=>'Row '+r.row+': '+headers.map(h=>h+'='+JSON.stringify(r.values[h])).join(' | ')).join('\n'),refs:[]});}
  }
  return {chunks,tables,warnings:[...new Set(warnings)]};
 }
 return {pdf,pptx,xlsx};
})();
