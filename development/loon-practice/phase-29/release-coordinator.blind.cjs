'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {createCoordinator,fixture}=require(resolve(process.argv[2]));
const {transitions}=require(resolve(process.argv[3]));
const REPORT=[];
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const take=(out,s)=>{assert.equal(out.ok,true,out.reason);assert.equal(out.snapshot,s.read());return out.snapshot;};
function flags(x,event,archive){assert.deepEqual(x.flags,{events:event,archives:archive});assert(Object.isFrozen(x));assert(Object.isFrozen(x.flags));}
function deny(out,s,old){assert.equal(out.ok,false,out.reason);assert.equal(s.read(),old);assert.equal(out.snapshot,old);assert(s.isCurrent(old));}
test('sealed release transition preserves independent explicit switches across install and exact rollback',()=>{
 const c=createCoordinator(),start=c.read();assert.equal(start.version,transitions[0].version);assert.equal(start.generation,transitions[0].generation);
 flags(start,...transitions[0].flags);assert.equal(start.releaseId,null);assert.equal(start.manifestDigest,null);
 const one=take(c.install(start.generation,fixture(1)),c);assert.equal(one.version,1);flags(one,false,false);
 const pub1=take(c.configure(one.generation,{version:1,flags:{events:true,archives:false}}),c);flags(pub1,true,false);
 assert(pub1.generation>one.generation);assert.equal(pub1.manifestDigest,one.manifestDigest);
 const two=take(c.install(pub1.generation,fixture(2)),c);flags(two,true,false);assert.equal(two.version,2);
 assert.notEqual(two.manifestDigest,pub1.manifestDigest);assert.notEqual(two.releaseId,pub1.releaseId);
 const pub2=take(c.configure(two.generation,{version:2,flags:{events:false,archives:true}}),c);flags(pub2,false,true);
 const previous=take(c.rollback(pub2.generation,1),c);assert.equal(previous.version,1);flags(previous,true,false);
 assert.equal(previous.manifestDigest,pub1.manifestDigest);assert.equal(previous.releaseId,pub1.releaseId);assert(previous.generation>pub2.generation);
 assert(!c.isCurrent(pub1));assert(!c.isCurrent(pub2));assert(c.isCurrent(previous));assert(!c.isCurrent({...previous}));
});
test('partial, mismatched and stale release acquisition never corrupts flags, assets or generation',()=>{
 const c=createCoordinator(),now=take(c.install(c.read().generation,fixture(1)),c);
 const prior=Buffer.from(c.readAsset('policy',now));assert(prior.length>0);
 const missing=fixture(2);assert.equal(missing.assets.delete('policy'),true);
 deny(c.install(now.generation,missing),c,now);
 const corrupt=fixture(2),bad=Buffer.from(corrupt.assets.get('policy'));assert(bad.length>0);bad[bad.length>>1]^=1;corrupt.assets.set('policy',bad);
 deny(c.install(now.generation,corrupt),c,now);
 deny(c.install(now.generation-1,fixture(2)),c,now);
 deny(c.rollback(now.generation,2),c,now);
 assert.deepEqual(c.readAsset('policy',now),prior);
});
test('wrong version and malformed option types reject while no-op retains exact frozen snapshot',()=>{
 const c=createCoordinator(),now=take(c.install(c.read().generation,fixture(1)),c);
 for(const x of [
  {version:2,flags:{events:true,archives:true}},
  {version:1,flags:{events:'true',archives:false}},
  {version:1,flags:{events:false,archives:false,unknown:true}},
 ])deny(c.configure(now.generation,x),c,now);
 const same=take(c.configure(now.generation,{version:1,flags:{events:false,archives:false}}),c);
 assert.equal(same,now);assert.equal(same.generation,now.generation);
});
test('assets never originate from caller buffers or outdated snapshot after valid upgrade',()=>{
 const c=createCoordinator(),own=fixture(1);
 const now=take(c.install(c.read().generation,own),c);
 const pristine=Buffer.from(c.readAsset('schema',now));
 const supplied=own.assets.get('schema');assert(supplied.length>0);supplied[0]^=1;
 const exposed=c.readAsset('schema',now);assert(Buffer.isBuffer(exposed));exposed.fill(0);
 assert.deepEqual(c.readAsset('schema',now),pristine);
 const future=take(c.install(now.generation,fixture(2)),c);
 assert.equal(c.readAsset('schema',now),null);assert.equal(c.readAsset('schema',{...future}),null);
 assert.equal(c.readAsset('unexpected',future),null);
 assert(!c.isCurrent(now));assert(c.isCurrent(future));
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
