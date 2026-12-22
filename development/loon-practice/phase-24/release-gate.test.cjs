'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),{test}=require('node:test'),assert=require('node:assert/strict');
const {createAssetStore}=require('./asset-store.cjs'),{guardedActivate,guardedRollback}=require('./release-gate.cjs'),Evidence=require('./release-evidence.js');
const base=process.env.PREVIOUS_PHASES||path.resolve(__dirname,'..');
const Adapter=require(path.join(base,'phase-18','parameter-adapter.js')),Life=require(path.join(base,'phase-20','async-lifecycle.js'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const catalog={first:{ordinal:1,channel:'stable'},second:{ordinal:2,channel:'stable'},candidate:{ordinal:3,channel:'candidate'},experiment:{ordinal:4,channel:'experimental'}};
function bundle(releaseId,channel='stable'){
 const mapping=new Map([['plugin',Buffer.from('plugin/'+releaseId)],['script',Buffer.from('script/'+releaseId)]]);
 const assets=[...mapping].map(([id,b])=>({id,version:releaseId,channel,digest:hash(b),commit:'demo-'+releaseId,dependsOn:id==='plugin'?[{id:'script',version:releaseId,channel}]:[]}));
 const manifest={channel,assets};const observations=assets.flatMap(x=>['source','remote','download'].map(stage=>({id:x.id,version:x.version,channel,digest:x.digest,commit:x.commit,stage})));
 return {releaseId,channel,manifest,observations,mapping};
}
function lab(fn){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'p24-gate-'));try{return fn(dir,createAssetStore(dir));}finally{fs.rmSync(dir,{recursive:true,force:true});}}
test('preflight matches download stages but does not claim load/function',()=>lab((dir,s)=>{
 const x=bundle('first'),e=Evidence.inspect(x.manifest,x.observations);assert(e.ok&&!e.allLinked);assert(e.assets.every(a=>a.stages.load==='missing'&&a.stages.function==='missing'));
 assert.equal(guardedActivate(s,0,catalog,x).status,'ok');assert.equal(s.read().active.id,'first');
}));
test('partial proof, byte mismatch, ordinary downgrade, stale generation preserve committed state',()=>lab((dir,s)=>{
 const x=bundle('first');assert.equal(guardedActivate(s,0,catalog,x).status,'ok');
 const b=bundle('second');b.observations.pop();assert.equal(guardedActivate(s,1,catalog,b).status,'rejected');
 const c=bundle('second');c.mapping.set('script',Buffer.from('tampered'));assert.equal(guardedActivate(s,1,catalog,c).status,'rejected');
 assert.equal(guardedActivate(s,0,catalog,bundle('second')).status,'rejected');assert.equal(guardedActivate(s,1,catalog,bundle('second')).status,'ok');
 assert.equal(guardedActivate(s,2,catalog,bundle('first')).status,'rejected');assert.equal(s.read().active.id,'second');
}));
test('candidate / experimental independent directories and cross-channel rejection',()=>{
 lab((dir,s)=>{assert.equal(guardedActivate(s,0,catalog,bundle('first')).status,'ok');assert.equal(guardedActivate(s,1,catalog,bundle('candidate','candidate')).status,'rejected');assert.equal(s.read().active.id,'first');});
 lab((dir,s)=>{assert.equal(guardedActivate(s,0,catalog,bundle('candidate','candidate')).status,'ok');assert.equal(guardedActivate(s,1,catalog,bundle('experiment','experimental')).status,'rejected');});
 lab((dir,s)=>assert.equal(guardedActivate(s,0,catalog,bundle('experiment','experimental')).status,'ok'));
});
test('explicit previous target rollback verified, settings file unchanged and false migration preserved',()=>lab((dir,s)=>{
 const p=path.join(dir,'settings.json'),raw=Buffer.from('{"enabled":false,"custom": "retained"}\n');fs.writeFileSync(p,raw);
 const old={enabled:{type:'boolean',default:true},custom:{type:'string',default:''}},next={display:{type:'boolean',default:true},custom:{type:'string',default:''}};
 const adapter=Adapter.create(old,next,{enabled:'display'}),data=adapter.decode(raw.toString(),'legacy-json'),m=adapter.migrate(data,2);assert.equal(adapter.effective(m).values.display,false);
 assert.equal(guardedActivate(s,0,catalog,bundle('first')).status,'ok');
 assert.equal(guardedActivate(s,1,catalog,bundle('second')).status,'ok');
 assert.equal(guardedRollback(s,2,catalog,{channel:'stable',targetId:'second'}).status,'rejected');
 assert.equal(guardedRollback(s,2,catalog,{channel:'stable',targetId:'first'}).status,'ok');
 assert.equal(createAssetStore(dir).read().active.id,'first');assert.deepEqual(fs.readFileSync(p),raw);
}));
test('lost store with known previous generation cannot silently reset',()=>lab((dir,s)=>{
 assert.equal(guardedActivate(s,0,catalog,bundle('first')).status,'ok');fs.unlinkSync(path.join(dir,'asset-state.json'));assert.equal(guardedActivate(s,1,catalog,bundle('second')).status,'rejected');
}));
test('prior lifecycle rejects stale candidate activation decision after generation change',async()=>{
 const original={unchanged:true};let generation=1,reply;const scheduler={now:()=>performance.now(),set:(ms,fn)=>setTimeout(fn,Math.ceil(ms)+2),clear:clearTimeout};
 const p=new Promise(resolve=>Life.start({original,generation:1,readGeneration:()=>generation,deadlineMs:100,scheduler,transport(a,cb){reply=cb;},complete:resolve}));
 generation=2;reply(null,{kind:'replace',value:bundle('second')});const r=await p;assert.equal(r.kind,'original');assert.equal(r.value,original);
});
