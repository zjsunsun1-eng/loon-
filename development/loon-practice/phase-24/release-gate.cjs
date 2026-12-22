'use strict';
// Synthetic offline catalog gate around the independent asset store. No real deployment.
// catalog is trusted, caller-owned release ordinal mapping; not inferred from version strings.
const {inspect}=require('./release-evidence.js');
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const label=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,31}$/.test(x);
const channels=['stable','candidate','experimental'];
function record(c,id){if(!c||!Object.hasOwn(c,id))return null;const x=c[id];return x&&Number.isSafeInteger(x.ordinal)&&x.ordinal>=0&&channels.includes(x.channel)?x:null;}
function deny(reason){return {status:'rejected',reason};}
function guardedActivate(store,expected,catalog,{releaseId,channel,manifest,observations,mapping}){
 try{
  if(!label(releaseId)||!channels.includes(channel)||manifest?.channel!==channel||!Array.isArray(manifest.assets))return deny('scope');
  const target=record(catalog,releaseId);if(!target||target.channel!==channel)return deny('catalog');
  const state=store.read();if(state.status!=='ok'||state.generation!==expected)return deny('stale-or-unavailable');
  if(state.active){
   const old=record(catalog,state.active.id);if(!old||old.channel!==channel)return deny('catalog');
   if(target.ordinal<=old.ordinal)return deny('not-upgrade');
  }
  const report=inspect(manifest,observations);
  if(!report.ok||report.assets.some(x=>['source','remote','download'].some(k=>x.stages[k]!=='matched')))return deny('evidence-incomplete');
  const assets=manifest.assets.map(x=>{
   if(!label(x.id)||!sha(x.digest)||!(mapping instanceof Map))throw Error();
   const b=mapping.get(x.id);if(!Buffer.isBuffer(b))throw Error();
   return {name:x.id,size:b.length,sha256:x.digest,dependsOn:(x.dependsOn??[]).map(d=>d.id)};
  });
  // Actual bytes, complete bundle validation, concurrency and commit are delegated to store.
  return store.activate(expected,{id:releaseId,assets},mapping);
 }catch{return deny('invalid');}
}
function guardedRollback(store,expected,catalog,{channel,targetId}){
 try{
  if(!channels.includes(channel)||!label(targetId))return deny('scope');
  const s=store.read();if(s.status!=='ok'||s.generation!==expected)return deny('stale-or-unavailable');
  if(!s.active||s.previous?.id!==targetId)return deny('rollback-target');
  if(record(catalog,s.active.id)?.channel!==channel||record(catalog,targetId)?.channel!==channel)return deny('catalog');
  return store.rollback(expected);
 }catch{return deny('invalid');}
}
module.exports={guardedActivate,guardedRollback};
