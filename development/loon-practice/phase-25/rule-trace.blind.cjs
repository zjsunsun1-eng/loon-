'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {trace,compareTraces}=require(resolve(process.argv[2]));
const pmod=require(resolve(process.argv[3]));
const parser=pmod.LoonRuleParser??pmod;
const REPORT=[];
const v=name=>'$'+'{'+name+'}';
const URL='https://demo.test/lab/alpha',NEAR=URL+'-neighbor';
const exact='/^https:\\/\\/demo\\.test\\/lab\\/alpha$/';
const cond=v('url')+' ~= '+exact, method=v('request.method'), status=v('response.status'), flag=v('feature');
const make=(phase,cond,action,dialect,types)=>{
 const line=phase+' if '+cond+' then '+action;
 const out=parser.parse(line,{dialect,...types&&{types}});
 assert.equal(out.ok,true,line+' '+out.code);
 return out;
};
const rw=(phase,cond,act,types)=>make(phase,cond,act,'rewrite-v2',types);
const sc=(phase,cond,name,extra='')=>make(phase,cond,'script("'+name+'.js")'+extra,'script-v2');
const context=(url=URL,method='GET',status=200,args={},defaults={})=>({url,method,status,args,defaults});
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
function names(result){
 assert.equal(result.status,'known',JSON.stringify(result));
 assert.equal(result.scope,'fixed-context-plan');
 return result.trace.map(t=>t.phase+':'+t.action);
}
function seenScript(r,which){assert(JSON.stringify(r.trace).includes(which+'.js')); }
function noScript(r,which){assert(!JSON.stringify(r.trace).includes(which+'.js')); }
const fType={feature:'boolean'};
test('first script choice depends on order independently in each phase',()=>{
 const rq1=sc('request',cond,'req-first'),rq2=sc('request',cond,'req-second');
 const rs1=sc('response',cond,'res-first'),rs2=sc('response',cond,'res-second');
 const before=[rs1,rq1,rs2,rq2],after=[rs2,rq2,rs1,rq1];
 const evaluation=trace(before,context());
 assert.deepEqual(names(evaluation),['request:script','response:script']);
 seenScript(evaluation,'req-first');seenScript(evaluation,'res-first');
 noScript(evaluation,'req-second');noScript(evaluation,'res-second');
 const n=context(NEAR),matched=context();
 const diff=compareTraces(before,after,[n,matched]);
 assert.equal(diff.status,'different');assert.equal(diff.index,1);assert.deepEqual(diff.witness,matched);
});
test('matching same-phase body rewrite suppresses script, other phase and nonmatch retain theirs',()=>{
 const req=sc('request',cond,'request-ok');
 const resp=sc('response',cond,'response-should-fall-through');
 const body=rw('response',cond+' && '+status+' == 200','response.json.delete("data.synthetic")');
 const rules=[resp,req,body];
 assert.deepEqual(names(trace(rules,context())),['request:script','response:response.json.delete']);
 assert.deepEqual(names(trace(rules,context(URL,'GET',404))),['request:script','response:script']);
 assert.deepEqual(names(trace(rules,context(NEAR))),[]);
});
test('terminal request action blocks scripts and downstream phase',()=>{
 const hit=sc('request',cond,'request-should-not-run'),rr=sc('response',cond,'response-should-not-run');
 const reject=rw('request',cond,'reject(418)');
 const proof=trace([hit,rr,reject],context());
 assert.deepEqual(names(proof),['request:reject']);
 noScript(proof,'request-should-not-run');noScript(proof,'response-should-not-run');
});
test('same symbolic output shares sampled equivalence; order of two native actions remains distinguishable',()=>{
 const a=rw('response',cond,'response.json.replace("data.kind", "a") | response.json.replace("data.kind", "b")');
 const b=rw('response',cond,'response.json.replace("data.kind", "b") | response.json.replace("data.kind", "a")');
 const contexts=[context(NEAR),context()];
 const same=compareTraces([a],[a],contexts);assert.equal(same.status,'sampled-equivalent');
 const diff=compareTraces([a],[b],contexts);
 assert.equal(diff.status,'different');assert.equal(diff.index,1);assert.deepEqual(diff.witness,contexts[1]);
});
test('explicit false wins over default true; missing and mistyped conditions are not silently coerced',()=>{
 const x=rw('response',cond+' && '+flag+' == true','response.json.delete("data.synthetic")',fType);
 assert.deepEqual(names(trace([x],context(URL,'GET',200,{feature:false},{feature:true}))),[]);
 assert.deepEqual(names(trace([x],context(URL,'GET',200,{},{feature:true}))),['response:response.json.delete']);
 assert.equal(trace([x],context()).status,'unknown');
 assert.equal(trace([x],context(URL,'GET',200,{feature:'true'},{feature:true})).status,'unknown');
});
test('header predicates and non-proved regexes remain unknown in the bounded trace model',()=>{
 const header=v("request.header['X-Mode']");
 const withHeader=rw('request',cond+' && '+header+' == "on"','request.header.set("X-Trace", "v")');
 const loose=rw('request',v('url')+' ~= /.+/','request.header.set("X-Trace", "v")');
 for(const x of [withHeader,loose]){
  assert.equal(trace([x],context()).status,'unknown');assert.equal(compareTraces([x],[],[context()]).status,'unknown');
 }
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
