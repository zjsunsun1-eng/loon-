'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {createAuditLedger,serializeAuditFixture}=require(resolve(process.argv[2]));
const REPORT=[];
const demo=(n=1,over={})=>({label:'demo-'+String(n).padStart(2,'0'),stage:'inspect',outcome:'ok',count:1,elapsedMs:0,...over});
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
function bad(l,value){assert.deepEqual(l.append(value),{status:'rejected',reason:'invalid-event'});}
function badFixture(events,opt){const r=serializeAuditFixture(events,opt);assert.equal(r.status,'rejected');assert.deepEqual(Object.keys(r).sort(),['reason','status']);}
test('chronology, exact redacted timing thresholds, and max integer count',()=>{
 const l=createAuditLedger({capacity:9});
 const ms=[0,9,10,99,100,999,1000,600000];
 const stages=['ingest','inspect','decide','finish'];
 const outcomes=['ok','skipped','invalid','timeout','unavailable'];
 const wants=['0-9ms','0-9ms','10-99ms','10-99ms','100-999ms','100-999ms','1000ms+','1000ms+'];
 ms.forEach((elapsedMs,i)=>{
  assert.deepEqual(l.append(demo(i+1,{stage:stages[i%4],outcome:outcomes[i%5],count:i===7?1000000:1,elapsedMs})),{status:'accepted',seq:i+1});
 });
 assert.deepEqual(l.snapshot(),ms.map((_,i)=>({
   seq:i+1,label:demo(i+1).label,stage:stages[i%4],outcome:outcomes[i%5],count:i===7?1000000:1,timing:wants[i],
 })));
 assert.deepEqual(l.stats(),{capacity:9,size:8,accepted:8,rejected:0,evicted:0,retainedCount:1000007});
});
test('interleaved invalid appends do not allocate seq or evict; oldest goes first across wrap',()=>{
 const l=createAuditLedger({capacity:2});
 assert.deepEqual(l.append(demo(1,{count:9})),{status:'accepted',seq:1});
 bad(l,demo(1,{route:'private-url'}));assert.deepEqual(l.append(demo(1,{count:3})),{status:'accepted',seq:2});
 bad(l,demo(64,{detail:'not-a-field'}));assert.deepEqual(l.snapshot().map(x=>x.seq),[1,2]);
 assert.deepEqual(l.append(demo(63,{count:7})),{status:'accepted',seq:3});
 bad(l,demo(65));
 assert.deepEqual(l.append(demo(64,{count:8})),{status:'accepted',seq:4});
 assert.deepEqual(l.snapshot().map(x=>[x.seq,x.label]),[[3,'demo-63'],[4,'demo-64']]);
 assert.deepEqual(l.stats(),{capacity:2,size:2,accepted:4,rejected:3,evicted:2,retainedCount:15});
});
test('snapshot and original records cannot mutate historical bookkeeping',()=>{
 const l=createAuditLedger({capacity:1}), original=demo(1,{count:5});
 l.append(original);original.count=999;
 const snap=l.snapshot();try{snap[0].label='different';snap[0].count=1000;snap.pop();}catch(e){assert(e instanceof TypeError);}
 const fresh=l.snapshot();assert.equal(fresh.length,1);assert.equal(fresh[0].label,'demo-01');assert.equal(fresh[0].count,5);
 assert.equal(l.stats().retainedCount,5);
});
test('reject free text, control and alternate labels, coercions, missing/unknown/symbol fields',()=>{
 const l=createAuditLedger();
 const secret='BLIND_LEDGER_FREE_TEXT_NOT_ALLOWED';
 for(const rec of [
  demo(1,{note:secret}),demo(1,{label:secret}),demo(1,{label:'demo-01\n'}),demo(0),demo(65),
  demo(1,{stage:'Inspect'}),demo(1,{outcome:'ok '+secret}),demo(1,{count:'1'}),demo(1,{count:0}),demo(1,{count:1000001}),
  demo(1,{elapsedMs:600001}),demo(1,{elapsedMs:0.5}),demo(1,{elapsedMs:-1}),demo(1,{elapsedMs:Infinity}),
  demo(1,{label:new String('demo-01')}),demo(1,{elapsedMs:undefined}),{label:'demo-01'},null,[],
  {...demo(),[Symbol('raw')]:secret},Object.assign(Object.create({extra:secret}),demo()),
 ])bad(l,rec);
 assert.deepEqual(l.snapshot(),[]);
 assert.deepEqual(l.stats(),{capacity:128,size:0,accepted:0,rejected:21,evicted:0,retainedCount:0});
 assert(!JSON.stringify(l).includes(secret));
});
test('accessors and Proxy traps are rejected without evaluation, including audit-fixture wrapper',()=>{
 const l=createAuditLedger();let accessor=0,trap=0;
 const live=demo();Object.defineProperty(live,'elapsedMs',{enumerable:true,get(){accessor++;return 0;}});
 const proxy=new Proxy(demo(),new Proxy({},{get(){trap++;throw Error('must not read trap');}}));
 const arr=new Proxy([demo()],new Proxy({},{get(){trap++;throw Error('must not read trap');}}));
 const unsafeArray=[demo()];Object.defineProperty(unsafeArray,0,{get(){accessor++;return demo();}});
 bad(l,live);bad(l,proxy);badFixture([live]);badFixture([proxy]);badFixture(arr);badFixture(unsafeArray);
 assert.equal(accessor,0);assert.equal(trap,0);assert.equal(l.stats().rejected,2);
});
test('fixture records serialized without raw timings, can reject malformed later entry atomically',()=>{
 const first=demo(64,{stage:'finish',outcome:'timeout',count:30,elapsedMs:56});
 const second=demo(2,{stage:'ingest',elapsedMs:101});
 const x=serializeAuditFixture([first,second],{capacity:2});
 assert.equal(x.status,'ok');assert.deepEqual(Object.keys(x).sort(),['json','status']);
 assert.deepEqual(JSON.parse(x.json),{version:1,events:[
  {seq:1,label:'demo-64',stage:'finish',outcome:'timeout',count:30,timing:'10-99ms'},
  {seq:2,label:'demo-02',stage:'ingest',outcome:'ok',count:1,timing:'100-999ms'},
 ]});
 for(const invalid of [[first,{...second,content:'secret'}],new Array(2),{0:first,length:1},Object.assign([first],{accidental:'secret'}),Object.assign([first],{[Symbol('foreign')]:true})])badFixture(invalid,{capacity:2});
 badFixture([first,second],{capacity:1});
 assert.deepEqual(JSON.parse(serializeAuditFixture([]).json),{version:1,events:[]});
 assert.equal(serializeAuditFixture([Object.assign(Object.create(null),first)]).status,'ok');
});
test('capacity 1 and 1024 inclusive; invalid capacities do not silently clamp',()=>{
 for(const c of [0,-1,1025,1.1,'8',null,Infinity,NaN])assert.throws(()=>createAuditLedger({capacity:c}),RangeError);
 for(const cap of [1,1024]){
  const l=createAuditLedger({capacity:cap});
  for(let i=0;i<=cap;i++)assert.equal(l.append(demo(1,{count:2})).seq,i+1);
  const snap=l.snapshot();assert.equal(snap.length,cap);assert.equal(snap[0].seq,2);assert.equal(snap[cap-1].seq,cap+1);
  assert.equal(l.stats().retainedCount,cap*2);
 }
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
