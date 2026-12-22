'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {resolve}=require('node:path');
const {execFileSync,spawnSync}=require('node:child_process');
const {filterDisplay,preflight}=require(resolve(process.argv[2]));
const jq=resolve(process.argv[3]);
const REPORT=[];
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const promo=(id)=>({id,kind:'promo',marker:'demo-ad',extra:{p:'正常🙂'}});
const hint=(id)=>({id,kind:'hint',marker:'demo-hint'});
function no(t,opt,reason){
 const r=filterDisplay(t,opt);assert.equal(r.status,'unchanged',r.reason);assert.equal(r.text,t);if(reason)assert.equal(r.reason,reason);
}
function yes(t,opt,expected){
 const r=filterDisplay(t,opt);
 assert.equal(r.status,'changed',r.reason);
 assert.deepEqual(JSON.parse(r.text),expected);
 const x=spawnSync('jq',['-c','--argjson','promo',JSON.stringify(opt.promo),'--argjson','hint',JSON.stringify(opt.hint),'-f',jq],{input:t,encoding:'utf8'});
 assert.equal(x.status,0,x.stderr);
 assert.deepEqual(JSON.parse(x.stdout),expected);
 return r.text;
}
test('all four flags with separated root marker scope, normal lookalikes, unknown fields and stable survivor order',()=>{
 const items=[
  promo(1),{id:2,kind:'promo',marker:'not-demo-ad'},
  {id:3,kind:'normal',marker:'demo-ad'},hint(4),null,
  {id:5,content:promo(500)},[promo(200)],{id:6,kind:['promo'],marker:'demo-ad'},
  {id:7,kind:'Hint',marker:'demo-hint'},hint(8),promo(9),
 ];
 const body={items,container:{items:[hint(80),promo(81)]},special:'括号 } \" hello 😀',totals:{value:9007199254740991}};
 const source='  '+JSON.stringify(body,null,2)+'\n\n';
 for(const p of [false,true])for(const h of [false,true]){
  const options={promo:p,hint:h};
  if(!p&&!h){no(source,options,'no-change');continue;}
  const remove=new Set([...(p?[0,10]:[]),...(h?[3,9]:[])]);
  const expected={...body,items:items.filter((_,i)=>!remove.has(i))};
  const changed=yes(source,options,expected);
  no(changed,options,'no-change');
 }
});
test('escaping decodes markers exactly, without matching a visually similar or nested token',()=>{
 const source='{"items":[{"kind":"pr\\u006fmo","marker":"demo-ad","preserve":17},{"kind":"promo","marker":"demo-\\u0061d𐀀"},{"kind":"promo","nested":{"marker":"demo-ad"}}],"keep":"\\uD83D\\uDE00"}';
 yes(source,{promo:true,hint:false},{items:[{kind:'promo',marker:'demo-ad𐀀'},{kind:'promo',nested:{marker:'demo-ad'}}],keep:'😀'});
});
test('missing/non-array/scalar roots and no actual fields keep byte-exact original',()=>{
 for(const s of [' null\n','[]\n','  {"items":null} ','{"items":{}}','{"items":"[]"}','{"other":[{"kind":"promo","marker":"demo-ad"}]}',' \n{"items":[]}\n']){
  no(s,{promo:true,hint:true},'no-change');
 }
});
test('strict decoded duplicate keys and excluded numbers/text reject before any CLI invocation',()=>{
 const guard='{"kind":"promo","marker":"demo-ad"}';
 const tpl=x=>' {"items":['+guard+'],"outside":'+x+'}\n';
 const rejects=[
  [tpl('{"code":1,"c\\u006fde":2}'),'duplicate-key'],
  ['{"items":['+guard+'],"\\u0069tems":[]}','duplicate-key'],
  [tpl('9007199254740992'),'unsupported-number'],
  [tpl('-9007199254740992'),'unsupported-number'],
  [tpl('1.0'),'unsupported-number'],
  [tpl('1e0'),'unsupported-number'],
  [tpl('-0'),'unsupported-number'],
  [tpl('1e300'),'unsupported-number'],
  [tpl('"\\uD800"'),'unsupported-string'],
  [tpl('"\\uDC01"'),'unsupported-string'],
  [tpl('{"\\uD800":0}'),'unsupported-string'],
  [tpl('"'+String.fromCharCode(0xdfff)+'"'),'unsupported-string'],
  [tpl('true false'),'invalid-json'],
  [tpl('[1,]'),'invalid-json'],
 ];
 for(const [s,why] of rejects){assert.deepEqual(preflight(s),{status:'rejected',reason:why});no(s,{promo:true,hint:true},why);}
});
test('capacity limits are conservative: exact root size allowed; overflow/depth/value count fail raw',()=>{
 const base='{"items":[{"kind":"promo","marker":"demo-ad"}]}';
 const edge=base+' '.repeat(262144-base.length);
 assert.equal(preflight(edge).status,'ok');
 assert.equal(filterDisplay(edge,{promo:true}).status,'changed');
 for(const s of [edge+' ', '{"items":[],"x":'+'['.repeat(40)+'0'+']'.repeat(40)+'}', '{"items":[],"x":['+Array(17000).fill('0').join(',')+']}']){
  assert.deepEqual(preflight(s),{status:'rejected',reason:'resource-limit'});no(s,{promo:true,hint:true},'resource-limit');
 }
});
test('flags absent use false; wrong typed or unrelated options do not trigger filters',()=>{
 const source=JSON.stringify({items:[promo(1),hint(2),{id:3}]});
 no(source,undefined,'no-change');no(source,{},'no-change');
 for(const opts of [{promo:'true'},{promo:1},{hint:null},{promo:true,unrelated:true},null,[]])no(source,opts,'invalid-options');
 yes(source,{promo:false,hint:true},{items:[promo(1),{id:3}]});
 yes(JSON.stringify({items:[promo(1),hint(2)]}),{promo:true,hint:true},{items:[]});
});
test('deterministic varied unseen safe fixtures hold independent property for both engines',()=>{
 let z=487639;
 const next=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z;};
 for(let k=0;k<20;k++){
  const doc={items:[],unknown:{list:[k,k+1,'多🙂'],total:9007199254740991-k}};
  const survivors=[];
  const opt={promo:k%2===0,hint:(k>>1)%2===0};
  let del=0;
  for(let i=0;i<24;i++){
   const draw=next()%7;
   const a=draw===0?promo(i):draw===1?hint(i):draw===2?{...promo(i),marker:'x-demo-ad'}:draw===3?null:draw===4?{kind:'promo',marker:'demo-ad ',id:i}:draw===5?{marker:'demo-ad',id:i}:i;
   doc.items.push(a);
   if((draw===0&&opt.promo)||(draw===1&&opt.hint))del++;else survivors.push(a);
  }
  const source=' \t'+JSON.stringify(doc)+'\n';
  if(del)yes(source,opt,{...doc,items:survivors});else no(source,opt,'no-change');
 }
});
console.log(JSON.stringify({node:process.version,jq:execFileSync('jq',['--version'],{encoding:'utf8'}).trim(),REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
