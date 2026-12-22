'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {parseRule,compareRules,patternFromRoutes}=require(resolve(process.argv[2]));
const REPORT=[];
const NO={status:'unknown',reason:'unsupported-pattern'};
const EQ={status:'proved-equivalent'};
const NEED=String.raw`\?[A-Za-z0-9._~%=&+\-]*`;
const MAY='(?:'+NEED+')?';
const stem=(host,path)=>'https://'+host.replaceAll('.','\\.')+path;
const route=(host,path,query)=>({host,path,query});
const lit=(h,p,q='none')=>stem(h,p)+(q==='optional'?MAY:q==='required'?NEED:'');
const anchor=(...p)=>p.length===1?'^'+p[0]+'$':'^(?:'+p.join('|')+')$';
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
function diff(a,b,witness,before,after){
 assert.deepEqual(compareRules(a,b),{status:'different',witness,before,after});
}
test('lexically different branch order, duplicate branches, and singleton optional vs union prove equal',()=>{
 const a=lit('ops.demo.test','/lab/first'), b=lit('demo.test','/lab/other','optional');
 const x=lit('demo.test','/lab/other'), y=lit('demo.test','/lab/other','required');
 assert.deepEqual(compareRules(anchor(a,b),anchor(y,a,x,y,a)),EQ);
 const escaped=anchor(a,b).replaceAll('/','\\/');assert.deepEqual(compareRules(escaped,anchor(a,b)),EQ);
 assert.deepEqual(parseRule(anchor(y,a,x,y,a)),{status:'supported',routes:[route('demo.test','/lab/other','optional'),route('ops.demo.test','/lab/first','none')]});
});
test('query-only expansion and contraction carry exact concrete valid witnesses',()=>{
 const h='demo.test',p='/lab/alpha';
 const n=anchor(lit(h,p)),r=anchor(lit(h,p,'required')),o=anchor(lit(h,p,'optional'));
 diff(n,o,'https://demo.test/lab/alpha?',false,true);
 diff(o,n,'https://demo.test/lab/alpha?',true,false);
 diff(r,o,'https://demo.test/lab/alpha',false,true);
 diff(o,r,'https://demo.test/lab/alpha',true,false);
 diff(n,r,'https://demo.test/lab/alpha',true,false);
});
test('adjacent path, host, root and lexicographic witness ordering stay exact',()=>{
 const h='lab.demo.test';
 const before=anchor(lit(h,'/lab/a'),lit('demo.test','/','required'),lit('test.demo','/alpha','optional'));
 const after=anchor(lit(h,'/lab/aa'),lit('demo.test','/'),lit('test.demo','/alpha','optional'));
 diff(before,after,'https://demo.test/',false,true);
 diff(anchor(lit(h,'/a')),anchor(lit(h,'/a/a')),'https://lab.demo.test/a',true,false);
 diff(anchor(lit(h,'/a')),anchor(lit('lab2.demo.test','/a')),'https://lab.demo.test/a',true,false);
});
test('strict unsupported constructs remain unknown against both supported and identical unsupported source',()=>{
 const safe=anchor(lit('demo.test','/lab/a'));
 for(const suspicious of [
  '^https://demo.test/lab/a$','^https://demo\\.test/lab/a','$','^https://demo\\.test/lab/a.*$',
  '^http://demo\\.test/lab/a$','^https://DEMO\\.test/lab/a$','^https://demo\\.test:443/lab/a$',
  '^https://demo\\.test/lab/a/$','^https://demo\\.test/lab/%61$','^https://demo\\.test/lab/(a+)+$',
  '^https://demo\\.test/lab/(a)\\1$','^https://demo\\.test/lab/(?=a)a$',
  '^https://demo\\.test/lab/a|https://demo\\.test/lab/b$','/^https://demo\\.test/lab/a$/i',
  '^https://demo\\.test/lab/a\\?.*$','^https://demo\\.test/lab/a(?:(?:x|y))$',
 ]){
  assert.deepEqual(parseRule(suspicious),NO,suspicious);
  assert.deepEqual(compareRules(safe,suspicious),NO,suspicious);
  assert.deepEqual(compareRules(suspicious,suspicious),NO,suspicious);
 }
});
test('generate a deterministic supported normal form and preserve prefix pairs without widening',()=>{
 const h='e-a.f.b2.demo.test', p='/x-y/a1';
 const mixed=[route(h,p,'required'),route(h,p,'none'),route(h,p+'0','none'),route(h,p,'none'),route('demo.test','/','optional')];
 const an=patternFromRoutes(mixed),alt=patternFromRoutes([...mixed].reverse());
 assert.equal(an.status,'generated');assert.deepEqual(an,alt);
 const oracle=anchor(lit('demo.test','/','optional'),lit(h,p,'optional'),lit(h,p+'0'));
 assert.deepEqual(compareRules(an.pattern,oracle),EQ);
 diff(an.pattern,anchor(lit('demo.test','/','optional'),lit(h,p,'optional')),'https://'+h+p+'0',true,false);
});
test('caps exact and over, reject malformed route fields rather than assume equivalence',()=>{
 const h='a'.repeat(24)+'.test',p='/'+Array(8).fill('a'.repeat(24)).join('/');
 assert.equal(parseRule(anchor(lit(h,p))).status,'supported');
 for(const x of [
  lit('a'.repeat(25)+'.test','/a'),lit('x.test','/'+Array(9).fill('a').join('/')),lit('test','/a'),
  lit('a.b.c.d.e.f.g','/a'),lit('-bad.test','/a'),lit('bad-.test','/a'),lit('demo.test','/'+('a'.repeat(25))),
 ])assert.deepEqual(parseRule(anchor(x)),NO,x);
 const branches=Array.from({length:32},(_,i)=>lit('demo.test','/lab/k'+i));
 assert.equal(parseRule(anchor(...branches)).status,'supported');
 assert.deepEqual(parseRule(anchor(...branches,lit('demo.test','/lab/k32'))),NO);
 for(const routes of [[],[route('demo.test','/a','always')],[route('demo.test','/a/','none')],[route('Demo.test','/a','none')],[route('demo.test',null,'none')]]){
  assert.deepEqual(patternFromRoutes(routes),{status:'unknown',reason:'invalid-routes'});
 }
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
