'use strict';
// Offline normalized declarations, never parse or evaluate arbitrary Loon regex.
const FLOORS=Object.freeze({'argument-basic':733,'rewrite-v2':978,'script-v2':983,'script-gzip':988});
const ID=/^[a-z][a-z0-9_-]{0,63}$/i;
const LIMIT=256,MAX_REPORT=256;
function plain(x){return !!x&&typeof x==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(x));}
function own(x,k){const d=Object.getOwnPropertyDescriptor(x,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;}
function norm(r){
 if(!plain(r))return;
 const id=own(r,'id'),phase=own(r,'phase'),role=own(r,'role'),route=own(r,'route'),features=own(r,'features')??[],flags=own(r,'flags')??{};
 if(typeof id!=='string'||!ID.test(id)||!['request','response'].includes(phase)||!['header','body','terminal','script'].includes(role)||
   (role==='terminal'&&phase!=='request')||!plain(route)||!Array.isArray(features)||features.length>12||!plain(flags))return;
 const kind=own(route,'kind'),value=own(route,'value');
 if(!['literal-path','opaque'].includes(kind))return;
 if(kind==='literal-path'){
  if(typeof value!=='string'||value.length>240||!/^https:\/\/[a-z0-9.-]+\/[A-Za-z0-9._~/-]*$/.test(value))return;
  const url=new URL(value);
  if(url.href!==value || !url.hostname.includes('.') || url.hostname.endsWith('.'))return;
 }
 const f=Object.create(null);
 for(const k of Reflect.ownKeys(flags)){ const v=own(flags,k);if(typeof k!=='string'||!ID.test(k)||typeof v!=='boolean'||k==='__proto__'||k==='constructor'||k==='prototype')return;f[k]=v; }
 if(Object.keys(f).length>16)return;
 const ff=[];for(let i=0;i<features.length;i++){const n=own(features,i);if(typeof n!=='string'||!ID.test(n))return;ff.push(n);}
 return {id,phase,role,roleIsTerminal:role==='terminal',kind,value,flags:f,features:ff};
}
function reason(a,b){
 if(Object.keys(a.flags).some(k=>Object.hasOwn(b.flags,k)&&b.flags[k]!==a.flags[k]))return;
 const aborted=a.roleIsTerminal||b.roleIsTerminal;
 if(!aborted&&(a.phase!==b.phase||a.role==='header'||b.role==='header'))return;
 if(a.kind!=='literal-path'||b.kind!=='literal-path')return 'route-overlap-unknown';
 if(a.value!==b.value)return;
 if(aborted)return 'request-terminal-short-circuit';
 if(a.role==='script'&&b.role==='script')return 'first-complete-script';
 if([a.role,b.role].includes('body')&&[a.role,b.role].includes('script'))return 'body-rewrite-can-suppress-script';
 if(a.role==='body'&&b.role==='body')return 'body-actions-order-sensitive';
}
function inspect(entries,options={}){
 const report={status:'invalid',findings:[],truncated:false};
 try{
  if(!plain(options)||!Array.isArray(entries)||entries.length>LIMIT)return report;
  const build=own(options,'build'), activeFlags=own(options,'activeFlags'),completeRules=own(options,'completeRules')===true;
  const rules=[],ids=new Set();
  for(let i=0;i<entries.length;i++){const r=norm(own(entries,i));if(!r||ids.has(r.id))return report;ids.add(r.id);rules.push(r);}
  if(activeFlags!=null&&(!plain(activeFlags)||Reflect.ownKeys(activeFlags).length>LIMIT||
    Reflect.ownKeys(activeFlags).some(k=>typeof k!=='string'||!ID.test(k)||typeof own(activeFlags,k)!=='boolean')))return report;
  report.status=completeRules?'analyzed-declared-only':'partial-metadata';
  const r=rules.filter(x=>!activeFlags||!Object.keys(x.flags).some(k=>Object.hasOwn(activeFlags,k)&&own(activeFlags,k)!==x.flags[k]));
  const add=x=>{if(report.findings.length<MAX_REPORT)report.findings.push(x);else report.truncated=true;};
  for(const q of r)for(const feat of new Set(q.features)){
   const floor=Object.hasOwn(FLOORS,feat)?FLOORS[feat]:null;
   const reason=floor===null?'feature-unverified':!(Number.isSafeInteger(build)&&build>0)?'explicit-build-needed':build<floor?'below-documented-build':null;
   if(reason)add({ids:[q.id],feature:feat,reason});
  }
  outer:for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){
   const code=reason(r[i],r[j]);if(code)add({ids:[r[i].id,r[j].id],reason:code});
   if(report.truncated)break outer;
  }
  return report;
 }catch{return {status:'invalid',findings:[],truncated:false};}
}
module.exports={inspect,FLOORS,LIMIT};
