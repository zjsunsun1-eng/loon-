'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash,randomUUID}=require('node:crypto');
const {isProxy}=require('node:util').types;
const namePattern=/^[a-z][a-z0-9-]{0,31}$/;
const hexPattern=/^[a-f0-9]{64}$/;
const name=s=>typeof s==='string'&&s.length<=32&&namePattern.test(s)&&!/[\r\n]/.test(s);
const sha=s=>typeof s==='string'&&s.length===64&&hexPattern.test(s);
const size=n=>Number.isSafeInteger(n)&&n>=0&&n<=262144;
const has=(o,k)=>Object.hasOwn(o,k);
const box=(o)=>o&&typeof o==='object'&&!isProxy(o)&&[Object.prototype,null].includes(Object.getPrototypeOf(o));
function fields(o,ks){
 if(!box(o)||Reflect.ownKeys(o).length!==ks.length)return null;
 const d=ks.map(k=>Object.getOwnPropertyDescriptor(o,k));
 return d.every(x=>x&&has(x,'value'))?d.map(x=>x.value):null;
}
function list(a,cap){
 if(!a||typeof a!=='object'||isProxy(a)||!Array.isArray(a)||Object.getPrototypeOf(a)!==Array.prototype||
  a.length>cap||Reflect.ownKeys(a).length!==a.length+1)return null;
 const out=[];
 for(let i=0;i<a.length;i++){
  const v=Object.getOwnPropertyDescriptor(a,String(i));
  if(!v||!has(v,'value'))return null;
  out.push(v.value);
 }
 return out;
}
function manifest(m){
 const f=fields(m,['id','assets']);
 if(!f||!name(f[0]))return null;
 const assets=list(f[1],16);
 if(!assets||!assets.length)return null;
 const by=new Map();let total=0;
 for(const raw of assets){
  const a=fields(raw,['name','size','sha256','dependsOn']);
  if(!a||!name(a[0])||by.has(a[0])||!size(a[1])||!sha(a[2]))return null;
  total+=a[1];if(total>1048576)return null;
  const ds=list(a[3],16);
  if(!ds||ds.some(d=>!name(d)||d===a[0])||new Set(ds).size!==ds.length)return null;
  by.set(a[0],{name:a[0],size:a[1],sha256:a[2],dependsOn:ds});
 }
 const done=new Set(),visiting=new Set();
 function visit(k){
  if(done.has(k))return true;
  if(!by.has(k)||visiting.has(k))return false;
  visiting.add(k);
  for(const d of by.get(k).dependsOn)if(!visit(d))return false;
  visiting.delete(k);done.add(k);return true;
 }
 for(const k of by.keys())if(!visit(k))return null;
 return {id:f[0],assets:[...by.values()]};
}
const digest=b=>createHash('sha256').update(b).digest('hex');
function stage(raw,mapping){
 const m=manifest(raw);
 if(!m||!mapping||typeof mapping!=='object'||isProxy(mapping)||Object.getPrototypeOf(mapping)!==Map.prototype||
   Object.getOwnPropertyDescriptor(Map.prototype,'size').get.call(mapping)!==m.assets.length)return null;
 const bytes=[];
 for(const a of m.assets){
  const v=Map.prototype.get.call(mapping,a.name);
  if(!Buffer.isBuffer(v)||v.length!==a.size)return null;
  const copy=Buffer.from(v);
  if(digest(copy)!==a.sha256)return null;
  bytes.push(copy.toString('base64'));
 }
 return {manifest:m,bytes};
}
function validateBundle(b){
 const f=fields(b,['manifest','bytes']);
 if(!f)return null;
 const m=manifest(f[0]), data=list(f[1],16);
 if(!m||!data||data.length!==m.assets.length)return null;
 for(let i=0;i<data.length;i++){
  const a=m.assets[i],s=data[i];
  if(typeof s!=='string'||s.length!==Math.ceil(a.size/3)*4)return null;
  const decoded=Buffer.from(s,'base64');
  if(decoded.length!==a.size||decoded.toString('base64')!==s||digest(decoded)!==a.sha256)return null;
 }
 return {manifest:m,bytes:data};
}
const maxState=3*1024*1024;
const reject=reason=>({status:'rejected',reason});
const missing=reason=>({status:'unavailable',reason});
const out=s=>({status:'ok',generation:s.generation,active:s.active?.manifest??null,previous:s.previous?.manifest??null});
// Diagnostic synthetic store only; dedicated trusted POSIX directory outside production.
function createAssetStore(dir,{fault}={}){
 if(typeof dir!=='string'||!path.isAbsolute(dir)||!fs.statSync(dir).isDirectory()||
  (fault!==undefined&&typeof fault!=='function'))throw new TypeError('invalid store');
 const file=path.join(dir,'asset-state.json'),lock=path.join(dir,'asset-store.lock');
 function readRaw(){
  let fd;
  try{fd=fs.openSync(file,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK);}
  catch(e){return e.code==='ENOENT'?{generation:0,active:null,previous:null}:missing('io-error');}
  try{
   const st=fs.fstatSync(fd);
   if(!st.isFile()||st.size<2||st.size>maxState)return missing('invalid-state');
   const b=Buffer.alloc(st.size+1);let p=0,n;
   while(p<b.length&&(n=fs.readSync(fd,b,p,b.length-p,null))>0)p+=n;
   if(p!==st.size)return missing('invalid-state');
   let o;
   try{o=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b.subarray(0,p)));}
   catch{return missing('invalid-state');}
   const f=fields(o,['generation','active','previous']);
   if(!f||!Number.isSafeInteger(f[0])||f[0]<1)return missing('invalid-state');
   const active=validateBundle(f[1]),previous=f[2]===null?null:validateBundle(f[2]);
   if(!active||(f[2]!==null&&!previous)||previous?.manifest.id===active.manifest.id)return missing('invalid-state');
   return {generation:f[0],active,previous};
  }catch{return missing('io-error');}
  finally{fs.closeSync(fd);}
 }
 function read(){const s=readRaw();return s.status?s:out(s);}
 function mutate(expected,build){
  if(!Number.isSafeInteger(expected)||expected<0)return reject('invalid-update');
  let gate, tmp, fd, dirfd, published=false;
  try{gate=fs.openSync(lock,'wx',0o600);}
  catch(e){return e.code==='EEXIST'?reject('busy'):missing('io-error');}
  try{
   const old=readRaw();
   if(old.status)return old;
   if(old.generation!==expected)return reject('stale-generation');
   if(old.generation===Number.MAX_SAFE_INTEGER)return reject('invalid-update');
   const next=build(old);
   if(next.status)return next;
   next.generation=old.generation+1;
   dirfd=fs.openSync(dir,fs.constants.O_RDONLY|fs.constants.O_DIRECTORY);
   const candidate=path.join(dir,'.asset-state-'+randomUUID()+'.tmp');
   fd=fs.openSync(candidate,'wx',0o600);tmp=candidate;
   fs.writeFileSync(fd,JSON.stringify(next),'utf8');
   fs.fsyncSync(fd);fs.closeSync(fd);fd=undefined;
   fault?.('before-publish');
   fs.renameSync(tmp,file);published=true;tmp=undefined;
   fault?.('after-publish');
   fs.fsyncSync(dirfd);
   return out(next);
  }catch{return missing(published?'commit-uncertain':'io-error');}
  finally{
   for(const f of [fd,dirfd,gate])if(f!==undefined)try{fs.closeSync(f);}catch{}
   if(tmp)try{fs.unlinkSync(tmp);}catch{}
   try{fs.unlinkSync(lock);}catch{}
  }
 }
 function activate(expected,raw,mapping){
  let b;
  try{b=stage(raw,mapping);}catch{return reject('invalid-update');}
  if(!b)return reject('invalid-update');
  return mutate(expected,old=>(old.active?.manifest.id===b.manifest.id?reject('invalid-update'):
   {active:b,previous:old.active}));
 }
 function rollback(expected){
  return mutate(expected,old=>old.previous?{active:old.previous,previous:old.active}:reject('no-rollback'));
 }
 return Object.freeze({read,activate,rollback});
}
module.exports={createAssetStore};
