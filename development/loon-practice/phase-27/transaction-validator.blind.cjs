'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {createValidator,validateLegacy}=require(resolve(process.argv[2]));
const {scanJSON,nodeAt}=require(resolve(process.argv[3]));
const mod=require(resolve(process.argv[4])),{edit}=mod.GuardedDisplay??mod;
const REPORT=[];
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const selector={enabled:true,evidence:[{path:['kind'],value:'demo-promo'},{path:['placement'],value:'lab-paid'}],protect:[['pinned'],['essential']]};
const identify=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&['kind','placement','pinned','essential'].every(k=>Object.hasOwn(x,k))&&x.kind==='demo-promo'&&x.placement==='lab-paid'&&x.essential===false&&x.pinned===false;
const opt={scanJSON,nodeAt,identify};
const P='{"kind":"demo-promo","placement":"lab-paid","pinned":false,"essential":false}';
const protectedCard='{"kind":"demo-promo","placement":"lab-paid","pinned":true,"essential":false,"z":0}';
const survivor='{"key":"读者🙂","id":9223372036854775807,"ratio":0.0100,"exponent":1e400,"zero":-0,"encoded":"\\u263A"}';
const F=['deck',0,'cards'], S=['deck',1,'cards'];
const text=' \n {"top":4.123e+120, "deck":[{"cards":['+P+', '+survivor+', '+P+']},{"cards":['+protectedCard+', '+P+']}],"unrelated":{"cards":['+P+']}} \n';
const editAt=(src,target)=>edit(src,{...selector,target});
function valid(v,b,result,target){assert.equal(v.validate(b,result,target),true);}
function invalid(v,b,result,target){assert.equal(v.validate(b,result,target),false);assert.equal(v.isComplete(),false);}
test('disjoint edits in both orders retain exact prior offsets, raw numerics and non-target bytes',()=>{
 for(const paths of [[F,S],[S,F]]){
  const check=createValidator(text,paths,opt);assert.equal(check.isComplete(),false);
  let body=text;
  for(const target of paths){
   const r=editAt(body,target);assert(r.changed);assert(r.body.includes(survivor));
   valid(check,body,r,target);assert.equal(validateLegacy(body,r,target,opt),true);
   body=r.body;
  }
  assert(check.isComplete());assert(body.includes('"unrelated":{"cards":['+P+']}'));assert(body.includes(protectedCard));
 }
});
test('maliciously altered candidate cannot reorder, change number/string lexemes or outer siblings',()=>{
 const src='{"cards":['+P+','+survivor+',{"other":"ok","v":10}],"tail":true}';
 const path=['cards'], result=editAt(src,path);assert(result.changed);
 const altered=[
  result.body.replace('9223372036854775807','9223372036854775806'),
  result.body.replace('0.0100','0.01'),
  result.body.replace('-0','0'),
  result.body.replace('\\u263A','☺'),
  result.body.replace('"tail":true','"tail":false'),
  result.body.replace(survivor+',{"other":"ok","v":10}','{"other":"ok","v":10},'+survivor),
 ];
 for(const body of altered){
  assert.notEqual(body,result.body);
  let candidate={...result,body};
  invalid(createValidator(src,[path],opt),src,candidate,path);
  assert.equal(validateLegacy(src,candidate,path,opt),false);
 }
});
test('tampered deletion count, false no-op and stale/reordered processing poison transaction',()=>{
 const result=editAt(text,F);assert(result.changed);
 for(const faux of [{...result,removed:0},{...result,changed:false},{...result,body:text}]){
  invalid(createValidator(text,[F,S],opt),text,faux,F);
 }
 const v=createValidator(text,[F,S],opt);
 invalid(v,text,editAt(text,S),S);invalid(v,text,result,F);
 const q=createValidator(text,[F,S],opt);
 valid(q,text,result,F);invalid(q,text,editAt(text,S),S);
});
test('overlapping paths and repeated target require full independent proof but still complete',()=>{
 const src=' {"sections":[{"kind":"ordinary","items":['+P+','+survivor+']},'+P+'],"other":[1e400]} ';
 const a=['sections'], b=['sections',0,'items'], seq=[a,b,b];
 const v=createValidator(src,seq,opt);let prior=src;
 for(const [i,p] of seq.entries()){
  const next=editAt(prior,p);assert.equal(next.changed,i<2);
  valid(v,prior,next,p);prior=next.body;
 }
 assert.equal(v.isComplete(),true);
 assert(prior.includes(survivor)&&prior.includes('[1e400]'));
});
test('genuine no-hit and candidate structural no-op classified conservatively',()=>{
 const nohit=' {"items":['+survivor+'],"outer":null} ';
 const path=['items'], r=editAt(nohit,path);assert(!r.changed);
 const v=createValidator(nohit,[path],opt);valid(v,nohit,r,path);
 assert(v.isComplete());
 const removeAll='{"items":['+P+']}';
 const c=editAt(removeAll,path);assert(!c.changed);
 invalid(createValidator(removeAll,[path],opt),removeAll,c,path);
 assert.equal(validateLegacy(removeAll,c,path,opt),false);
 const missing='{"other":[1]}';const m=editAt(missing,path);assert(!m.changed);
 invalid(createValidator(missing,[path],opt),missing,m,path);
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
