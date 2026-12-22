'use strict';
const assert=require('node:assert/strict'),P=require('./loon-rule-parser.js'),U=require('./url-rule-proof.cjs'),T=require('./rule-trace.cjs'),F=require('./formal-audit.cjs');
const S=require('../phase-22/schema-diff.js'),C=require('../phase-23/causal-assessment.js'),R=require('../phase-24/release-evidence.js'),A=require('../phase-18/parameter-adapter.js');
const test=(n,f)=>{f();console.log('PASS '+n)};
const ctx={url:'https://api.demo.invalid/feed',method:'GET',status:200,args:{},defaults:{enabled:true}};
const cond='\${url} ~= /^https:\\/\\/api\\.demo\\.invalid\\/feed$/';
const parse=(s,kind='rewrite-v2')=>{const r=P.parse(s,{dialect:kind,types:{enabled:'boolean'}});assert(r.ok,JSON.stringify(r));return r};
const rewrite=parse('response if '+cond+' && \${enabled} == true then response.json.delete("promo")');
const script=parse('response if '+cond+' then script("safe.js", {\${enabled}})','script-v2');
test('saved false survives parameter adapter and suppresses rewrite',()=>{
 const a=A.create({enabled:{type:'boolean',default:true}},{enabled:{type:'boolean',default:true}},{});
 const r=a.effective(a.decode({enabled:false},'typed-v2'));
 assert(r.ok);const v=T.trace([rewrite,script],{...ctx,args:r.values});
 assert.deepEqual(v.trace.map(x=>x.action),['script']);
 assert.equal(v.trace[0].args[1].enabled,false);
});
test('default true suppresses response script without execution',()=>assert.deepEqual(T.trace([rewrite,script],ctx).trace.map(x=>x.action),['response.json.delete']));
test('query widening detected by finite proof and trace counterexample',()=>{
 const p=U.patternFromRoutes([{host:'api.demo.invalid',path:'/feed',query:'optional'}]);
 assert.equal(p.status,'generated');assert.equal(U.compareRules('^https://api\\.demo\\.invalid/feed$',p.pattern).status,'different');
 const rx=p.pattern.replaceAll('/','\\/');
 const after=parse('response if \${url} ~= /'+rx+'/ && \${enabled} == true then response.json.delete("promo")');
 const q={...ctx,url:ctx.url+'?x=1'};
 assert.equal(T.compareTraces([rewrite],[after],[ctx,q]).status,'different');
});
test('symbolic batch vs scalar order preserved',()=>{
 const a=parse('response if '+cond+' then response.json.delete(["a","b"])');
 const b=parse('response if '+cond+' then response.json.delete("a") | response.json.delete("b")');
 assert.equal(T.compareTraces([a],[b],[ctx]).status,'sampled-equivalent');
 const bad=parse('response if '+cond+' then response.json.delete("b") | response.json.delete("a")');
 assert.equal(T.compareTraces([a],[bad],[ctx]).status,'different');
});
test('new schema does not prove promotion, report remains correlation',()=>{
 const d=S.compare({samples:[{normal:[{id:1}],promo:[{x:1}]}]},{samples:[{normal:[{id:1}],extra:[{x:1}]}]});
 assert(d.ok&&d.hypotheses.length);const c=C.assess({scope:'synthetic-lab',observations:[{stage:'schema',state:'drift'}],experiments:[]});
 assert.equal(c.status,'correlated');assert.equal(c.causal.length,0);
});
test('source and download proof cannot elevate symbolic trace to actual load',()=>{
 const asset={id:'isolated',version:'25',channel:'experimental',digest:'opaque:sample',commit:'commit:sample',dependsOn:[]};
 const observations=['source','remote','download'].map(stage=>({...asset,stage}));
 for(const o of observations)delete o.dependsOn;
 const p=R.inspect({channel:'experimental',assets:[asset]},observations);
 assert(p.ok&&!p.allLinked&&p.assets[0].stages.load==='missing');
});
test('unsupported regex never executed; old rule preserved',()=>{
 const raw='response if \${url} ~= /(a+)+$/ then response.json.delete("promo")';
 const p=P.parse(raw,{dialect:'rewrite-v2'});assert.equal(p.raw,raw);
 assert.equal(T.trace([p],ctx).status,'unknown');
 assert(F.risk('(a+)+$').includes('quantified-complex-group-review'));
 assert(F.risk('(foo|foobar)+').includes('quantified-complex-group-review'));
 assert(F.risk('^foo.*').includes('wildcard-review'));
});
test('malformed config is unknown not pass',()=>assert.equal(T.compareTraces([P.parse('bad',{dialect:'rewrite-v2'})],[rewrite],[ctx]).status,'unknown'));
let matched=0,unchanged=0;
const start=performance.now(),latencies=[];
for(let i=0;i<3600;i++){
 const c={...ctx,url:i%3===0?ctx.url:i%3===1?ctx.url+'?a=1':ctx.url+'/extra',args:{enabled:i%2===0}};
 const t=performance.now();const r=T.trace([rewrite,script],c);latencies.push(performance.now()-t);
 assert.equal(r.status,'known');const e=i%3===0?(i%2===0?'response.json.delete':'script'):null;
 assert.equal(r.trace[0]?.action??null,e);if(e)matched++;else unchanged++;
}
latencies.sort((a,b)=>a-b);
console.log(JSON.stringify({syntheticContexts:3600,matched,unchanged,failures:0,elapsedMs:performance.now()-start,p50:latencies[1800],p95:latencies[3420],p99:latencies[3564],rss:process.memoryUsage().rss,node:process.version}));
