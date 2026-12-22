'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {parse,match,compare}=require(resolve(process.argv[2]));
const REPORT=[];
const line=(type,domain,policy='DIRECT')=>[type,domain,policy].join(',');
const D='app.example.test';
const E=line('DOMAIN',D),S=line('DOMAIN-SUFFIX',D);
const tested=out=>out&&['supported','known'].includes(out.status);
function known(raw){const a=parse(raw);assert(tested(a),JSON.stringify({raw,result:a}));return a;}
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
const witnessOf=r=>typeof r.witness==='string'?r.witness:r.witness?.domain;
test('native domain membership is whole DNS labels, not a raw string suffix',()=>{
 const ex=known(E),suffix=known(S);
 for(const [name,em,sm] of [
  [D,true,true],['x.'+D,false,true],['x.y.'+D,false,true],
  ['x'+D,false,false],[D+'.malformed.test',false,false],['another.example.test',false,false],
 ]){
  assert.equal(match(ex,name),em,name);assert.equal(match(suffix,name),sm,name);
 }
});
test('comparison witnesses differentiate suffix, exact, policy and root-labeled scope',()=>{
 for(const [a,b] of [
  [E,S],
  [line('DOMAIN',D,'REJECT'),E],
  [line('DOMAIN-SUFFIX','example.test'),S],
  [line('DOMAIN','exact.foo.test'),line('DOMAIN','exact2.foo.test')],
 ]){
  const r=compare(a,b);assert.equal(r.status,'different',JSON.stringify(r));
  const w=witnessOf(r);assert.equal(typeof w,'string');
  const aa=known(a),bb=known(b);const first=match(aa,w),second=match(bb,w);
  assert.equal(typeof first,'boolean');assert.equal(typeof second,'boolean');
  if(a.split(',')[2]===b.split(',')[2])assert.notEqual(first,second,w);
  else assert(first&&second,w);
 }
 assert.equal(compare(E,E).status,'proved-equivalent');
 const implicit=line('DOMAIN',D).slice(0,-7);assert.equal(known(implicit).policy,'DIRECT');
 assert.equal(compare(E,implicit).status,'proved-equivalent');
 assert.equal(compare(S,S).status,'proved-equivalent');
});
test('unsupported syntax cannot be equated even with itself; surrounding rule semantics unknown',()=>{
 const syntax=[
  'IP-CIDR,10.0.0.0/8,REJECT,no-resolve',
  'DOMAIN-WILDCARD,*.example.test,DIRECT',
  'DOMAIN-KEYWORD,example,DIRECT',
  'URL-REGEX,^https://app.example.test,DIRECT',
  'AND,((DOMAIN,app.example.test),(DEST-PORT,443)),DIRECT',
  'FINAL,DIRECT',
  'DOMAIN,app.example.test,DIRECT,force-remote-dns',
  'DOMAIN,app.example.test,Custom',
 ];
 for(const raw of syntax){
  assert(!tested(parse(raw)),raw);
  assert.equal(compare(raw,raw).status,'unknown',raw);
  assert.equal(compare(raw,E).status,'unknown',raw);
 }
});
test('canonical DNS excludes malformed, ambiguous and non-domain inputs for both parser and matcher',()=>{
 const ex=known(E);
 for(const bad of [
  'App.example.test','app.example.test.','https://app.example.test','app.example.test:443',
  '.app.example.test','app..example.test','-app.example.test','app-.example.test',
  'a_b.example.test','食.example.test','a'.repeat(64)+'.example.test',
  'app.example.test\n','127.0.0.1','',
 ]){
  assert.equal(match(ex,bad),null,bad);
  assert(!tested(parse(line('DOMAIN',bad))),bad);
 }
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
