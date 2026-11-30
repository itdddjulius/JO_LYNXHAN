'use strict';
globalThis.RFP=(()=>{
 const terms=s=>(s.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu)||[]).filter(t=>!new Set(['the','and','what','does','for','with','from','that','this','how','are','can','our','its','about']).has(t));
 const refs=s=>[...new Set([...s.matchAll(/\b(?:section|sections|see|§)\s+(\d+(?:\.\d+)+)/gi)].map(m=>m[1]))];
 function pdfChunks(pages,name){
  let active=null,out=[],preamble=[];
  for(const p of pages){
   for(const line of p.text.split('\n')){
    const m=line.trim().match(/^(\d+(?:\.\d+)*)(?:[.)])?\s+([A-Za-z][^\n]{2,150})$/);
    if(m){if(active)out.push(active);active={kind:'pdf',doc:name,section:m[1],page:p.page,endPage:p.page,title:m[2],text:line+'\n'};}
    else if(active){active.text+=line+'\n';active.endPage=p.page}else if(line.trim())preamble.push({page:p.page,text:line});
   }
  }
  if(active)out.push(active);
  if(preamble.length)out.unshift({kind:'pdf',doc:name,section:'Unnumbered',page:preamble[0].page,endPage:preamble.at(-1).page,title:'Unnumbered text',text:preamble.map(x=>x.text).join('\n')});
  return out.flatMap(c=>{const r=[];for(let i=0;i<c.text.length;i+=3600)r.push({...c,text:c.text.slice(i,i+4200),part:r.length+1});return r}).map(c=>({...c,refs:refs(c.text)}));
 }
 const cite=c=>(c.kind==='user'?'USER-ADDED CONTENT · '+c.doc+' · '+c.id+' (no original document locator)':(c.reviewed?'REVIEW EDIT v'+c.revision+' · original locator: ':'')+(c.kind==='pdf'?c.doc+' · §'+c.section+' · pp. '+c.page+(c.endPage!==c.page?'–'+c.endPage:''):c.kind==='pptx'?c.doc+' · slide '+c.slide+(c.notes?' · speaker notes included':''):c.doc+' · '+c.sheet+'!'+c.range));
 function retrieve(chunks,question,max=16){
  const q=[...new Set(terms(question))],wanted=refs(question), scored=chunks.map(c=>({c,score:q.reduce((a,t)=>a+(c.text.toLowerCase().includes(t)?1:0)+(c.title?.toLowerCase().includes(t)?2:0),0)+(wanted.includes(c.section)?10:0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  if(!scored.length)return {evidence:[],trace:['No matching source text.'],warnings:[]};
  const result=[],ids=new Set(),trace=[],warnings=[],queue=[];
  function add(c,depth,reason){if(ids.has(c.id))return;if(result.length>=max){warnings.push('Evidence budget reached; not all links were followed.');return}ids.add(c.id);result.push(c);trace.push(reason+' → '+cite(c));queue.push({c,depth})}
  // Reserve most of the context for reference expansion before adding secondary hits.
  for(const kind of ['pdf','pptx','xlsx']){const hit=scored.find(x=>x.c.kind===kind);if(hit)add(hit.c,0,'Search hit')}
  for(let qi=0;qi<queue.length;qi++){
   const {c,depth}=queue[qi];
   if(depth>=4){if(c.refs?.length)warnings.push('Reference depth limit reached.');continue}
   for(const ref of c.refs||[]){
    const matches=chunks.filter(n=>n.kind==='pdf'&&n.doc===c.doc&&n.section===ref);
    if(!matches.length)warnings.push('Unresolved reference: '+c.doc+' §'+ref);
    for(const n of matches)add(n,depth+1,'Follow §'+ref);
   }
  }
  // Include other pieces of any selected section, then other ranked hits.
  for(const c of [...result])if(c.kind==='pdf')for(const n of chunks.filter(n=>n.kind==='pdf'&&n.doc===c.doc&&n.section===c.section))add(n,0,'Section continuation');
  // Follow new links added by continuation before final fill.
  for(let qi=0;qi<queue.length;qi++){const {c,depth}=queue[qi];if(depth>=4)continue;for(const ref of c.refs||[])for(const n of chunks.filter(n=>n.kind==='pdf'&&n.doc===c.doc&&n.section===ref))add(n,depth+1,'Follow §'+ref)}
  for(const {c} of scored)add(c,0,'Additional search hit');
  // Final fill may introduce new references; expand within the same hard budgets.
  for(let qi=0;qi<queue.length;qi++){const {c,depth}=queue[qi];for(const ref of c.refs||[]){if(depth>=4){warnings.push('Reference depth limit reached.');continue}const ms=chunks.filter(n=>n.kind==='pdf'&&n.doc===c.doc&&n.section===ref);if(!ms.length)warnings.push('Unresolved reference: '+c.doc+' §'+ref);for(const n of ms)add(n,depth+1,'Follow §'+ref)}}
  return {evidence:result,trace,warnings:[...new Set(warnings)]};
 }
 function claims(output,evidence){
  if(!Array.isArray(output?.claims)||!output.claims.length)throw Error('The model returned no supported claims.');
  const byId=new Map(evidence.map(c=>[c.id,c]));
  return output.claims.map(c=>{
   if(typeof c.text!=='string'||c.text.length>3000||!Array.isArray(c.sources)||!c.sources.length)throw Error('A claim has no source.');
   const sources=c.sources.map(s=>{
    const chunk=byId.get(s.id),quote=typeof s.quote==='string'?s.quote.trim():'';
    const norm=v=>v.replace(/\s+/g,' ').trim().toLowerCase();
    if(!chunk||quote.length<8||quote.length>650||!norm(chunk.text).includes(norm(quote)))throw Error('An answer citation is not an exact excerpt of the retrieved evidence.');
    return {chunk,quote};
   });
   return {text:c.text,sources};
  });
 }
 function sum(rows,column,filterColumn,filterValue){
  if(!Array.isArray(rows)||!column)throw Error('Choose a numeric column.');
  let found=0,total=0;
  for(const r of rows){
   if(filterColumn&&String(r[filterColumn]??'').trim().toLowerCase()!==String(filterValue).trim().toLowerCase())continue;
   const v=r[column];
   if(v==null||v==='')continue;
   if(typeof v!=='number'||!Number.isFinite(v))throw Error('Non-numeric cell in '+column+'; choose raw numeric cells with one currency/unit.');
   total+=v;found++;
  }
  if(!found)throw Error('No matching numeric rows.');
  return {total,count:found};
 }
 function links(html,base){
  const u=new URL(base);if(!['https:','http:'].includes(u.protocol))throw Error('Use an HTTP(S) URL.');
  const document=new DOMParser().parseFromString(html,'text/html'),out=new Map(),baseEl=document.querySelector('base[href]');
  let resolved=u.href;try{if(baseEl){const b=new URL(baseEl.getAttribute('href'),u);if(['http:','https:'].includes(b.protocol))resolved=b.href}}catch{}
  for(const n of document.querySelectorAll('[href],[src],[action],[poster],[srcset]')){
   const values=['href','src','action','poster'].flatMap(k=>n.hasAttribute(k)?[n.getAttribute(k)]:[]);
   if(n.hasAttribute('srcset'))values.push(...n.getAttribute('srcset').split(',').map(s=>s.trim().split(/\s+/)[0]));
   for(const value of values)try{const t=new URL(value,resolved);if(!['http:','https:'].includes(t.protocol))continue;if(!out.has(t.href))out.set(t.href,{url:t.href,label:(n.textContent||n.getAttribute('alt')||n.tagName).trim().slice(0,160),tag:n.tagName})}catch{}
  }
  return [...out.values()];
 }
 return {terms,refs,pdfChunks,cite,retrieve,claims,sum,links};
})();
