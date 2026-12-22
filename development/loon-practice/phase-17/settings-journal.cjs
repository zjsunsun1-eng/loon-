'use strict';
// Local Linux/Node research tool. Not a Loon persistent store and never sends network traffic.
const fs=require('node:fs'), path=require('node:path');
const MAX=128*1024, MAX_STATE=48*1024;
const exactKeys=(o,k)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const asciiSafe=(s,n)=>typeof s==='string'&&Buffer.byteLength(s,'utf8')<=n;
const int=x=>Number.isSafeInteger(x)&&x>=0;

function openJournal(directory, core, {fault}={}) {
 if(typeof directory!=='string'||!path.isAbsolute(directory))throw Error('journal-path');
 if(fault!==undefined&&typeof fault!=='function')throw Error('journal-fault-contract');
 fs.mkdirSync(directory,{mode:0o700,recursive:true});
 if(!fs.lstatSync(directory).isDirectory())throw Error('journal-type');
 const activeFile=path.join(directory,'current.json'), backupFile=path.join(directory,'last-good.json');
 const lockDir=path.join(directory,'.writer-lock');
 const clockFile=path.join(directory,'watermarks.json');
 const make=(seq,mark,active,prior)=>({journalFormat:1,generation:seq,remoteWatermark:mark,active,prior});
 const initial=make(0,0,core.exportState(core.initial()),null);

 function readOne(file,isClock=false) {
  let fd;
  try {
   fd=fs.openSync(file,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK);
   const st=fs.fstatSync(fd);
   if(!st.isFile()||st.size>MAX||st.size===0)return {status:'invalid'};
   const buf=Buffer.alloc(st.size+1);
   let n=0;while(n<buf.length){const k=fs.readSync(fd,buf,n,buf.length-n,null);if(k===0)break;n+=k;}
   if(n!==st.size)return {status:'invalid'};
   const raw=new TextDecoder('utf8',{fatal:true}).decode(buf.subarray(0,n)),j=JSON.parse(raw);
   if(isClock){
    if(raw!==JSON.stringify(j)+'\n'||!exactKeys(j,['generation','remoteWatermark'])||
       !int(j.generation)||!int(j.remoteWatermark))return {status:'invalid'};
    return {status:'valid',value:j};
   }
   if(raw!==JSON.stringify(j)+'\n'||!exactKeys(j,['journalFormat','generation','remoteWatermark','active','prior'])||
      j.journalFormat!==1||!int(j.generation)||!int(j.remoteWatermark)||
      !asciiSafe(j.active,MAX_STATE)||j.prior!==null&&!asciiSafe(j.prior,MAX_STATE))return {status:'invalid'};
   for(const s of [j.active,j.prior]){
    if(s===null)continue;
    const state=core.importState(s);
    if(core.exportState(state)!==s||state.remoteRevision>j.remoteWatermark)return {status:'invalid'};
   }
   return {status:'valid',value:j};
  }catch(e){return {status:e?.code==='ENOENT'?'missing':'invalid'};}
  finally{if(fd!==undefined)fs.closeSync(fd);}
 }
 function load(){
  const x=readOne(activeFile),b=readOne(backupFile),clock=readOne(clockFile,true);
  if(clock.status==='invalid')throw Error('journal-invalid-watermark');
  let record,source;
  if(x.status==='valid'&&(b.status!=='valid'||x.value.generation>=b.value.generation)){source='active';record=x.value;}
  else if(b.status==='valid'){source='backup';record=b.value;}
  else if(x.status==='missing'&&b.status==='missing'&&clock.status==='missing'){source='initial';record=initial;}
  else throw Error('journal-no-valid-snapshot');
  if(clock.status==='missing'&&(record.generation>0||record.remoteWatermark>0))throw Error('journal-missing-watermark');
  const publishedGeneration=record.generation;
  if(clock.status==='valid')record={...record,generation:Math.max(record.generation,clock.value.generation),
   remoteWatermark:Math.max(record.remoteWatermark,clock.value.remoteWatermark)};
  return {source,record,publishedGeneration};
 }
 const token=(record,publishedGeneration)=>record.generation+':'+publishedGeneration;
 function present(source,record,publishedGeneration=record.generation){
  return Object.freeze({source,generation:record.generation,remoteWatermark:record.remoteWatermark,
   token:token(record,publishedGeneration),state:core.importState(record.active),canRollback:record.prior!==null});
 }
 const read=()=>{const x=load();return present(x.source,x.record,x.publishedGeneration)};
 function syncDir(){
  const f=fs.openSync(directory,fs.constants.O_RDONLY|fs.constants.O_DIRECTORY);
  try{fs.fsyncSync(f);}finally{fs.closeSync(f);}
 }
 function atomic(file,record){
  const content=JSON.stringify(record)+'\n';if(!asciiSafe(content,MAX))throw Error('journal-budget');
  const scratch=fs.mkdtempSync(path.join(directory,'.pending-')),pending=path.join(scratch,'snapshot');
  let renamed=false;
  try{
   const f=fs.openSync(pending,'wx',0o600);
   try{fs.writeFileSync(f,content,'utf8');fs.fsyncSync(f);}finally{fs.closeSync(f);}
   fs.renameSync(pending,file);renamed=true;syncDir();
  }catch(e){if(renamed)throw Error('journal-uncertain-reload');throw e;}
  finally{fs.rmSync(scratch,{recursive:true,force:true});}
 }
 function mutate(expected,op,{sealBackup=false}={}){
  if(typeof expected!=='string'||!/^\d{1,16}:\d{1,16}$/.test(expected))throw Error('journal-token-required');
  try{fs.mkdirSync(lockDir,{mode:0o700});}catch(e){if(e?.code==='EEXIST')throw Error('journal-writer-busy');throw e;}
  try{
   const {source,record:d,publishedGeneration}=load();
   if(token(d,publishedGeneration)!==expected)throw Error('journal-stale-generation');
   if(d.generation===Number.MAX_SAFE_INTEGER)throw Error('journal-generation-limit');
   const cut=op(d,core.importState(d.active));
   if(source!=='backup')atomic(backupFile,{...d,generation:publishedGeneration}); // Ensure a durable recovery copy before reserving generations.
   atomic(clockFile,{generation:cut.generation,remoteWatermark:cut.remoteWatermark});
   if(fault)fault('before-publish');
   atomic(activeFile,cut);
   // Never report a successful rollback while its backup contains the discarded state.
   if(sealBackup){try{atomic(backupFile,cut);}catch{throw Error('journal-uncertain-reload');}}
   return present('active',cut);
  }finally{fs.rmdirSync(lockDir);}
 }
 function next(d,state,watermark=d.remoteWatermark){
  const s=core.exportState(state);if(!asciiSafe(s,MAX_STATE))throw Error('journal-state-budget');
  return make(d.generation+1,watermark,s,d.active);
 }
 const set=(expected,patch)=>mutate(expected,(d,state)=>next(d,core.setLocal(state,patch)));
 const acceptPeer=(expected,envelope)=>mutate(expected,(d,state)=>{
  const n=core.acceptRemote(state,envelope);
  if(n.remoteRevision<=d.remoteWatermark)throw Error('journal-stale-remote-watermark');
  return next(d,n,n.remoteRevision);
 });
 const importLocal=(expected,text)=>mutate(expected,(d,state)=>{
  const incoming=core.importState(text),patch=Object.create(null);
  for(const key of Object.keys(state.local))patch[key]=null;
  for(const key of Object.keys(incoming.local))patch[key]=incoming.local[key];
  // Imported remote fields are never authority. Leave current remote state/watermark untouched.
  return next(d,core.setLocal(state,patch));
 });
 const exportLocal=()=>{
  const v=read(), state=core.setLocal(core.initial(),v.state.local);
  return core.exportState(state);
 };
 const rollback=expected=>mutate(expected,(d)=>{
  if(d.prior===null)throw Error('journal-no-prior');
  return make(d.generation+1,d.remoteWatermark,d.prior,null);
 },{sealBackup:true});
 return Object.freeze({read,set,acceptPeer,importLocal,exportLocal,rollback});
}
module.exports={openJournal};
