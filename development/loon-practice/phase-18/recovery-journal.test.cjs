'use strict';
// Detached research fixtures only. Run with Node on owned local temp directories.
const fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const {spawn,spawnSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const p17=process.env.P17_DIR||path.join(__dirname,'../phase-17');
const p18=process.env.P18_JOURNAL||path.join(__dirname,'recovery-journal.cjs');
const {createSettings,EXAMPLE_SCHEMA}=require(path.join(p17,'settings-core.cjs'));
const goal='display.banner';
const m=(d,which='p18',opts)=>require(which==='p17'?path.join(p17,'settings-journal.cjs'):p18).openJournal(d,createSettings(EXAMPLE_SCHEMA),opts);
const at=(d,f)=>path.join(d,f);
const fixture=async fn=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'p18-recovery-test-'));try{await fn(d)}finally{fs.rmSync(d,{recursive:true,force:true})}};
function seed(d,which){
 const a=m(d,which);
 const prior=a.acceptPeer(a.read().token,{version:2,revision:41,flags:{[goal]:false}});
 return a.acceptPeer(prior.token,{version:2,revision:42,flags:{[goal]:true}});
}
function invoke(d,which,op,expected='-'){
 const r=spawnSync(process.execPath,[__filename,'--child',d,which,op,expected],{encoding:'utf8',timeout:6000,maxBuffer:131072});
 assert.equal(r.error,undefined);return r;
}
const contents=r=>{assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};
const snapshot=v=>v.state.remote[goal];
const quarantine=d=>fs.renameSync(at(d,'.writer-lock'),at(d,'.quarantined-reaped-test-lock'));
function activeKill(d){
 const baseRename=fs.renameSync;
 fs.renameSync=function(from,to){
  const out=baseRename.call(this,from,to);
  if(to===at(d,'current.json')){
   const fd=fs.openSync(d,fs.constants.O_RDONLY|fs.constants.O_DIRECTORY);
   try{fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
   process.kill(process.pid,'SIGKILL');
  }
  return out;
 };
}
if(process.argv[2]==='--child'){
 const [d,which,op,expected]=process.argv.slice(3);
 if(op==='p17-mid')activeKill(d);
 const a=m(d,which,{fault:point=>{
  if(point===op)process.kill(process.pid,'SIGKILL');
  if(op==='wait-writer'&&point==='before-publish'){
   process.send('locked');
   Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,500);
  }
 }});
 try{
  if(op==='read')console.log(JSON.stringify(a.read()));
  else if(op==='reconcile')console.log(JSON.stringify(a.reconcileRollback(expected)));
  else if(op==='wait-writer'||op==='race-write')console.log(JSON.stringify(a.set(expected,{[goal]:false})));
  else a.rollback(expected);
 }catch(e){console.log(JSON.stringify({error:e.message}));process.exitCode=28;}
}else{
test('A1 P17 baseline: killed after current rollback rename and sync, losing current resurrects prior discarded value',()=>fixture(d=>{
 const init=seed(d,'p17');
 assert.equal(invoke(d,'p17','p17-mid',init.token).signal,'SIGKILL');
 assert.equal(snapshot(contents(invoke(d,'p17','read'))),false);
 fs.writeFileSync(at(d,'current.json'),'{"torn":');
 const p=contents(invoke(d,'p17','read'));
 assert.equal(p.source,'backup');
 assert.equal(snapshot(p),true);
 assert.equal(p.remoteWatermark,42);
}));
for(const cut of ['after-rollback-intent','after-active-publish'])test('B durable rollback intent survives SIGKILL @ '+cut,()=>fixture(d=>{
 const init=seed(d,'p18');
 assert.equal(invoke(d,'p18',cut,init.token).signal,'SIGKILL');
 fs.writeFileSync(at(d,'current.json'),'{"torn":');
 const p=contents(invoke(d,'p18','read'));
 assert.equal(p.source,'rollback-intent');assert.equal(snapshot(p),false);
 assert.equal(p.remoteWatermark,42);
 assert.match(invoke(d,'p18','race-write',p.token).stdout,/writer-busy/);
 quarantine(d);
 assert.match(invoke(d,'p18','race-write',p.token).stdout,/reconcile-required/);
 assert.match(invoke(d,'p18','reconcile',init.token).stdout,/stale-generation/);
 const ack=contents(invoke(d,'p18','reconcile',p.token));
 assert.equal(ack.source,'active');assert.equal(snapshot(ack),false);
 assert.equal(fs.existsSync(at(d,'rollback-intent.json')),false);
 fs.unlinkSync(at(d,'current.json'));
 const fromBackup=contents(invoke(d,'p18','read'));
 assert.equal(fromBackup.source,'backup');assert.equal(snapshot(fromBackup),false);
}));
test('C missing intent + torn current cannot cross rollback floor after marker decision',()=>fixture(d=>{
 const init=seed(d,'p18');
 assert.equal(invoke(d,'p18','after-active-publish',init.token).signal,'SIGKILL');
 fs.unlinkSync(at(d,'rollback-intent.json'));
 fs.unlinkSync(at(d,'current.json'));
 assert.match(invoke(d,'p18','read').stdout,/rollback-snapshot-missing/);
}));
test('D malformed rollback intent rejects read and reconcile instead of choosing ambiguous data',()=>fixture(d=>{
 const init=seed(d,'p18');
 assert.equal(invoke(d,'p18','after-rollback-intent',init.token).signal,'SIGKILL');
 fs.writeFileSync(at(d,'rollback-intent.json'),'{"truncated":');
 quarantine(d);
 assert.match(invoke(d,'p18','read').stdout,/invalid-rollback-intent/);
 assert.match(invoke(d,'p18','reconcile',init.token).stdout,/invalid-rollback-intent/);
}));
test('E legacy store reads then upgrades; missing both snapshots of used store fails closed',()=>fixture(d=>{
 const init=seed(d,'p17');
 const p=contents(invoke(d,'p18','read'));
 assert.equal(p.token,init.token);
 assert.equal(snapshot(p),true);
 assert.equal(invoke(d,'p18','race-write',p.token).status,0);
 for(const file of ['current.json','last-good.json'])fs.unlinkSync(at(d,file));
 assert.match(invoke(d,'p18','read').stdout,/no-valid-snapshot/);
}));
test('F independent live processes: competing writer loses while writer lock is held',()=>fixture(async d=>{
 const init=seed(d,'p18');
 const first=spawn(process.execPath,[__filename,'--child',d,'p18','wait-writer',init.token],
  {stdio:['ignore','pipe','pipe','ipc']});
 const finished=new Promise((resolve,reject)=>{first.once('error',reject);first.once('close',(status,signal)=>resolve({status,signal}));});
 const ready=await new Promise((resolve,reject)=>{
  const t=setTimeout(()=>reject(Error('no lock signal')),4000);
  first.once('message',m=>{clearTimeout(t);resolve(m)});
  first.once('error',e=>{clearTimeout(t);reject(e)});
 });
 assert.equal(ready,'locked');
 const other=invoke(d,'p18','race-write',init.token);
 assert.equal(other.status,28);
 assert.match(other.stdout,/writer-busy|stale-generation/);
 assert.deepEqual(await finished,{status:0,signal:null});
 const live=contents(invoke(d,'p18','read'));
 assert.equal(live.generation,init.generation+1);
 assert.equal(live.state.local[goal],false);
}));
}
