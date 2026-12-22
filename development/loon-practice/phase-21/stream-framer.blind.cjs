'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const mod=require(resolve(process.argv[2]));
const F=mod.StreamFramer??mod;
const REPORT=[];
const C=s=>Buffer.from(s,'utf8');
const B=(...args)=>Buffer.concat(args.map(x=>typeof x==='string'?C(x):Buffer.from(x)));
const P='{"kind":"demo.promo","scope":"synthetic-display"}';
const ALT=' { "scope":"synthetic-display", "ki\\u006ed":"demo.promo" }';
const SSE=(eol,p=P)=>'event: demo.promo'+eol+'data: '+p+eol+eol;
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
function apply(mode,parts,{limits,original}={}){
 const f=F.create(mode,limits);
 const saved=original??B(...parts);
 const pushes=parts.map((x,i)=>f.push(i,x));
 const r=f.finish(saved);
 return {r,saved,pushes,f};
}
function equal(actual,expected){assert.deepEqual(Buffer.from(actual),B(expected));}
function succeed(mode,parts,expected,removed=0,limits){
 const {r,saved,pushes}=apply(mode,parts,{limits});
 assert(pushes.every(v=>v===true));
 assert.equal(r.ok,true,r.code);assert.equal(r.changed,removed!==0);equal(r.bytes,expected);
 if(removed)assert.equal(r.removed,removed);else assert.equal(r.bytes,saved);
}
function fail(mode,parts,limits,original){
 const {r,saved}=apply(mode,parts,{limits,original});
 assert.equal(r.ok,false);assert.equal(r.changed,false);assert.equal(r.bytes,saved);
}
function everyByte(x){return Array.from(x,(v,i)=>x.subarray(i,i+1));}
test('NDJSON every boundary through CRLF, Unicode astral code point and adjacent records',()=>{
 const good='{"name":"正常🙂","marker":"\\u2603"}\r\n';
 const normal='\n'+good+'[]\ntrue\r\nnull\n';
 const input=B(normal,P+'\r\n',ALT+'\n',good);
 const expected=B(normal,good);
 succeed('ndjson',everyByte(input),expected,2);
 for(let i=1;i<input.length;i++)succeed('ndjson',[input.subarray(0,i),input.subarray(i)],expected,2);
});
test('SSE each byte split plus sequential CRLF/LF/CR mixed boundaries and byte preservation',()=>{
 const n1=': heartbeat🙂\r\n\r\n';
 const n2='event: update\ndata: {"text":"内文😀"}\n\n';
 const input=B(n1,SSE('\r\n'),n2,SSE('\n'),SSE('\r'),n1);
 const expected=B(n1,n2,n1);
 succeed('sse',everyByte(input),expected,3);
 for(let i=1;i<input.length;i++)succeed('sse',[input.subarray(0,i),input.subarray(i)],expected,3);
});
test('SSE BOM-first selector, unknown/duplicate/control and extra data all survive',()=>{
 const forced=[
  '\ufeff'+SSE('\r\n'),
  'event: demo.promo\nevent: demo.promo\ndata: '+P+'\n\n',
  'event: demo.promo\ndata: '+P+'\ndata: tail\n\n',
  ': trace\nevent: demo.promo\ndata: '+P+'\n\n',
  'id: 42\nevent: demo.promo\ndata: '+P+'\n\n',
  'retry: 2\nevent: demo.promo\ndata: '+P+'\n\n',
  'x-lab: a\nevent: demo.promo\ndata: '+P+'\n\n',
  'data: {"normal":true}\n\n',
  '\n',
 ];
 succeed('sse',[B(...forced,SSE('\n',ALT))],B(...forced),1);
});
test('NDJSON literal and escaped duplicate, near-match and nonobject records retained exactly',()=>{
 const lines=[
  '{"kind":"demo.promo","kind":"demo.promo","scope":"synthetic-display"}\n',
  '{"kind":"demo.promo","ki\\u006ed":"demo.promo","scope":"synthetic-display"}\r\n',
  '{"kind":"demo.promo","scope":"synthetic-display","other":true}\n',
  '{"kind":"demo.promO","scope":"synthetic-display"}\n',
  '[{"kind":"demo.promo","scope":"synthetic-display"}]\n',
  '"demo.promo"\n',
  '\n',
 ];
 succeed('ndjson',[B(...lines,P+'\n')],B(...lines),1);
});
test('transactional failure after earlier known promo on incomplete or malformed data',()=>{
 for(const tail of [P,'{\n','  \n','{}\r','{}\r{}\n']){
  const input=B(P+'\n',tail);fail('ndjson',everyByte(input));
 }
 for(const tail of ['data: later','data: later\n','event: demo.promo\r\ndata: later\r\n']){
  const input=B(SSE('\r\n'),tail);fail('sse',everyByte(input));
 }
 const bad=Uint8Array.from([0xf0,0x9f,0x99]);
 for(const [mode,pre,tail] of [['sse',SSE('\r\n')+'data: ', '\r\n\r\n'],['ndjson',P+'\n{"x":"', '"}\n']]){
  const input=B(pre,bad,tail);fail(mode,everyByte(input));
 }
});
test('sequence guard: gap, replay, reorder and original mismatch preserve caller identity',()=>{
 const p=B(P+'\n'),a=p.subarray(0,3),b=p.subarray(3),normal=B('{}\n');
 const actions=[
  f=>{assert(f.push(0,a));assert.equal(f.push(2,b),false);},
  f=>{assert(f.push(0,a));assert.equal(f.push(0,a),false);},
  f=>{assert.equal(f.push(1,b),false);},
  f=>{f.push(0,b);f.push(1,a);},
  f=>{assert(f.push(0,normal));assert(f.push(1,p));},
  f=>{assert(f.push(0,a));assert(f.push(1,b));},
 ];
 for(const [i,action] of actions.entries()){
  const f=F.create('ndjson');action(f);
  const original=i>=4?B(p,normal):p;
  const r=f.finish(original);assert.equal(r.ok,false);assert.equal(r.bytes,original);
 }
});
test('pushed chunk copied before external mutation, cancellation poisons further push, single-use',()=>{
 const original=B(P+'\n'), borrowed=B(original);
 const f=F.create('ndjson');assert(f.push(0,borrowed));borrowed.fill(255);
 const first=f.finish(original);assert.equal(first.ok,true);assert.equal(first.removed,1);
 const second=f.finish(original);assert.equal(second.ok,false);assert.equal(second.bytes,original);
 const q=F.create('ndjson');assert(q.push(0,original));q.cancel();assert.equal(q.push(1,C('{}\n')),false);
 const r=q.finish(original);assert.equal(r.ok,false);assert.equal(r.bytes,original);
});
test('exact byte/line/frame/chunk caps with CRLF delimiter counted only in frame',()=>{
 const wire=B(P+'\r\n'),frames=[wire.subarray(0,2),wire.subarray(2)];
 const ties={maxBytes:wire.length,maxLineBytes:wire.length-2,maxFrameBytes:wire.length,maxChunks:2};
 succeed('ndjson',frames,B(),1,ties);
 for(const k of Object.keys(ties))fail('ndjson',frames,{...ties,[k]:ties[k]-1});
 const s=B(SSE('\r\n'));
 const maxLine=C('data: '+P).length;
 succeed('sse',[s],B(),1,{maxLineBytes:maxLine,maxFrameBytes:s.length,maxChunks:1,maxBytes:s.length});
 fail('sse',[s],{maxLineBytes:maxLine-1});
 fail('sse',[s],{maxFrameBytes:s.length-1});
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
