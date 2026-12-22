'use strict';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const maxUnits=262144,maxDepth=32,maxValues=16384;
const bad=reason=>({status:'rejected',reason});
const dict=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
function scalar(s){
 for(let j=0;j<s.length;j++){
  const c=s.charCodeAt(j);
  if(c>=0xd800&&c<=0xdbff){
   const d=s.charCodeAt(++j);
   if(!(d>=0xdc00&&d<=0xdfff))return false;
  }else if(c>=0xdc00&&c<=0xdfff)return false;
 }
 return true;
}
function preflight(text){
 if(typeof text!=='string')return bad('invalid-json');
 if(text.length>maxUnits)return bad('resource-limit');
 let i=0,count=0;
 const fail=(reason='invalid-json')=>{throw new Error(reason);};
 const nums=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
 function ws(){while(text[i]===' '||text[i]==='\t'||text[i]==='\r'||text[i]==='\n')i++;}
 function string(){
  const from=i++;
  while(i<text.length){
   const c=text[i++];
   if(c==='"'){
    let v;
    try{v=JSON.parse(text.slice(from,i));}catch{fail();}
    if(!scalar(v))fail('unsupported-string');
    return v;
   }
   if(c==='\\')i++;
  }
  fail();
 }
 function read(depth){
  if(depth>maxDepth||++count>maxValues)fail('resource-limit');
  ws();const c=text[i];
  if(c==='{'){
   i++;ws();const keys=new Set();
   if(text[i]==='}'){i++;return;}
   for(;;){
    if(text[i]!=='"')fail();
    const k=string();if(keys.has(k))fail('duplicate-key');
    keys.add(k);ws();if(text[i++]!==':')fail();read(depth+1);ws();
    const end=text[i++];if(end==='}')return;if(end!==',')fail();ws();
   }
  }
  if(c==='['){
   i++;ws();if(text[i]===']'){i++;return;}
   for(;;){
    read(depth+1);ws();const end=text[i++];if(end===']')return;if(end!==',')fail();
   }
  }
  if(c==='"'){string();return;}
  for(const s of ['true','false','null']){
   if(text.startsWith(s,i)){i+=s.length;return;}
  }
  nums.lastIndex=i;
  const n=nums.exec(text);
  if(!n)fail();
  i=nums.lastIndex;
  if(/[.eE]/.test(n[0])||n[0]==='-0'||!Number.isSafeInteger(Number(n[0])))fail('unsupported-number');
 }
 try{
  read(0);ws();if(i!==text.length)fail();
  return {status:'ok',value:JSON.parse(text)};
 }catch(e){return bad(['invalid-json','duplicate-key','unsupported-number','unsupported-string','resource-limit'].includes(e.message)?e.message:'invalid-json');}
}
function opts(o){
 if(!dict(o)||![Object.prototype,null].includes(Object.getPrototypeOf(o)))return null;
 const out={promo:false,hint:false};
 for(const k of Reflect.ownKeys(o)){
  if(k!=='promo'&&k!=='hint')return null;
  const p=Object.getOwnPropertyDescriptor(o,k);
  if(!p||!own(p,'value')||typeof p.value!=='boolean')return null;
  out[k]=p.value;
 }
 return out;
}
function filterDisplay(text,options={}){
 const unchanged=reason=>({status:'unchanged',text,reason});
 const o=opts(options);
 if(!o)return unchanged('invalid-options');
 const parsed=preflight(text);
 if(parsed.status!=='ok')return unchanged(parsed.reason);
 const v=parsed.value;
 if(!dict(v)||!own(v,'items')||!Array.isArray(v.items))return unchanged('no-change');
 const kept=v.items.filter(x=>!dict(x)||!own(x,'kind')||!own(x,'marker')||
  !((o.promo&&x.kind==='promo'&&x.marker==='demo-ad')||(o.hint&&x.kind==='hint'&&x.marker==='demo-hint')));
 if(v.items.length===kept.length)return unchanged('no-change');
 v.items=kept;
 return {status:'changed',text:JSON.stringify(v)};
}
module.exports={filterDisplay,preflight};
