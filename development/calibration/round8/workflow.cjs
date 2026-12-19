'use strict';
const fs=require('node:fs');
const {inventory,diagnose}=require('../round7/remediation/audit.cjs');
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const atom=x=>typeof x==='string'&&/^[\w.-]{1,100}$/.test(x);
const ref=x=>typeof x==='string'&&/^[\w.-]{1,100}:[1-9]\d{0,5}$/.test(x);
function record(v, keys){
 if(!plain(v)||Object.keys(v).some(k=>!keys.includes(k)))throw Error('schema');
 return v;
}
function optional(v,fn){return v===undefined||v===null||fn(v);}
function bool(v){return typeof v==='boolean';}
function approvedURL(v){
 if(typeof v!=='string'||v.length>750||/[\r\n\t#]/.test(v))return false;
 try{
  const u=new URL(v);
  if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return false;
  if(!/^[\w./-]+$/.test(u.pathname))return false;
  for(const [k,x] of u.searchParams)
   if(!['id','topic_id','page','tab_type','cursor','ad_name','v'].includes(k)||
      !(x==='offline'||/^\d{1,12}$/.test(x)||(k==='ad_name'&&['news_list_ios','main_important_ios','main_splash_ios','main_inter'].includes(x))))return false;
  return true;
 }catch{return false;}
}
function sanitize(e){
 const x=record(e,['id','request','profiles','logs','shape','mitm']);
 if(!optional(x.id,atom)||!optional(x.mitm,bool))throw Error('field');
 if(x.request!==undefined&&x.request!==null){
   const q=record(x.request,['url','method','status']);
   if(!optional(q.url,approvedURL)||!optional(q.method,k=>typeof k==='string'&&/^[A-Z]{3,10}$/.test(k))||
     !optional(q.status,n=>Number.isInteger(n)&&n>=100&&n<=599))throw Error('request');
 }
 if(x.profiles!==undefined&&x.profiles!==null){
  if(!plain(x.profiles))throw Error('profiles');
  for(const [k,z] of Object.entries(x.profiles)){
   if(!atom(k))throw Error('profile');
   if(z===null)continue;
   record(z,['blob','enabled','switches']);
   if(!optional(z.blob,b=>typeof b==='string'&&/^[0-9a-f]{40}$/.test(b))||!optional(z.enabled,bool))throw Error('profile fields');
   if(z.switches!==undefined&&z.switches!==null&&(!plain(z.switches)||Object.entries(z.switches).some(([k,v])=>!atom(k)||!optional(v,bool))))throw Error('switches');
  }
 }
 if(x.logs!==undefined&&x.logs!==null){
  const g=record(x.logs,['exchangeId','rewrite','scripts']);
  if(!optional(g.exchangeId,atom)||!optional(g.rewrite,a=>Array.isArray(a)&&[...a].every(ref))||
     !optional(g.scripts,a=>Array.isArray(a)&&[...a].every(ref)))throw Error('logs');
 }
 if(x.shape!==undefined&&x.shape!==null){
  const s=record(x.shape,['exchangeId','mode','targetBefore','targetAfter','modifiedResponse','duplicates','empty','precisionVerified']);
  if(!optional(s.exchangeId,atom)||!optional(s.mode,m=>['full','delta'].includes(m))||
   Object.entries(s).some(([k,v])=>!['exchangeId','mode'].includes(k)&&!optional(v,bool)))throw Error('shape');
 }
 return x;
}
function run(inputs,pins){
 if(!Array.isArray(inputs))throw Error('Expected a redacted exchange array');
 return inputs.map((x,index)=>{
  let safe;
  try{safe=sanitize(x);}catch{return {index,conclusion:'redaction-required',next:'provide-only-safe-schema-fields'};}
  return {index,...diagnose(safe,pins)};
 });
}
module.exports={run};
if(require.main===module){
 try{
  const pins=inventory(process.argv[2]);const rows=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
  console.log(JSON.stringify(run(rows,pins),null,2));
 }catch{console.error('Cannot audit input: verify pinned source blobs and provide a redacted JSON array.');process.exitCode=2;}
}
