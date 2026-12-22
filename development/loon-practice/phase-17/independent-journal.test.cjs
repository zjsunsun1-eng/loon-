'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const root=process.env.P17_CANDIDATE||__dirname;
const {createSettings,EXAMPLE_SCHEMA}=require(path.join(root,'settings-core.cjs'));
const {openJournal}=require(path.join(root,'settings-journal.cjs'));
const core=createSettings(EXAMPLE_SCHEMA);
const FLAG='display.banner', BADGE='display.badge', DIAG='diagnostics.verbose';
const peer=(revision,flags)=>({version:2,revision,flags});
const val=(s,k=FLAG)=>core.effective(s.state)[k];
function isolated(callback){
  const d=fs.mkdtempSync(path.join(os.tmpdir(),'p17-eval-'));
  try{return callback(d)}finally{fs.rmSync(d,{recursive:true,force:true});}
}
const snapshot=(d,file)=>fs.readFileSync(path.join(d,file));
const all=(d)=>Object.fromEntries(fs.readdirSync(d).filter(k=>k.endsWith('.json')).map(k=>[k,snapshot(d,k)]));
function child(d,mode){
  const r=spawnSync(process.execPath,[__filename,'--child',d,mode],{encoding:'utf8',timeout:5000,maxBuffer:128*1024});
  assert.equal(r.error,undefined);
  return r;
}
if(process.argv[2]==='--child'){
  const [d,mode]=process.argv.slice(3);
  const j=openJournal(d,core,mode==='crash'?{fault:()=>process.kill(process.pid,'SIGKILL')}:{});
  try{
    if(mode==='read')console.log(JSON.stringify(j.read()));
    if(mode==='crash')j.set(j.read().token,{[FLAG]:false});
    if(mode==='save')console.log(JSON.stringify(j.set(j.read().token,{[FLAG]:true})));
  }catch(e){
    console.log(JSON.stringify({error:e.message}));
    process.exitCode=28;
  }
}else{
test('1: persisted save is visible to a new process with untouched defaults',()=>isolated(d=>{
  assert.equal(child(d,'save').status,0);
  const r=child(d,'read');
  assert.equal(r.status,0);
  const v=JSON.parse(r.stdout);
  assert.equal(v.generation,1);
  assert.deepEqual(v.state.local,{[FLAG]:true});
  assert.equal(v.state.remoteRevision,0);
}));
test('2: local false stays authoritative, remote revision decreases are rejected and state survives restart',()=>isolated(d=>{
  const a=openJournal(d,core);
  const b=a.set(a.read().token,{[FLAG]:false});
  const c=a.acceptPeer(b.token,peer(11,{[FLAG]:true,[BADGE]:false}));
  assert.equal(val(c),false); assert.equal(val(c,BADGE),false);
  const bytes=all(d);
  assert.throws(()=>a.acceptPeer(c.token,peer(10,{[FLAG]:true})));
  assert.throws(()=>a.acceptPeer(c.token,peer(11,{[FLAG]:false})));
  assert.throws(()=>a.acceptPeer(c.token,peer(12,{[DIAG]:true})));
  assert.deepEqual(all(d),bytes);
  assert.equal(JSON.parse(child(d,'read').stdout).state.remoteRevision,11);
}));
test('3: legacy migration preserves false, rejects non-booleans, only imports local layer',()=>isolated(d=>{
  const a=openJournal(d,core);
  const s=a.acceptPeer(a.read().token,peer(14,{[BADGE]:false}));
  const v1=a.importLocal(s.token,JSON.stringify({version:1,flags:{banner:false,debug:true}}));
  assert.equal(val(v1),false); assert.equal(val(v1,DIAG),true);
  assert.equal(v1.state.remoteRevision,14);
  const v2=a.importLocal(v1.token,JSON.stringify({version:2,remoteRevision:200,local:{[FLAG]:true},remote:{[BADGE]:true}}));
  assert.equal(v2.remoteWatermark,14); assert.equal(val(v2,BADGE),false);
  const bytes=all(d);
  for(const bad of [
    '{"version":1,"flags":{"banner":0}}','{"version":1,"flags":{"banner":"false"}}',
    '{"version":1,"flags":{"banner":true,"banner":false}}','{"version":3,"flags":{}}'
  ]) assert.throws(()=>a.importLocal(v2.token,bad));
  assert.deepEqual(all(d),bytes);
  assert.equal(JSON.parse(a.exportLocal()).remoteRevision,0);
}));
test('4: malformed current restores previous snapshot at burned generation; malformed backup also fails closed',()=>isolated(d=>{
  const a=openJournal(d,core);
  const s=a.set(a.read().token,{[FLAG]:true});
  const newest=a.set(s.token,{[FLAG]:false});
  fs.writeFileSync(path.join(d,'current.json'),'{"truncated":');
  const recovered=a.read();
  assert.equal(recovered.source,'backup'); assert.equal(val(recovered),true);
  assert.equal(recovered.generation,newest.generation);
  assert.throws(()=>a.set(s.token,{[FLAG]:false}));
  fs.writeFileSync(path.join(d,'last-good.json'),'{}\n');
  const bytes=all(d);
  assert.throws(()=>a.read()); assert.throws(()=>a.set(recovered.token,{[FLAG]:false}));
  assert.deepEqual(all(d),bytes);
}));
test('5: whole-state rollback preserves newer remote watermark; stale writes cannot resurrect rollback target',()=>isolated(d=>{
  const a=openJournal(d,core);
  const s=a.acceptPeer(a.read().token,peer(4,{[FLAG]:true}));
  const s2=a.acceptPeer(s.token,peer(5,{[FLAG]:false,[BADGE]:false}));
  const r=a.rollback(s2.token);
  assert.equal(val(r),true); assert.equal(r.state.remoteRevision,4);
  assert.equal(r.remoteWatermark,5);
  assert.throws(()=>a.acceptPeer(r.token,peer(5,{[FLAG]:false})));
  assert.throws(()=>a.set(s2.token,{[DIAG]:true}));
  const newRemote=a.acceptPeer(r.token,peer(6,{[FLAG]:false}));
  assert.equal(val(newRemote),false);
}));
test('6: thrown prepublish I/O fault cannot publish and returns no durable success',()=>isolated(d=>{
  const a=openJournal(d,core);
  const s=a.set(a.read().token,{[FLAG]:true});
  let seen=false;
  const f=openJournal(d,core,{fault:(point)=>{if(point==='before-publish'){seen=true;throw Error('test-io');}}});
  assert.throws(()=>f.set(s.token,{[FLAG]:false}),/test-io/);
  assert.equal(seen,true);
  const r=JSON.parse(child(d,'read').stdout);
  assert.equal(r.state.local[FLAG],true);
  assert.ok(r.generation>s.generation);
  assert.throws(()=>a.set(s.token,{[FLAG]:false}));
}));
test('7: actual kill preserves committed state; deliberate manual lock recovery after reaped child',()=>isolated(d=>{
  const a=openJournal(d,core);
  const s=a.set(a.read().token,{[FLAG]:true});
  assert.equal(child(d,'crash').signal,'SIGKILL');
  const before=all(d), locked=JSON.parse(child(d,'read').stdout);
  assert.equal(locked.state.local[FLAG],true);
  assert.throws(()=>a.set(locked.token,{[FLAG]:false}),/writer-busy/);
  assert.deepEqual(all(d),before);
  // Both this parent and a reaped child were the only possible writers in the private fixture.
  // Preserve any lock contents aside before manual lock recovery; never unlink an unverified live lock.
  fs.renameSync(path.join(d,'.writer-lock'),path.join(d,'.abandoned-lock-after-reap'));
  const r=JSON.parse(child(d,'read').stdout);
  assert.equal(r.state.local[FLAG],true);
  assert.ok(r.generation>s.generation);
  assert.throws(()=>a.set(s.token,{[FLAG]:false}));
  assert.equal(val(a.set(r.token,{[FLAG]:false})),false);
}));
test('8: a process observing old value during a write cannot obtain an accepted token for the new state',()=>isolated(d=>{
  const a=openJournal(d,core);
  const s=a.set(a.read().token,{[FLAG]:true});
  let concurrent;
  const f=openJournal(d,core,{fault:point=>{
    if(point!=='before-publish')return;
    const result=child(d,'read');
    assert.ok(result.status===0||result.status===28);
    concurrent=JSON.parse(result.stdout);
  }});
  const newest=f.set(s.token,{[FLAG]:false});
  if(concurrent.error){assert.match(concurrent.error,/busy|retry|locked/);return;}
  if(concurrent.state.local[FLAG]===true) assert.throws(()=>a.set(concurrent.token,{[FLAG]:true}));
  assert.equal(val(newest),false);
}));
test('9: after acknowledged rollback, torn current falls back to the same rolled-back state',()=>isolated(d=>{
  const a=openJournal(d,core);
  const s=a.acceptPeer(a.read().token,peer(41,{[FLAG]:false,[BADGE]:true}));
  const changed=a.acceptPeer(s.token,peer(42,{[FLAG]:true,[BADGE]:false}));
  assert.equal(val(changed),true);
  const restored=a.rollback(changed.token);
  assert.equal(val(restored),false);
  assert.equal(restored.remoteWatermark,42);
  fs.writeFileSync(path.join(d,'current.json'),'{"torn":');
  const restarted=child(d,'read');
  assert.equal(restarted.status,0);
  const disk=JSON.parse(restarted.stdout);
  assert.equal(disk.source,'backup');
  assert.deepEqual(disk.state,JSON.parse(JSON.stringify(restored.state)));
  assert.equal(disk.remoteWatermark,42);
  assert.equal(disk.generation,restored.generation);
  assert.throws(()=>a.acceptPeer(disk.token,peer(42,{[FLAG]:true})));
}));

}
