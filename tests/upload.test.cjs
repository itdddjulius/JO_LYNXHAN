const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function setup(){const app=fs.readFileSync('dist/app.js','utf8'),start=app.indexOf('async function ingest(list)'),end=app.indexOf("$('folder').onchange",start);const ctx=vm.createContext({Set,File:class{},Promise});vm.runInContext(fs.readFileSync('dist/core.js','utf8')+fs.readFileSync('dist/review.js','utf8')+`
let chunks=[],tables=[],files=[],warnings=[],windows=[],nextEvidenceId=1,evidenceEpoch=0;
const paint=async()=>{},uploadPhase=()=>{},clearAnswers=()=>{},ingestView=()=>{},documentView=()=>{},evidenceInventory=()=>{},status=()=>{};
const make=f=>[{kind:f.name.split('.').pop(),doc:f.name,title:'Source',text:'Original source'}];
const Parsers={pdf:async f=>make(f),pptx:async f=>make(f),xlsx:async f=>{if(f.name==='bad.xlsx')throw Error('Invalid archive');return {chunks:make(f),tables:[{doc:f.name,sheet:'Pricing'}],warnings:[]}}};
`+app.slice(start,end)+`;globalThis.inspect=()=>({chunks,tables,files});globalThis.editFirst=()=>{chunks[0]=Review.edit(chunks[0],{title:'Edited',text:'Changed evidence'})};`,ctx);return ctx;}
const f=name=>({name,size:20});
test('incremental uploads retain earlier types and allocate distinct source IDs',async()=>{const c=setup();await c.ingest([f('a.pdf')]);await c.ingest([f('b.pptx'),f('c.xlsx')]);const s=c.inspect();assert.equal(s.files.length,3);assert.equal(s.chunks.length,3);assert.equal(new Set(s.chunks.map(x=>x.id)).size,3);assert.equal(s.tables[0].doc,'c.xlsx')});
test('failed batch parsing leaves previous evidence and original files intact',async()=>{const c=setup();await c.ingest([f('a.pdf')]);const before=JSON.stringify(c.inspect());await assert.rejects(c.ingest([f('b.pptx'),f('bad.xlsx')]),/Invalid archive/);assert.equal(JSON.stringify(c.inspect()),before)});
test('replacement cannot discard review edits',async()=>{const c=setup();await c.ingest([f('a.pdf')]);c.editFirst();await assert.rejects(c.ingest([f('new.pdf')]),/has review edits/);assert.equal(c.inspect().files[0].name,'a.pdf');assert.equal(c.inspect().chunks[0].text,'Changed evidence')});
