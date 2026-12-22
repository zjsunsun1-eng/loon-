'use strict';
const LIMITS=Object.freeze({textBytes:262144,entries:4096,routes:64,urlChars:2048});
const HOST='demo.test', PREFIX='https://demo.test';
const ID=/^[a-z][a-z0-9-]{0,31}$(?![\s\S])/;
const PATH=/^\/lab\/[a-z0-9-]{1,64}$(?![\s\S])/;
const isBox=(v)=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const isMethod=m=>m==='GET'||m==='POST';
const own=(o,k)=>Object.hasOwn(o,k)?o[k]:undefined;
function config(o){
  if(!isBox(o)||!Array.isArray(o.routes)||o.routes.length>LIMITS.routes||typeof o.expected!=='string')return null;
  const all=[], ids=new Set(), byKey=new Map();
  for(const value of o.routes){
    if(!isBox(value))return null;
    const {id,host,path,method,kind,enabled}=value;
    if(typeof id!=='string'||!ID.test(id)||ids.has(id)||host!==HOST||
      typeof path!=='string'||!PATH.test(path)||!isMethod(method)||
      (kind!=='rewrite'&&kind!=='script')||typeof enabled!=='boolean')return null;
    const item={id,matched:0,selected:0,conflicted:0};
    const key=method+' '+path;
    const group=byKey.get(key)||{all:[],on:[]};
    group.all.push(item);
    if(enabled)group.on.push(item);
    byKey.set(key,group);ids.add(id);all.push(item);
  }
  return ids.has(o.expected)?{all,byKey,expected:o.expected}:null;
}
const bad=reason=>({status:'unavailable',reason});
function diagnoseHar(text,options){
  const c=config(options);
  if(!c)return bad('invalid-config');
  if(typeof text!=='string'||text.length>LIMITS.textBytes||Buffer.byteLength(text)>LIMITS.textBytes)return bad('text-limit');
  let root;
  try{root=JSON.parse(text);}catch{return bad('invalid-json');}
  if(!isBox(root))return bad('invalid-har');
  const log=own(root,'log');
  if(!isBox(log))return bad('invalid-har');
  const entries=own(log,'entries');
  if(!Array.isArray(entries))return bad('invalid-har');
  if(entries.length>LIMITS.entries)return bad('entry-limit');
  let outOfScope=0,malformed=0,unmatched=0;
  for(const e of entries){
    const req=isBox(e)?own(e,'request'):null;
    const res=isBox(e)?own(e,'response'):null;
    if(!isBox(req)||!isBox(res)){malformed++;continue;}
    const url=own(req,'url'),method=own(req,'method'),status=own(res,'status');
    if(typeof url!=='string'||url.length>LIMITS.urlChars||typeof method!=='string'||
      !Number.isInteger(status)||status<100||status>599){malformed++;continue;}
    if(!isMethod(method)||!url.startsWith(PREFIX+'/')||/[#\u0000-\u0020\u007f]/.test(url)){
      outOfScope++;continue;
    }
    const q=url.indexOf('?');
    const path=url.slice(PREFIX.length,q<0?url.length:q);
    if(!PATH.test(path)){outOfScope++;continue;}
    const g=c.byKey.get(method+' '+path);
    if(g)for(const r of g.all)r.matched++;
    if(!g||g.on.length===0){unmatched++;continue;}
    if(g.on.length===1){g.on[0].selected++;continue;}
    for(const r of g.on)r.conflicted++;
  }
  const row=c.all.find(r=>r.id===c.expected);
  return {status:'ok',total:entries.length,outOfScope,malformed,unmatched,
    expected:{id:row.id,observed:row.matched,selected:row.selected,conflicted:row.conflicted},routes:c.all};
}
module.exports={diagnoseHar,LIMITS};
