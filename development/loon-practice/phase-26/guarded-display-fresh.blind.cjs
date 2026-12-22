'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const m=require(resolve(process.argv[2])), G=m.GuardedDisplay??m;
const REPORT=[];
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const middle={kind:'demo-hint',placement:'helpful',essential:false,pinned:false};
const ad={kind:'demo-promo',placement:'paid-lab',essential:false,pinned:false};
const cfg=(kind,placement,target=[])=>({enabled:true,target,evidence:[{path:['kind'],value:kind},{path:['placement'],value:placement}],protect:[['essential'],['pinned']]});
const H=cfg('demo-hint','helpful'),P=cfg('demo-promo','paid-lab');
test('composition is intentionally non-commuting when all-removal guard activates',()=>{
 const input=JSON.stringify([middle,ad]);
 const first=G.edit(input,H),second=G.edit(input,P);
 assert(first.changed&&second.changed);
 const hp=G.edit(first.body,P),ph=G.edit(second.body,H);
 assert.equal(hp.reason,'all-removal');assert.equal(ph.reason,'all-removal');
 assert.equal(hp.body,first.body);assert.equal(ph.body,second.body);
 assert.deepEqual(JSON.parse(hp.body),[ad]);assert.deepEqual(JSON.parse(ph.body),[middle]);
});
test('evidence paths can use numeric array positions and null literal but cannot coerce key or boolean',()=>{
 const inpt='{"records":[{"kind":"promo","details":[{"tag":null}],"bits":[false,false]},{"kind":"promo","details":[{"tag":"null"}],"bits":[false,false]},{"kind":"promo","details":{"0":{"tag":null}},"bits":[false,false]},{"kind":"promo","details":[{"tag":null}],"bits":[false,"false"]}]}';
 const C={enabled:true,target:['records'],evidence:[{path:['kind'],value:'promo'},{path:['details',0,'tag'],value:null}],protect:[['bits',0],['bits',1]]};
 const r=G.edit(inpt,C);assert.equal(r.changed,true,r.reason);assert.equal(r.removed,1);
 assert.deepEqual(JSON.parse(r.body).records,JSON.parse(inpt).records.slice(1));
});
test('misleading keys in unknown sibling never cause a removal and decoded forbidden keys poison whole change',()=>{
 const input='{"rows":[{"kind":"demo-promo","placement":"paid-lab","essential":false,"pinned":false},0],"sibling":{"items":[{"kind":"demo-promo","placement":"paid-lab","essential":false,"pinned":false}],"ghost":{"constr\\u0075ctor":1}}}';
 const c=cfg('demo-promo','paid-lab',['rows']);
 const bad=G.edit(input,c);assert.equal(bad.ok,false);assert.equal(bad.body,input);
 const good=input.replace('constr\\u0075ctor','construction');
 const r=G.edit(good,c);assert.equal(r.changed,true);assert.equal(r.removed,1);
 assert(r.body.includes(good.slice(good.indexOf('"sibling"'))));
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
