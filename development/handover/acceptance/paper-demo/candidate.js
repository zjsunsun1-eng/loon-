// SYNTHETIC-ONLY; P13 core adapted for a conservative no-Buffer byte cap. No network calls.
(function(){
'use strict';
// Standalone Node research primitives; never a Loon script or network adapter.
const DEFAULT=Object.freeze({bytes:512*1024,depth:32,nodes:16384,path:10,array:4096});
const FORBIDDEN=new Set(['__proto__','constructor','prototype']);
const KEY=/^[A-Za-z_][A-Za-z0-9_-]{0,63}$/;
const plain=x=>x!==null&&typeof x==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
function read(o,k){
 const d=Object.getOwnPropertyDescriptor(o,k);
 return d&&Object.hasOwn(d,'value')?d.value:undefined;
}
function ownData(o,k){const d=Object.getOwnPropertyDescriptor(o,k);return Boolean(d&&Object.hasOwn(d,'value'));}
const safeKey=k=>typeof k==='string'&&KEY.test(k)&&!FORBIDDEN.has(k);
function parseFlags(defaults,value){
 try{
  if(!plain(defaults)||!plain(value))return null;
  const keys=Reflect.ownKeys(defaults),specified=Reflect.ownKeys(value),out=Object.create(null);
  if(keys.length>64||keys.some(k=>!safeKey(k)||typeof read(defaults,k)!=='boolean'))return null;
  if(specified.some(k=>!keys.includes(k)||typeof read(value,k)!=='boolean'))return null;
  for(const k of keys)out[k]=ownData(value,k)?read(value,k):read(defaults,k);
  return Object.freeze(out);
 }catch{return null;}
}
function pathOK(path,limit=DEFAULT.path){
 return Array.isArray(path)&&path.length>0&&path.length<=limit&&
  Array.from({length:path.length},(_,i)=>read(path,i)).every(v=>safeKey(v)||(Number.isSafeInteger(v)&&v>=0));
}
function at(obj,path){
 if(!pathOK(path))return undefined;
 for(let i=0;i<path.length;i++){
  const k=read(path,i);
  if(!plain(obj)&&!Array.isArray(obj))return undefined;
  if(Array.isArray(obj)!==(typeof k==='number'))return undefined;
  obj=read(obj,k);
 }
 return obj;
}
function scanJSON(source){
 const lim=DEFAULT;
 if(typeof source!=='string'||source.length>lim.bytes||source.length*3>lim.bytes)throw Error('size');
 const tok=/true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
 let i=0,total=0;
 const bad=()=>{throw Error('unsupported JSON');};
 function ws(){while(source[i]===' '||source[i]==='\r'||source[i]==='\n'||source[i]==='\t')i++;}
 function str(){
  const from=i++;
  while(i<source.length){
   const ch=source[i++];
   if(ch==='"')return JSON.parse(source.slice(from,i));
   if(ch==='\\')i++; // JSON.parse validates the complete string escape grammar.
  }
  bad();
 }
 function node(depth){
  ws();if(++total>lim.nodes||depth>lim.depth)bad();
  const start=i,c=source[i];
  if(c==='"'){str();return {start,end:i};}
  if(c==='['){
   const entries=[];i++;ws();
   if(source[i]!==']')for(;;){
    if(entries.length===lim.array)bad();
    entries.push(node(depth+1));ws();
    if(source[i++]!==','){i--;break;}
   }
   if(source[i++]!==']')bad();
   return {start,end:i,entries};
  }
  if(c==='{'){
   const fields=new Map();i++;ws();
   if(source[i]!=='}')for(;;){
    if(source[i]!=='"')bad();
    const k=str();if(fields.has(k)||FORBIDDEN.has(k))bad();ws();if(source[i++]!==':')bad();
    fields.set(k,node(depth+1));ws();
    if(source[i++]!==','){i--;break;}
    ws();
   }
   if(source[i++]!=='}')bad();
   return {start,end:i,fields};
  }
  tok.lastIndex=i;const v=tok.exec(source);
  if(!v)bad();i=tok.lastIndex;return {start,end:i};
 }
 const root=node(0);ws();if(i!==source.length)bad();return root;
}
function nodeAt(root,path){
 for(const k of path){
  root=typeof k==='number'?root?.entries?.[k]:root?.fields?.get(k);
  if(!root)return null;
 }
 return root;
}
function inspectAdapter(adapter){
 if(!plain(adapter))return null;
 const a=Object.create(null);
 for(const k of ['items','evidence','kind','issuer','protect']){
  const p=read(adapter,k);if(!pathOK(p))return null;
  // Copy already validated numeric slots/properties; accessor-based paths stay invalid.
  a[k]=Array.from({length:p.length},(_,i)=>read(p,i));
 }
 const valid=text=>typeof text==='string'&&text.length>=1&&text.length<=64;
 for(const k of ['evidenceValue','kindValue','issuerValue']){
  const v=read(adapter,k);if(!valid(v))return null;a[k]=v;
 }
 if(new Set(['evidence','kind','issuer','protect'].map(k=>JSON.stringify(a[k]))).size!==4)return null;
 return a;
}
function promotional(row,a){
 // Source/marker/type are supplied by a trusted lab adapter; confirmation requires all four fields.
 return plain(row)&&a!==null&&at(row,a.evidence)===a.evidenceValue&&at(row,a.kind)===a.kindValue&&
        at(row,a.issuer)===a.issuerValue&&at(row,a.protect)===false;
}
function editList(source,items,identify){
 const pass=reason=>({body:source,removed:0,reason});
 try{
  if(!pathOK(items)||typeof identify!=='function')return pass('adapter');
  const root=scanJSON(source),target=nodeAt(root,Array.from({length:items.length},(_,i)=>read(items,i)));
  if(!target?.entries)return pass('shape');
  const rows=target.entries, kept=[];
  for(const r of rows)if(identify(JSON.parse(source.slice(r.start,r.end)))!==true)kept.push(r);
  if(!kept.length||kept.length===rows.length)return pass('unmodified');
  const before=source.slice(0,target.start+1), after=source.slice(target.end-1);
  const inner=kept.map(r=>source.slice(r.start,r.end)).join(',');
  const body=before+inner+after;
  scanJSON(body);
  return {body,removed:rows.length-kept.length,reason:'explicit-promo'};
 }catch{return pass('invalid');}
}
function filterBody(source,rawFlags,adapter){
 const pass=reason=>({body:source,removed:0,reason});
 try{
  if(parseFlags({hidePromo:false},rawFlags)?.hidePromo!==true)return pass('off');
  const a=inspectAdapter(adapter);if(!a)return pass('adapter');
  return editList(source,a.items,row=>promotional(row,a));
 }catch{return pass('invalid');}
}

const route=/^https:\/\/api\.paper-demo\.invalid\/v1\/shelf$/;
const adapter={items:['data','cards'],evidence:['commercial'],evidenceValue:'paid',kind:['kind'],kindValue:'promotion',issuer:['source'],issuerValue:'ad-platform-fixture',protect:['protected']};
function headers(value){
 if(!value || typeof value!=='object')return null;
 const result=Object.create(null);
 for(const k of Object.keys(value)){
  const key=k.toLowerCase(); if(Object.hasOwn(result,key)||typeof value[k]!=='string')return null; result[key]=value[k];
 }
 return result;
}
function run(req,res,args){
 if(args?.hide_demo!==true && args?.hide_demo!=='true')return {};
 if(req?.method!=='GET'||!route.test(req?.url)||Number(res?.status??res?.statusCode)!==200)return {};
 const rh=headers(req.headers), h=headers(res.headers);
 if(!rh||!h||['range','if-range','if-none-match','if-modified-since','if-match','if-unmodified-since'].some(k=>Object.hasOwn(rh,k)))return {};
 // Unknown header contracts fail open. Never touch signed or encoded data.
 const permitted=['content-type','content-encoding','content-length','cache-control'];
 if(Object.keys(h).some(k=>!permitted.includes(k)))return {};
 if(!/^application\/json(?:;\s*charset=utf-8)?$/i.test(h['content-type']||'')||h['content-encoding']&&h['content-encoding'].toLowerCase()!=='identity')return {};
 // No rewriting content-length headers: restrict fixture contract to absent header.
 if(Object.hasOwn(h,'content-length')||h['cache-control']!=='no-store')return {};
 const r=filterBody(res.body,{hidePromo:true},adapter);
 return r.removed?{body:r.body}:{};
}
try { $done(run($request,$response,$argument)); } catch (_) {$done({});}

})();
