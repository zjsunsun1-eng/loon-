'use strict';
const T=require('node:test'),A=require('node:assert/strict');
const {createAuditLedger,serializeAuditFixture}=require('./audit-ledger.cjs');
const r=(props={})=>({label:'demo-01',stage:'ingest',outcome:'ok',count:1,elapsedMs:0,...props});
T('wraps oldest first and sums retained and lifetime aggregates',()=>{
 const ledger=createAuditLedger({capacity:2});
 A.deepEqual(ledger.append(r({count:8})),{status:'accepted',seq:1});
 ledger.append(r({count:3}));ledger.append(r({count:5}));ledger.append(r({count:9}));
 A.deepEqual(ledger.snapshot().map(x=>[x.seq,x.count]),[[3,5],[4,9]]);
 A.deepEqual(ledger.stats(),{capacity:2,size:2,accepted:4,rejected:0,evicted:2,retainedCount:14});
});
T('invalid cannot advance sequence or evict even when full',()=>{
 const ledger=createAuditLedger({capacity:1});ledger.append(r());
 A.deepEqual(ledger.append(r({url:'synthetic-secret-url'})),{status:'rejected',reason:'invalid-event'});
 A.deepEqual(ledger.stats(),{capacity:1,size:1,accepted:1,rejected:1,evicted:0,retainedCount:1});
 A.equal(ledger.append(r()).seq,2);
});
T('bucket endpoints and count boundaries',()=>{
 const a=createAuditLedger();
 for(const elapsedMs of [0,9,10,99,100,999,1000,600000])A.equal(a.append(r({elapsedMs,count:1000000})).status,'accepted');
 A.deepEqual(a.snapshot().map(x=>x.timing),['0-9ms','0-9ms','10-99ms','10-99ms','100-999ms','100-999ms','1000ms+','1000ms+']);
 for(const elapsedMs of [-1,600001,1.1,NaN,Infinity])A.equal(a.append(r({elapsedMs})).status,'rejected');
 for(const count of [0,1000001,'1',true,1n])A.equal(a.append(r({count})).status,'rejected');
});
T('reject accessors, proxies, nonplain, forbidden metadata with no accessor side effects',()=>{
 let touched=0;
 const a=createAuditLedger(),getter=r(),unknown=r(),symbol=r();
 Object.defineProperty(getter,'label',{get(){touched++;throw Error('hidden');}});
 Object.defineProperty(unknown,'cookie',{get(){touched++;return 'hidden';}});
 symbol[Symbol('url')]='hidden';
 const proxy=new Proxy(r(),{get(){touched++;throw Error('hidden');},ownKeys(){touched++;throw Error('hidden');}});
 for(const event of [getter,unknown,symbol,proxy,Object.create(r()),new Date(),null,['demo-01'],
 r({label:'demo-01\n'}),r({stage:'https://demo.test'}),r({outcome:{url:'private'}}),r({elapsedMs:{valueOf(){touched++;return 1;}}})]){
  A.equal(a.append(event).status,'rejected');
 }
 A.equal(touched,0);A.deepEqual(a.snapshot(),[]);
});
T('snapshots and stats are detached from live ledger/event',()=>{
 const a=createAuditLedger(),v=Object.assign(Object.create(null),r());a.append(v);
 v.label='demo-64';
 a.snapshot()[0].label='demo-64';a.stats().accepted=99;
 A.equal(a.snapshot()[0].label,'demo-01');A.equal(a.stats().accepted,1);
});
T('fixtures serialize in one bounded redacted transaction',()=>{
 const result=serializeAuditFixture([r({count:11,elapsedMs:850}),r({label:'demo-64',stage:'finish',outcome:'unavailable'})]);
 A.deepEqual(JSON.parse(result.json),{version:1,events:[
 {seq:1,label:'demo-01',stage:'ingest',outcome:'ok',count:11,timing:'100-999ms'},
 {seq:2,label:'demo-64',stage:'finish',outcome:'unavailable',count:1,timing:'0-9ms'}
 ]});
 A.doesNotMatch(result.json,/850|elapsedMs|headers|body/);
 A.deepEqual(serializeAuditFixture([r(),r({label:'sensitive'})]),{status:'rejected',reason:'invalid-event'});
 A.deepEqual(serializeAuditFixture([]),{status:'ok',json:'{"version":1,"events":[]}'});
});
T('fixture rejects holes/accessors/array props/oversize without callbacks',()=>{
 let touched=0;
 const own=[r()];Object.defineProperty(own,'0',{get(){touched++;return r();}});
 const extra=Object.assign([r()],{request:r()});
 for(const values of [own,extra,Array(1),[r(),r()],new Proxy([r()],{get(){touched++;return undefined;}})]){
  A.deepEqual(serializeAuditFixture(values,{capacity:1}),{status:'rejected',reason:'invalid-fixture'});
 }
 A.equal(touched,0);
});
T('capacity input strict, no implicit coercion, empty defaults',()=>{
 let touched=0;
 const cap={get capacity(){touched++;return 1;}};
 for(const options of [null,{capacity:0},{capacity:1025},{capacity:'2'},cap,{capacity:1,extra:1}]){
  A.throws(()=>createAuditLedger(options),RangeError);
  A.equal(serializeAuditFixture([],options).reason,'invalid-fixture');
 }
 A.equal(touched,0);A.equal(createAuditLedger({}).stats().capacity,128);
});
