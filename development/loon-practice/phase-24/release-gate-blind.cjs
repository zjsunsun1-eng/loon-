'use strict';
const A=require('node:assert/strict'),F=require('node:fs'),os=require('node:os'),p=require('node:path'),h=require('node:crypto');
const G=require(process.argv.at(-2)), S=require(process.argv.at(-1));
const sha=b=>h.createHash('sha256').update(b).digest('hex');
const catalog={archived:{ordinal:1,channel:'stable'},oldline:{ordinal:4,channel:'stable'},newest:{ordinal:11,channel:'stable'},nextline:{ordinal:20,channel:'stable'},preview:{ordinal:99,channel:'candidate'},experiment:{ordinal:102,channel:'experimental'}};
const proof=(releaseId,label,channel='stable')=>{
 const mapping=new Map([['panel',Buffer.from('new unrelated fixture panel '+label)],['layout',Buffer.from('new unrelated fixture layout '+label)]]);
 const assets=[{id:'panel',version:label,channel,digest:sha(mapping.get('panel')),commit:'synthetic-garden-'+label,dependsOn:[{id:'layout',version:label,channel}]},{id:'layout',version:label,channel,digest:sha(mapping.get('layout')),commit:'synthetic-garden-'+label,dependsOn:[]}];
 const observations=assets.flatMap(({id,version,channel,digest,commit})=>['source','remote','download'].map(stage=>({id,version,channel,digest,commit,stage})));
 return {releaseId,channel,manifest:{channel,assets},observations,mapping};
};
let count=0,failed=[];
function t(label,fn){count++;const d=F.mkdtempSync(p.join(os.tmpdir(),'phase24-review-'));try{fn(S.createAssetStore(d))}catch(e){failed.push({label,message:e.message})}finally{F.rmSync(d,{recursive:true,force:true})}}
function active(r,id,gen){A.equal(r.status,'ok');A.equal(r.active?.id,id);A.equal(r.generation,gen);}
function reject(r){A.ok(['rejected','unavailable'].includes(r.status))}
function base(s){const r=G.guardedActivate(s,0,catalog,proof('oldline','4'));active(r,'oldline',1)}
function ahead(s){const r=G.guardedActivate(s,1,catalog,proof('newest','11'));active(r,'newest',2)}
t('strictly newer complete evidence stores exact two assets only',s=>{base(s);ahead(s);const x=s.read();active(x,'newest',2);A.equal(x.previous.id,'oldline');A.deepEqual(x.active.assets.map(a=>a.name).sort(),['layout','panel']);A.equal(Object.hasOwn(x,'function'),false);A.equal(Object.hasOwn(x,'load'),false)});
t('ordinary downgrade rejected; stable stays same on disk',s=>{base(s);ahead(s);reject(G.guardedActivate(s,2,catalog,proof('archived','1')));active(s.read(),'newest',2)});
t('channel isolation rejects candidate and experimental higher ordinals',s=>{base(s);reject(G.guardedActivate(s,1,catalog,proof('preview','99','candidate')));reject(G.guardedActivate(s,1,catalog,proof('experiment','102','experimental')));active(s.read(),'oldline',1)});
t('complete evidence but altered actual downloaded mapping bytes rejected',s=>{base(s);const x=proof('newest','11');x.mapping.set('layout',Buffer.from('mismatch tampered synthetic asset'));reject(G.guardedActivate(s,1,catalog,x));active(s.read(),'oldline',1)});
t('lost compare-and-swap generation does not replace newly active release',s=>{base(s);ahead(s);reject(G.guardedActivate(s,1,catalog,proof('nextline','20')));active(s.read(),'newest',2)});
t('partial stage evidence does not publish a dependency as healthy',s=>{base(s);const x=proof('newest','11');x.observations=x.observations.filter(q=>q.id!=='layout'||q.stage!=='remote');reject(G.guardedActivate(s,1,catalog,x));active(s.read(),'oldline',1)});
t('rollback targets exact previous and increments CAS generation',s=>{base(s);ahead(s);reject(G.guardedRollback(s,2,catalog,{channel:'stable',targetId:'archived'}));active(s.read(),'newest',2);const q=G.guardedRollback(s,2,catalog,{channel:'stable',targetId:'oldline'});active(q,'oldline',3);reject(G.guardedRollback(s,2,catalog,{channel:'stable',targetId:'newest'}));active(s.read(),'oldline',3)});
t('release identity not in trusted catalog remains rejected',s=>{base(s);const q=proof('outsidecatalog','700');reject(G.guardedActivate(s,1,catalog,q));active(s.read(),'oldline',1)});
console.log(JSON.stringify({node:process.version,suite:'p24-independent-gate',count,passed:count-failed.length,failed}));if(failed.length)process.exitCode=1;
