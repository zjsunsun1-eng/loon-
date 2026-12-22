'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const {parseRule,compareRules,patternFromRoutes}=require('./url-rule-proof.cjs');
const branch=String.raw`https://demo\.test/lab/feed`;
const q=String.raw`\?[A-Za-z0-9._~%=&+\-]*`;
const optional='(?:'+q+')?';
const source=(...branches)=>branches.length===1?'^'+branches[0]+'$':'^(?:'+branches.join('|')+')$';
const pick=(query='none',host='demo.test',path='/lab/feed')=>({host,path,query});
test('roundtrip normalized route unions including escaped slash alias',()=>{
 const generated=patternFromRoutes([pick('required'),pick(),pick('none','alpha.test','/')]);
 A.equal(generated.status,'generated');
 A.deepEqual(parseRule(generated.pattern),{status:'supported',routes:[pick('none','alpha.test','/'),pick('optional')]});
 const escaped=generated.pattern.split('/').join(String.raw`\/`);
 A.deepEqual(compareRules(generated.pattern,escaped),{status:'proved-equivalent'});
});
test('symbolic two-query classes, absence witness and empty query witness',()=>{
 A.deepEqual(compareRules(source(branch),source(branch+optional)),{status:'different',witness:'https://demo.test/lab/feed?',before:false,after:true});
 A.deepEqual(compareRules(source(branch+q),source(branch+optional)),{status:'different',witness:'https://demo.test/lab/feed',before:false,after:true});
 A.deepEqual(compareRules(source(branch+q,branch),source(branch+optional)),{status:'proved-equivalent'});
 A.deepEqual(compareRules(source(branch,branch),source(branch)),{status:'proved-equivalent'});
});
test('domain/path correlation and deterministic witness when branches reorder',()=>{
 const a=patternFromRoutes([pick('none','a.test','/l'),pick('none','b.test','/m')]).pattern;
 const b=patternFromRoutes([pick('none','b.test','/l'),pick('none','a.test','/m')]).pattern;
 A.deepEqual(compareRules(a,b),{status:'different',witness:'https://a.test/l',before:true,after:false});
 const one=source(branch);
 const two=patternFromRoutes([pick('none','demo.test','/lab/feed-1')]).pattern;
 A.equal(compareRules(one,two).witness,'https://demo.test/lab/feed');
});
test('unknown unsupported syntax is neither proved nor sampled',()=>{
 for(const s of [
  'https://demo.test/lab/feed','^https://demo.test/lab/feed$',source(branch+'(a)'),
  source(branch+'(?:a|b)'),source(branch+'.*'),source(branch+'(?<name>a)'),
  source(branch+String.raw`\1`),source(branch+'$'),source(branch+'?'),source(branch+'[ab]'),
  source(branch+'\\r'),source(branch+'/'),source(branch+'%2f'),source(branch+'#demo'),
  source(branch.replace('demo','Demo')),source(branch.replace('demo','-demo')),source(branch.replace('demo','demo-')),
  source(branch.replace('demo','user@demo')),source(branch.replace('.test','.test:443')),
  '/'+source(branch)+'/i',source(branch)+'\n'
 ]){
  A.deepEqual(parseRule(s),{status:'unknown',reason:'unsupported-pattern'},s);
  A.equal(compareRules(s,s).status,'unknown',s);
 }
});
test('three query modes exhaustive pairwise truth table',()=>{
 const names=['none','required','optional'], classes=[[true,false],[false,true],[true,true]];
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){
  const x=patternFromRoutes([pick(names[a])]).pattern,y=patternFromRoutes([pick(names[b])]).pattern;
  const diff=classes[a].findIndex((v,i)=>v!==classes[b][i]),r=compareRules(x,y);
  if(diff<0){A.equal(r.status,'proved-equivalent');continue;}
  A.deepEqual(r,{status:'different',witness:'https://demo.test/lab/feed'+(diff?'?':''),before:classes[a][diff],after:classes[b][diff]});
 }
});
test('generation refuses implicit regexp, malformed records and oversized input',()=>{
 let touched=0;const accessor=pick();Object.defineProperty(accessor,'path',{get(){touched++;return '/';}});
 for(const bad of [[],[accessor],[pick('none','test','/')],[pick('none','demo.test','//')],
  [pick('none','demo.test','/a/../../b')],[pick('none','demo.test','/a?b')],[pick('all')],Array(33).fill(pick()),Array(2)])
   A.deepEqual(patternFromRoutes(bad),{status:'unknown',reason:'invalid-routes'});
 A.equal(touched,0);
 A.equal(parseRule('^'+'a'.repeat(9000)+'$').status,'unknown');
 A.equal(parseRule(source(...Array(33).fill(branch))).status,'unknown');
});
test('proof preserves near-domain and path negatives: branches enumerate only exact tuples',()=>{
 const routes=[pick('optional','demo.test','/v1/item'),pick('none','other.test','/v2/item')];
 const generated=patternFromRoutes(routes);
 A.deepEqual(parseRule(generated.pattern).routes,routes);
 for(const r of [pick('none','demo.test.evil.test','/v1/item'),pick('none','demo.test','/v1/item-extra'),pick('none','other.test','/v1/item')]){
  const bigger=patternFromRoutes([...routes,r]).pattern;
  A.deepEqual(compareRules(generated.pattern,bigger),{status:'different',witness:'https://'+r.host+r.path,before:false,after:true});
 }
});
