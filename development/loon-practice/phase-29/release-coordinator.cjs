'use strict';
// Phase29 synthetic bundle only. Pointer swap is synchronous in a single Node process;
// no filesystem, network, native Script loading, account state, or cross-process CAS.
const {createHash}=require('node:crypto');
const {types:{isProxy}}=require('node:util');
const {create}=require('../phase-18/parameter-adapter.js');
const {inspect}=require('../phase-24/cache-diagnosis.js');
const MAX=16*1024, names=Object.freeze(['schema','policy']), keys=Object.freeze(['events','archives']);
const sha=b=>createHash('sha256').update(b).digest('hex');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const blank=()=>Object.freeze({events:false,archives:false});
const typed=()=>({events:{type:'boolean',default:false},archives:{type:'boolean',default:false}});
const parameters=create(typed(),typed(),{});
const mg=Map.prototype.get,mh=Map.prototype.has,ms=Object.getOwnPropertyDescriptor(Map.prototype,'size').get;
const typedProto=Object.getPrototypeOf(Uint8Array.prototype);
const bufField=k=>Object.getOwnPropertyDescriptor(typedProto,k).get;
function rec(o,allowed,required=allowed){
 if(!o||typeof o!=='object'||isProxy(o)||![Object.prototype,null].includes(Object.getPrototypeOf(o)))throw Error('record');
 const out=Object.create(null);
 for(const k of Reflect.ownKeys(o)){const d=Object.getOwnPropertyDescriptor(o,k);if(typeof k!=='string'||!allowed.includes(k)||!d||!own(d,'value'))throw Error('key');out[k]=d.value;}
 if(!required.every(k=>own(out,k)))throw Error('required');
 return out;
}
const json=x=>JSON.stringify(x);
function specs(version){
 if(version!==1&&version!==2)throw Error('version');
 const id='community-r'+version, route='/lab/events-v'+version, coding=version===1?'identity':'gzip', type=version===1?'application/json':'application/x-ndjson';
 const scheme={kind:'community-display',version,route,coding,type};
 const check={version,scope:'community-display',unrecognized:'retain',switches:{events:false,archives:false},release:id};
 const assets=new Map([['schema',Buffer.from(json(scheme))],['policy',Buffer.from(json(check))]]);
 const manifest={releaseId:id,channel:'stable',version,route,coding,type,assets:names.map(x=>({id:x,size:assets.get(x).length,sha256:sha(assets.get(x)),url:'https://cache.example.invalid/assets/community-'+x+'.json?v=r'+version,dependsOn:x==='policy'?['schema']:[]}))};
 return {manifest,assets};
}
function manifestEq(incoming,expected){
 const top=rec(incoming,['releaseId','channel','version','route','coding','type','assets']);
 for(const k of ['releaseId','channel','version','route','coding','type'])if(top[k]!==expected[k])return false;
 if(isProxy(top.assets)||!Array.isArray(top.assets)||top.assets.length!==names.length||Reflect.ownKeys(top.assets).length!==names.length+1)return false;
 for(let i=0;i<names.length;i++){
  const descriptor=Object.getOwnPropertyDescriptor(top.assets,String(i));
  if(!descriptor||!own(descriptor,'value'))return false;
  const a=rec(descriptor.value,['id','size','sha256','url','dependsOn']), b=expected.assets[i];
  for(const k of ['id','size','sha256','url'])if(a[k]!==b[k])return false;
  if(isProxy(a.dependsOn)||!Array.isArray(a.dependsOn)||a.dependsOn.length!==b.dependsOn.length||Reflect.ownKeys(a.dependsOn).length!==b.dependsOn.length+1)return false;
  if(b.dependsOn.length){const d=Object.getOwnPropertyDescriptor(a.dependsOn,'0');if(!d||!own(d,'value')||d.value!==b.dependsOn[0])return false;}
 }
 return true;
}
function verify(supplied){
 const x=rec(supplied,['version','manifest','assets','observations']), ss=specs(x.version), pinned=ss.manifest;
 if(!manifestEq(x.manifest,pinned)||isProxy(x.assets)||isProxy(x.observations)||ms.call(x.assets)!==names.length||ms.call(x.observations)!==names.length)throw Error('incomplete');
 const checked=new Map();
 for(const item of pinned.assets){
  if(!mh.call(x.assets,item.id)||!mh.call(x.observations,item.id))throw Error('incomplete');
  const b=mg.call(x.assets,item.id);
  if(isProxy(b)||!Buffer.isBuffer(b))throw Error('bytes');
  const len=bufField('byteLength').call(b),backing=bufField('buffer').call(b),offset=bufField('byteOffset').call(b);
  if(len!==item.size||len>MAX||!(backing instanceof ArrayBuffer))throw Error('bytes');
  const copy=Buffer.from(new Uint8Array(backing,offset,len));
  if(sha(copy)!==item.sha256)throw Error('bytes');
  // Do not let supplied cache metadata claim an app load/deployed functional test.
  const o=rec(mg.call(x.observations,item.id),['requestUrl','status','ifNoneMatch','cached','response'],['requestUrl','status','response']);
  if(o.status!==200&&o.status!==304)throw Error('delivery');
  o.response=rec(o.response,['digest','etag','cacheControl','age'],[]);
  if(own(o,'cached'))o.cached=rec(o.cached,['url','digest','etag']);
  const evidence=inspect({url:item.url,digest:item.sha256},o);
  if(!evidence.ok||evidence.download!=='matched')throw Error('delivery');
  checked.set(item.id,copy);
 }
 return {version:x.version,releaseId:pinned.releaseId,manifestDigest:sha(Buffer.from(json(pinned))),assets:checked};
}
function fixture(version){
 const {manifest,assets}=specs(version), observations=new Map();
 for(const a of manifest.assets)observations.set(a.id,{requestUrl:a.url,status:200,response:{digest:a.sha256,cacheControl:'no-store'}});
 return {version,manifest,assets,observations};
}
function createCoordinator(){
 function internal(active,previous,generation,flags){
  const snapshot=Object.freeze({generation,version:active?.version??null,releaseId:active?.releaseId??null,manifestDigest:active?.manifestDigest??null,flags});
  return {active,previous,snapshot};
 }
 let state=internal(null,null,0,blank());
 const read=()=>state.snapshot;
 const isCurrent=snapshot=>snapshot===state.snapshot&&state.active!==null;
 const fail=(reason)=>Object.freeze({ok:false,reason,snapshot:state.snapshot});
 const success=()=>Object.freeze({ok:true,snapshot:state.snapshot});
 const current=g=>Number.isSafeInteger(g)&&g>=0&&g<Number.MAX_SAFE_INTEGER&&g===state.snapshot.generation;
 function flagDecode(version,value){
  const v=rec(value,keys,[]);
  if(Object.keys(v).some(k=>typeof v[k]!=='boolean'))throw Error('flags');
  const d=version===1?parameters.decode(json(v),'legacy-json'):parameters.decode(v,'typed-v2');
  if(!d.ok)throw Error('flags');
  return d;
 }
 function carry(from,to,value){
  const decoded=flagDecode(from,value), moved=parameters.migrate(decoded,to), result=moved.ok&&parameters.effective(moved);
  if(!result.ok)throw Error('migration');
  return Object.freeze({events:result.values.events,archives:result.values.archives});
 }
 function install(expected,input){
  if(!current(expected))return fail('stale-generation');
  try{
   const candidate=verify(input);
   if(!current(expected))return fail('stale-generation');
   const prev=state.active&&{bundle:state.active,flags:state.snapshot.flags};
   if(prev&&candidate.version<=prev.bundle.version)return fail('not-forward');
   const flags=prev?carry(prev.bundle.version,candidate.version,prev.flags):blank();
   state=internal(candidate,prev,expected+1,flags);return success();
  }catch{return fail('bundle-rejected');}
 }
 function configure(expected,input){
  if(!current(expected))return fail('stale-generation');
  try{
   const x=rec(input,['version','flags']);
   if(!state.active||x.version!==state.active.version)return fail('scope');
   const validated=flagDecode(x.version,x.flags);
   if(!current(expected))return fail('stale-generation');
   const flags=Object.freeze({...state.snapshot.flags,...validated.values});
   if(keys.every(k=>flags[k]===state.snapshot.flags[k]))return success();
   state=internal(state.active,state.previous,expected+1,flags);return success();
  }catch{return fail('flags-rejected');}
 }
 function rollback(expected,targetVersion){
  if(!current(expected))return fail('stale-generation');
  if(!state.previous||targetVersion!==state.previous.bundle.version)return fail('not-previous');
  const old=state;state=internal(old.previous.bundle,{bundle:old.active,flags:old.snapshot.flags},expected+1,old.previous.flags);return success();
 }
 function readAsset(id,snapshot){
  if(!isCurrent(snapshot)||!names.includes(id))return null;
  return Buffer.from(state.active.assets.get(id));
 }
 return Object.freeze({read,isCurrent,install,configure,rollback,readAsset});
}
module.exports=Object.freeze({createCoordinator,fixture});
