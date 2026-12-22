'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {spawn,spawnSync}=require('node:child_process');
const [home,mode,dir,op,arg,stop]=process.argv.slice(2);
if(!home) throw Error('usage: node recovery-blind.cjs /abs/candidate');
const {createSettings,EXAMPLE_SCHEMA}=require(path.join(home,'settings-core.cjs'));
const {openJournal}=require(path.join(home,'recovery-journal.cjs'));
const key='display.banner';
const core=createSettings(EXAMPLE_SCHEMA);
// IPC serialization strips private core hydration; these fixtures explicitly set the key in every viewed state.
const view=({state})=>Object.hasOwn(state.local,key)?state.local[key]:state.remote[key];
function journal(d,hook){return openJournal(d,core,hook?{fault:hook}:{});}
if(mode==='worker'){
 const j=journal(dir,s=>{
   if(s!==stop) return;
   fs.writeSync(1,'BLOCKED '+s+'\n');
   Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0);
 });
 try{
  const args=JSON.parse(arg), method=j[op];
  const out=method(...args);
  console.log(JSON.stringify({ok:true,out}));
 }catch(e){console.log(JSON.stringify({ok:false,error:e.code??e.message}));}
 return;
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'p18-blind-'));
const running=new Set();
function cold(d,operation,args=[]){
 const r=spawnSync(process.execPath,[__filename,home,'worker',d,operation,JSON.stringify(args)],{encoding:'utf8',timeout:5000});
 if(r.error) throw r.error;
 assert.equal(r.status,0,r.stderr);
 return JSON.parse(r.stdout);
}
function ok(d,operation,args=[]){
 const r=cold(d,operation,args);
 assert(r.ok,JSON.stringify(r));
 return r.out;
}
function reject(d,operation,args=[]){
 const r=cold(d,operation,args);
 assert.equal(r.ok,false,operation+' unexpectedly succeeded');
 return r.error;
}
function held(d,operation,args,stop){
 return new Promise((resolve,reject)=>{
  const p=spawn(process.execPath,[__filename,home,'worker',d,operation,JSON.stringify(args),stop],{stdio:['ignore','pipe','pipe']});
  running.add(p);
  const closed=new Promise(r=>p.once('close',(code,signal)=>{running.delete(p);r({code,signal});}));
  let stdout='',stderr='';
  const timer=setTimeout(()=>{p.kill('SIGKILL');reject(Error('barrier timeout '+stop+' '+stdout+' '+stderr));},5000);
  p.stdout.on('data',data=>{stdout+=data;if(stdout.includes('BLOCKED '+stop+'\n')){
   clearTimeout(timer);resolve({p,closed});
  }});
  p.stderr.on('data',data=>stderr+=data);
  p.on('error',e=>{clearTimeout(timer);reject(e);});
  closed.then(({code,signal})=>{clearTimeout(timer);reject(Error('worker closed before barrier '+stop+' '+code+'/'+signal+' '+stdout+' '+stderr));});
 });
}
async function kill(child){
 assert(child.p.kill('SIGKILL'));
 const r=await child.closed;
 assert.equal(r.signal,'SIGKILL');
}
function quarantine(d){
 const lock=path.join(d,'.writer-lock');
 fs.renameSync(lock,lock+'.blind-quarantine');
}
function fixture(label,salt){
 const d=path.join(tmp,label);
 fs.mkdirSync(d);
 const initial=ok(d,'read');
 ok(d,'acceptPeer',[initial.token,{version:2,revision:salt,flags:{[key]:true}}]);
 const prior=ok(d,'read');
 ok(d,'set',[prior.token,{[key]:false}]);
 const active=ok(d,'read');
 assert.equal(view(prior),true);
 assert.equal(view(active),false);
 assert(active.canRollback);
 return {d,prior,active};
}
const results=[];
async function check(name,fn){
 try{await fn();results.push({name,pass:true});}
 catch(e){results.push({name,pass:false,error:e.stack});for(const p of running)p.kill('SIGKILL');}
}
const salt=80+process.pid%1000;
(async()=>{
  await check('mixed writer lock, stale cross-process read, and stale-token rejection',async()=>{
   const {d,active}=fixture('mixed',salt);
   const child=await held(d,'set',[active.token,{[key]:true}],'before-publish');
   assert.equal(view(ok(d,'read')),false);
   reject(d,'acceptPeer',[active.token,{version:2,revision:salt+2,flags:{[key]:false}}]);
   await kill(child);
   assert.equal(view(ok(d,'read')),false);
   quarantine(d);
   const current=ok(d,'read');
   ok(d,'acceptPeer',[current.token,{version:2,revision:salt+2,flags:{[key]:false}}]);
   reject(d,'set',[active.token,{[key]:true}]);
   const final=ok(d,'read');
   assert.equal(final.remoteWatermark,salt+2);
   assert.equal(view(final),false);
  });
  for(const stop of ['after-rollback-intent','before-publish','after-active-publish']){
   await check('rollback recovery across process death at '+stop,async()=>{
    const {d,prior,active}=fixture(stop,salt+11);
    const child=await held(d,'rollback',[active.token],stop);
    await kill(child);
    const dirty=ok(d,'read');
    assert.equal(view(dirty),view(prior));
    assert.equal(dirty.source,'rollback-intent');
    assert.notDeepEqual(dirty.token,active.token);
    assert(dirty.generation>active.generation);
    assert.equal(dirty.remoteWatermark,active.remoteWatermark);
    quarantine(d);
    reject(d,'reconcileRollback',[active.token]);
    ok(d,'reconcileRollback',[dirty.token]);
    const clean=ok(d,'read');
    assert.deepEqual(clean.state,dirty.state);
    assert(!fs.existsSync(path.join(d,'rollback-intent.json')));
    fs.rmSync(path.join(d,'current.json'));
    const failover=ok(d,'read');
    assert.deepEqual(failover.state,dirty.state);
   });
  }
  await check('corrupt durable rollback marker does not resurrect either state',async()=>{
   const {d,active}=fixture('corrupt-intent',salt+21);
   const child=await held(d,'rollback',[active.token],'after-rollback-intent');
   await kill(child);
   fs.writeFileSync(path.join(d,'rollback-intent.json'),'{truncated');
   reject(d,'read');
   quarantine(d);
   reject(d,'reconcileRollback',[active.token]);
  });

  await check('valid intent can supply missing snapshots, but not missing watermark',async()=>{
   const {d,prior,active}=fixture('missing-pair',salt+36);
   const child=await held(d,'rollback',[active.token],'after-rollback-intent');
   await kill(child);
   fs.rmSync(path.join(d,'current.json'));fs.rmSync(path.join(d,'last-good.json'));
   assert.deepEqual(ok(d,'read').state,prior.state);
   fs.rmSync(path.join(d,'watermarks.json'));
   reject(d,'read');
  });
  await check('missing snapshots without a marker never silently restore defaults',async()=>{
   const {d}=fixture('missing-init',salt+49);
   fs.rmSync(path.join(d,'current.json'));fs.rmSync(path.join(d,'last-good.json'));
   reject(d,'read');
  });
  await check('removed intent after rollback clock commit rejects snapshots below floor',async()=>{
   const {d,active}=fixture('lost-authority',salt+58);
   const child=await held(d,'rollback',[active.token],'before-publish');
   await kill(child);
   fs.rmSync(path.join(d,'rollback-intent.json'));
   reject(d,'read');
  });
  console.log(JSON.stringify({node:process.version,results},null,2));
  if(results.some(r=>!r.pass))process.exitCode=1;
})().finally(()=>{for(const p of running)p.kill('SIGKILL');fs.rmSync(tmp,{recursive:true,force:true});});
