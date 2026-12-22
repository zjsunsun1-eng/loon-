'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {createHash}=require('node:crypto');
const [moduleFile,worker,dir,args,faultStage]=process.argv.slice(2);
const {createAssetStore}=require(path.resolve(moduleFile));
function bundle(id,content){
 const bytesMap=new Map(content.map(([name,val])=>[name,Buffer.from(val)]));
 const manifest={id,assets:content.map(([name,val,dependsOn=[]])=>({name,size:bytesMap.get(name).length,sha256:createHash('sha256').update(bytesMap.get(name)).digest('hex'),dependsOn}))};
 return {manifest,bytesMap};
}
if(worker==='worker'){
 const {gen,id,content}=JSON.parse(args);
 const {manifest,bytesMap}=bundle(id,content);
 const original=createAssetStore(dir,{fault:p=>{
  if(p!==faultStage)return;
  fs.writeSync(1,'READY '+p+'\n');Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0);
 }});
 console.log(JSON.stringify(original.activate(gen,manifest,bytesMap)));return;
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'p24-blind-'));
const REPORT=[],running=new Set();
const oldContent=[['view','source-old',['base']],['base',[0,255,127]]];
const newContent=[['view','source-new',['base']],['base',[5,1,9]]];
const assetsFile='asset-state.json',lockFile='asset-store.lock';
const f=(name)=>{const d=path.join(tmp,name);fs.mkdirSync(d);return {d,store:createAssetStore(d)};};
function main(name){
 const k=f(name);const b=bundle('version-a',oldContent);
 const result=k.store.activate(0,b.manifest,b.bytesMap);
 assert.equal(result.status,'ok');assert.deepEqual(result.active,b.manifest);assert.equal(result.previous,null);
 return {...k,b};
}
const reject=(out,reason)=>assert.deepEqual(out,{status:'rejected',reason});
const unavailable=(out,reason)=>assert.deepEqual(out,{status:'unavailable',reason});
async function test(name,fn){try{await fn();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});for(const p of running)p.kill('SIGKILL');}}
function start(d,gen,id,content,when){
 const child=spawn(process.execPath,[__filename,moduleFile,'worker',d,JSON.stringify({gen,id,content}),when??'never'],{stdio:['ignore','pipe','pipe']});
 running.add(child);let output='',err='',signalReady;
 const ready=new Promise(resolve=>{signalReady=resolve;});
 child.stdout.on('data',x=>{output+=x;if(output.includes('READY '+when+'\n'))signalReady();});child.stderr.on('data',x=>err+=x);
 const closed=new Promise(resolve=>child.once('close',(code,signal)=>{running.delete(child);resolve({code,signal,output,err});}));
 return {child,closed,ready};
}
function finishResult({code,output,err}){assert.equal(code,0,err);return JSON.parse(output);}
async function barrier(p,stage){
 let timer;
 try{
  const r=await Promise.race([p.ready.then(()=>({ready:true})),p.closed,new Promise(resolve=>{timer=setTimeout(()=>resolve({timeout:true}),2500);})]);
  assert(r.ready,stage+' '+JSON.stringify(r));
 }finally{clearTimeout(timer);}
}
async function kill(p){assert(p.child.kill('SIGKILL'));assert.equal((await p.closed).signal,'SIGKILL');}
(async()=>{
 await test('initial state, ordered dependency manifest, activation CAS, repeated rollback and configuration untouched',()=>{
  const {d,store}=f('lifecycle');
  const settings=path.join(d,'settings.json');const pref=Buffer.from([0,0xff,13,10,0x7b,13]);fs.writeFileSync(settings,pref);
  assert.deepEqual(store.read(),{status:'ok',generation:0,active:null,previous:null});
  reject(store.rollback(0),'no-rollback');
  const a=bundle('version-a',oldContent),b=bundle('version-b',newContent);
  assert.deepEqual(store.activate(0,a.manifest,a.bytesMap),{status:'ok',generation:1,active:a.manifest,previous:null});
  reject(store.activate(0,b.manifest,b.bytesMap),'stale-generation');
  assert.deepEqual(store.activate(1,b.manifest,b.bytesMap),{status:'ok',generation:2,active:b.manifest,previous:a.manifest});
  reject(store.rollback(1),'stale-generation');
  assert.deepEqual(store.rollback(2),{status:'ok',generation:3,active:a.manifest,previous:b.manifest});
  assert.deepEqual(store.rollback(3),{status:'ok',generation:4,active:b.manifest,previous:a.manifest});
  assert.deepEqual(createAssetStore(d).read(),{status:'ok',generation:4,active:b.manifest,previous:a.manifest});
  assert.deepEqual(fs.readFileSync(settings),pref);
 });
 await test('bad lengths, SHA, extra and missing bytes-map entries do not alter the stored state',()=>{
  const {d,store}=main('mismatch');const state=store.read(),saved=fs.readFileSync(path.join(d,assetsFile));
  const cases=[
   b=>b.bytesMap.set('view',Buffer.from('mismatch!!')),
   b=>{b.manifest.assets[0].size+=1;},
   b=>{b.manifest.assets[0].sha256='f'.repeat(64);},
   b=>b.bytesMap.set('extra',Buffer.from('unexpected')),
   b=>b.bytesMap.delete('base'),
   b=>b.bytesMap.set('base',new Uint8Array(3)),
   b=>{b.manifest.id='version-a';},
  ];
  for(const mutate of cases){
   const b=bundle('version-b',newContent);mutate(b);
   reject(store.activate(1,b.manifest,b.bytesMap),'invalid-update');
   assert.deepEqual(store.read(),state);assert.deepEqual(fs.readFileSync(path.join(d,assetsFile)),saved);
  }
 });
 await test('cyclic, self, ambiguous, missing and malformed dependency/name/IDs are rejected',()=>{
  const {store}=main('dag');
  for(const contents of [
   [['one','a',['two']],['two','b',['one']]],
   [['one','a',['one']]],
   [['one','a',['two','two']],['two','b']],
   [['one','a',['two']]],
   [['one','a'],['one','b']],
   [['../unsafe','z']],
  ]){
   const b=bundle('version-b',contents);
   reject(store.activate(1,b.manifest,b.bytesMap),'invalid-update');
  }
  const aside=bundle('other!',[['one','x']]);reject(store.activate(1,aside.manifest,aside.bytesMap),'invalid-update');
  assert.equal(store.read().generation,1);
 });
 await test('inclusive per-asset and combined size ties and asset-count limits',()=>{
  const {store}=f('caps');
  const edge=256*1024, four=Array.from({length:4},(_,i)=>['asset-'+i,Buffer.alloc(edge,i)]);
  const max=bundle('size-exact',four);
  assert.equal(store.activate(0,max.manifest,max.bytesMap).status,'ok');
  for(const contents of [
   [['large',Buffer.alloc(edge+1)]],
   [...four,['tiny',Buffer.alloc(1)]],
   Array.from({length:17},(_,i)=>['asset-'+i,Buffer.alloc(0)]),
   [],
  ]){
   const candidate=bundle('invalid-size',contents);
   reject(store.activate(1,candidate.manifest,candidate.bytesMap),'invalid-update');
  }
 });
 await test('invalid persisted state is never treated as initial or overwritten by activate/rollback',()=>{
  const {d,store}=main('corrupt'), file=path.join(d,assetsFile);
  const truncated=Buffer.from('{"broken":');fs.writeFileSync(file,truncated);
  unavailable(store.read(),'invalid-state');
  const b=bundle('version-b',newContent);
  unavailable(store.activate(1,b.manifest,b.bytesMap),'invalid-state');unavailable(store.rollback(1),'invalid-state');
  assert.deepEqual(fs.readFileSync(file),truncated);
 });
 await test('persisted previous bundle with same-size altered data fails closed before rollback',()=>{
  const {d,store}=main('stored-digest'), file=path.join(d,assetsFile);
  const b=bundle('version-b',newContent);
  assert.equal(store.activate(1,b.manifest,b.bytesMap).status,'ok');
  const obj=JSON.parse(fs.readFileSync(file,'utf8'));
  const bytes=Buffer.from(obj.previous.bytes[0],'base64');bytes[0]^=1;obj.previous.bytes[0]=bytes.toString('base64');
  const altered=Buffer.from(JSON.stringify(obj));fs.writeFileSync(file,altered);
  unavailable(store.read(),'invalid-state');unavailable(store.rollback(2),'invalid-state');
  assert.deepEqual(fs.readFileSync(file),altered);
 });
 await test('two independent writers at same generation produce only one committed generation',async()=>{
  const {d,store}=main('race');
  const a=start(d,1,'race-a',newContent),b=start(d,1,'race-b',newContent);
  const out=(await Promise.all([a.closed,b.closed])).map(finishResult);
  assert.equal(out.filter(x=>x.status==='ok').length,1);
  const miss=out.find(x=>x.status!=='ok');
  assert.equal(miss.status,'rejected');assert(['busy','stale-generation'].includes(miss.reason));
  const snapshot=store.read();assert.equal(snapshot.generation,2);
  assert.equal(snapshot.active.id,out.find(x=>x.status==='ok').active.id);
  assert.equal(snapshot.previous.id,'version-a');
 });
 for(const stage of ['before-publish','after-publish'])await test('verified worker death '+stage+' preserves an exact recognized generation',async()=>{
  const {d,store,b}=main(stage);
  const next=bundle('version-b',newContent);
  const job=start(d,1,'version-b',newContent,stage);
  await barrier(job,stage);
  const competitor=start(d,1,'competing',newContent);
  reject(finishResult(await competitor.closed),'busy');
  await kill(job);
  const after=stage==='after-publish';
  const expected=after?{status:'ok',generation:2,active:next.manifest,previous:b.manifest}:{status:'ok',generation:1,active:b.manifest,previous:null};
  assert.deepEqual(store.read(),expected);
  reject(store.activate(expected.generation,bundle('refused',newContent).manifest,next.bytesMap),'busy');
  fs.renameSync(path.join(d,lockFile),path.join(d,lockFile+'.blind-quarantine'));
  const admitted=bundle('admitted',newContent);
  const commit=store.activate(expected.generation,admitted.manifest,admitted.bytesMap);
  assert.equal(commit.status,'ok');assert.equal(commit.generation,expected.generation+1);assert.equal(commit.previous.id,expected.active.id);
 });
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>{for(const p of running)p.kill('SIGKILL');fs.rmSync(tmp,{recursive:true,force:true});});
