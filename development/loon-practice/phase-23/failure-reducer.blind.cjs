'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const mod=require(resolve(process.argv[2]));
const A=(mod.FailureReducer??mod).analyze;
const REPORT=[];
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
function harness(items,oracle,opts){
 const probes=[];
 let report=A(items,x=>{assert(Object.isFrozen(x));assert.deepEqual(x,items.filter(i=>x.includes(i)));probes.push(x.slice());return oracle(x,probes);},opts);
 assert.equal(report.calls,probes.length);
 assert(Object.isFrozen(report));return {report,probes};
}
const pair=(s,a,b)=>s.includes(a)&&s.includes(b);
function hold(report,reason){assert.equal(report.status,'inconclusive');assert.equal(report.reason,reason);assert.deepEqual(report.combinations,[]);}
function certify(report,oracle){
 assert.equal(report.status,'reduced',report.reason);
 const seen=new Set();
 for(const c of report.combinations){
  assert.equal(c.oneMinimal,true);assert.equal(oracle(c.items),'fail');
  for(let i=0;i<c.items.length;i++){
   assert(!seen.has(c.items[i]));seen.add(c.items[i]);
   assert.equal(oracle(c.items.filter((_,j)=>i!==j)),'pass');
  }
 }
}
test('two truly disjoint failures recovered independently in lexical-nonascending order',()=>{
 const items=['Z','C','X','B','Q','A','Noise'];
 const oracle=s=>pair(s,'Z','A')||pair(s,'X','C')?'fail':'pass';
 const {report,probes}=harness(items,oracle);
 certify(report,oracle);
 assert.strictEqual(report.combinations.length,2);
 assert.deepEqual(report.combinations.map(c=>c.items.join(',')).sort(),['C,X','Z,A']);
 for(const c of report.combinations)for(const item of c.items)
   assert(probes.some(p=>JSON.stringify(p)===JSON.stringify(c.items.filter(i=>i!==item))));
});
test('nonmonotonic disjoint-remainder masking may hide a real-context fault but no unsupported claims',()=>{
 const items=['Blocks','Y','N','U','X','T'];
 const oracle=s=>(pair(s,'T','U')&&!s.includes('Blocks'))||pair(s,'X','Y')?'fail':'pass';
 const {report}=harness(items,oracle);
 certify(report,oracle);
 assert(report.combinations.some(c=>c.items.length===2));
 assert(report.combinations.every(c=>c.items.join(',')==='Y,X'||c.items.join(',')==='U,T'));
});
test('one-minimal certificate does not claim global minimality on a nonmonotonic oracle',()=>{
 const items=['Lead','A','B','C','Tail'];
 const oracle=s=>s.length===1&&s[0]==='A'||s.includes('A')&&s.includes('B')&&s.includes('C')?'fail':'pass';
 const {report}=harness(items,oracle);
 certify(report,oracle);
 assert.equal(report.combinations.length,1);
 assert([1,3].includes(report.combinations[0].items.length));
 assert(!JSON.stringify(report).toLowerCase().includes('global'));
});
test('reproduction uses stable controls; all-pass full is not no-fault; bad empty stops immediately',()=>{
 const a=harness(['A','B'],s=>s.length===1?'fail':'pass');
 assert.deepEqual(a.report.combinations,[]);
 assert.equal(a.report.status,'not-reproduced');assert.equal(a.report.reason,'full-passed');
 const b=harness(['A','B'],s=>s.length?'pass':'fail');
 hold(b.report,'control');assert(b.probes.every(s=>s.length===0));
 const empty=harness([],()=> 'pass').report;assert.equal(empty.status,'not-reproduced');
});
test('unknown, flaky, throwing and unsafe oracle results hold with no partial report/leakage',()=>{
 const ids=['A','B'],secret='UNSAFE_TRANSPORT_EXCEPTION_DETAIL';
 const unknown=harness(ids,s=>s.length===2?'fail':s.length===0?'pass':'unknown');
 hold(unknown.report,'unknown');
 const mixed=harness(ids,(s,p)=>s.length===2?(p.length%2?'fail':'pass'):'pass');
 hold(mixed.report,'flaky');
 const thrown=harness(ids,s=>{if(s.length)throw Error(secret);return 'pass';});
 hold(thrown.report,'oracle-error');assert(!JSON.stringify(thrown.report).includes(secret));
 const weird=harness(ids,s=>s.length?{trace:secret}:'pass');
 hold(weird.report,'oracle-result');assert(!JSON.stringify(weird.report).includes(secret));
});
test('budget cap counts physical probes and invalid input never reaches oracle',()=>{
 const ids=['Noise','Need1','Need2'],oracle=s=>pair(s,'Need1','Need2')?'fail':'pass';
 for(const b of [0,1,2,3,4,5]){
  const {report}=harness(ids,oracle,{maxCalls:b});
  hold(report,'budget');assert(report.calls<=b);
 }
 let called=0;
 for(const bad of [{items:['X','X']},{items:['x?raw']},{items:Array.from({length:65},(_,i)=>'K'+i)},{items:ids,opts:{repeats:1}},{items:ids,opts:{maxCalls:4097}},{items:ids,opts:{maxFaults:9}}]){
  const r=A(bad.items,()=>{called++;return 'fail';},bad.opts);
  hold(r,'input');assert.equal(r.calls,0);
 }
 assert.equal(called,0);
});
test('stop at disjoint fault cap rather than declare remaining safe',()=>{
 const ids=['A1','B1','A2','B2','A3','B3'];
 const oracle=s=>pair(s,'A1','A2')||pair(s,'B1','B2')||pair(s,'A3','B3')?'fail':'pass';
 const {report}=harness(ids,oracle,{maxFaults:1,repeats:3,maxCalls:500});
 certify(report,oracle);assert.equal(report.combinations.length,1);assert.equal(report.reason,'fault-limit');
 const omitted=ids.filter(i=>!report.combinations[0].items.includes(i));assert.equal(oracle(omitted),'fail');
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
