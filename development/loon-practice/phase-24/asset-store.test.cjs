'use strict';
const T=require('node:test'), A=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path'), os=require('node:os'),cp=require('node:child_process');
const {createHash}=require('node:crypto');
const {createAssetStore}=require('./asset-store.cjs');
const calc=b=>createHash('sha256').update(b).digest('hex');
function bundle(id,s){
 const b=Buffer.from(s), empty=Buffer.alloc(0);
 return [{id,assets:[{name:'html',size:b.length,sha256:calc(b),dependsOn:['css']},{name:'css',size:0,sha256:calc(empty),dependsOn:[]}]},
         new Map([['html',b],['css',empty]])];
}
function setup(t){
 const dir=fs.mkdtempSync(path.join(process.env.P24_TMP||os.tmpdir(),'asset-offline-test-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));return dir;
}
const workerCode=`
const fs=require('node:fs'),path=require('node:path');
const {createAssetStore}=require(process.argv[1]);
const {createHash}=require('node:crypto');
const dir=process.argv[2], mode=process.argv[3], version=process.argv[4];
const payload=Buffer.from(version), hash=createHash('sha256').update(payload).digest('hex');
const fault=point=>{if(point!==mode)return; fs.writeFileSync(path.join(dir,'marker'),point);
 Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0);};
const s=createAssetStore(dir,{fault});
process.stdout.write(JSON.stringify(s.activate(1,{id:version,assets:[{name:'data',size:payload.length,sha256:hash,dependsOn:[]}]},new Map([['data',payload]]))));
`;
const program=()=>process.env.P24_IMPL||require.resolve('./asset-store.cjs');
function child(dir,mode,version){
 const p=cp.spawn(process.execPath,['-e',workerCode,program(),dir,mode,version],{stdio:['ignore','pipe','pipe']});
 let out='',err='';p.stdout.on('data',x=>{out+=x});p.stderr.on('data',x=>{err+=x});
 const exited=new Promise((resolve,reject)=>{p.on('error',reject);p.on('close',(code,signal)=>resolve({code,signal,out,err}));});
 return {p,exited};
}
async function marker(t,dir,proc){
 t.after(()=>{if(proc.p.exitCode===null&&proc.p.signalCode===null)proc.p.kill('SIGKILL');});
 for(let i=0;i<150;i++){if(fs.existsSync(path.join(dir,'marker')))return;
  if(proc.p.exitCode!==null||proc.p.signalCode!==null)throw Error((await proc.exited).err);
  await new Promise(r=>setTimeout(r,12));}
 throw Error('marker-timeout');
}
T('cold read, all bundle bytes, CAS and exact settings through rollback',t=>{
 const dir=setup(t), a=createAssetStore(dir), cfg=Buffer.from([0,255,31,10]);
 fs.writeFileSync(path.join(dir,'settings.json'),cfg);
 A.deepEqual(a.read(),{status:'ok',generation:0,active:null,previous:null});
 A.deepEqual(a.rollback(0),{status:'rejected',reason:'no-rollback'});
 const first=bundle('one','old'), next=bundle('two','new');
 A.deepEqual(a.activate(0,...first),{status:'ok',generation:1,active:first[0],previous:null});
 A.equal(a.activate(0,...next).reason,'stale-generation');
 A.equal(createAssetStore(dir).activate(1,...next).generation,2);
 const saved=JSON.parse(fs.readFileSync(path.join(dir,'asset-state.json'),'utf8'));
 A.deepEqual(Buffer.from(saved.active.bytes[0],'base64'),next[1].get('html'));
 A.deepEqual(Buffer.from(saved.previous.bytes[0],'base64'),first[1].get('html'));
 A.deepEqual(a.rollback(2),{status:'ok',generation:3,active:first[0],previous:next[0]});
 A.deepEqual(createAssetStore(dir).read().active,first[0]);
 A.deepEqual(fs.readFileSync(path.join(dir,'settings.json')),cfg);
});
T('bad digest/size/extra assets/missing dependency/DAG cycle leave exact prior file',t=>{
 const dir=setup(t), a=createAssetStore(dir);a.activate(0,...bundle('one','old'));
 const file=path.join(dir,'asset-state.json'), before=fs.readFileSync(file);
 for(const alter of [
 (m,b)=>b.set('html',Buffer.from('bad')), (m,b)=>b.set('html',Buffer.from('long')),
 (m,b)=>b.set('extra',Buffer.alloc(0)),(m,b)=>b.delete('css'),
 m=>m.assets[0].dependsOn=['missing'],m=>m.assets[1].dependsOn=['html'],
 m=>m.assets[0].dependsOn=['css','css'],m=>m.assets[1].name='html',
 m=>m.assets[0].sha256=m.assets[0].sha256.toUpperCase(),
 m=>m.assets[0].name='../outside', m=>m.id='two\n'
 ]){
  const b=bundle('two','new');alter(...b);
  A.deepEqual(a.activate(1,...b),{status:'rejected',reason:'invalid-update'});
  A.deepEqual(fs.readFileSync(file),before);
 }
});
T('corrupted previous or truncated snapshot blocks even a valid replacement',t=>{
 const dir=setup(t),a=createAssetStore(dir);
 a.activate(0,...bundle('one','old'));a.activate(1,...bundle('two','new'));
 const file=path.join(dir,'asset-state.json');
 const saved=JSON.parse(fs.readFileSync(file,'utf8'));
 saved.previous.bytes[0]='YWFh';fs.writeFileSync(file,JSON.stringify(saved));
 A.deepEqual(a.read(),{status:'unavailable',reason:'invalid-state'});
 A.deepEqual(a.activate(2,...bundle('three','more')),{status:'unavailable',reason:'invalid-state'});
 fs.writeFileSync(file,'{"generation":2');
 A.equal(a.rollback(2).reason,'invalid-state');
});
T('lock contention is process-level; after success same old generation cannot update',async t=>{
 const dir=setup(t),a=createAssetStore(dir);a.activate(0,...bundle('one','old'));
 const held=child(dir,'before-publish','two');await marker(t,dir,held);
 const peer=await child(dir,'none','three').exited;
 A.equal(peer.code,0,peer.err);A.deepEqual(JSON.parse(peer.out),{status:'rejected',reason:'busy'});
 A.equal(a.read().active.id,'one');held.p.kill('SIGKILL');A.equal((await held.exited).signal,'SIGKILL');
 A.deepEqual(a.activate(1,...bundle('three','new')),{status:'rejected',reason:'busy'});
 fs.renameSync(path.join(dir,'asset-store.lock'),path.join(dir,'quarantined-lock'));
 A.equal(a.activate(1,...bundle('three','new')).generation,2);A.equal(a.activate(1,...bundle('four','new')).reason,'stale-generation');
});
T('process kill immediately after publish: complete new bundle readable and rollback after quiescence',async t=>{
 const dir=setup(t),a=createAssetStore(dir);a.activate(0,...bundle('one','old'));
 const held=child(dir,'after-publish','two');await marker(t,dir,held);
 held.p.kill('SIGKILL');A.equal((await held.exited).signal,'SIGKILL');
 const restarted=createAssetStore(dir);A.equal(restarted.read().active.id,'two');A.equal(restarted.read().generation,2);
 A.equal(restarted.rollback(2).reason,'busy');
 fs.renameSync(path.join(dir,'asset-store.lock'),path.join(dir,'quarantined-lock'));
 A.equal(restarted.rollback(2).active.id,'one');
});
T('pre/post-publication fault errors do not misreport commit state',t=>{
 const dir=setup(t),a=createAssetStore(dir);
 const before=createAssetStore(dir,{fault(p){if(p==='before-publish')throw Error('synthetic');}});
 A.equal(before.activate(0,...bundle('one','old')).reason,'io-error');A.equal(a.read().generation,0);
 const after=createAssetStore(dir,{fault(p){if(p==='after-publish')throw Error('synthetic');}});
 A.equal(after.activate(0,...bundle('one','old')).reason,'commit-uncertain');A.equal(a.read().generation,1);
});
