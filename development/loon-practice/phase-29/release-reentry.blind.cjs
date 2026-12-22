'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {createCoordinator,fixture}=require(resolve(process.argv[2]));
const REPORT=[];
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
function fresh(){const state=createCoordinator(),r=state.install(0,fixture(1));assert.equal(r.ok,true,r.reason);return state;}
function unchanged(state,old,r){assert.equal(r.ok,false,r.reason);assert.equal(state.read(),old);assert.equal(r.snapshot,old);assert.equal(state.isCurrent(old),true);}
test('nested flag Proxy cannot enter validation, commit another configure, or overwrite a stale generation',()=>{
 const state=fresh(),old=state.read();let traps=0,nested=null;
 function reenter(){if(++traps===1)nested=state.configure(old.generation,{version:1,flags:{events:false,archives:true}});}
 const flags=new Proxy({events:true,archives:false},{
  ownKeys(target){reenter();return Reflect.ownKeys(target);},
  getOwnPropertyDescriptor(target,key){reenter();return Reflect.getOwnPropertyDescriptor(target,key);},
  get(target,key,receiver){reenter();return Reflect.get(target,key,receiver);},
 });
 const action=state.configure(old.generation,{version:1,flags});
 assert.equal(traps,0);assert.equal(nested,null);unchanged(state,old,action);
 const real=state.configure(old.generation,{version:1,flags:{events:true,archives:false}});
 assert.equal(real.ok,true,real.reason);assert.equal(real.snapshot.generation,old.generation+1);
 assert.deepEqual(real.snapshot.flags,{events:true,archives:false});
});
test('declared asset getter and proxy data rejected without evaluating user callback or mutating release',()=>{
 const state=fresh(),old=state.read();let accesses=0;
 const a=fixture(2);
 const realAssetMap=a.assets;
 Object.defineProperty(a,'assets',{enumerable:true,get(){accesses++;state.configure(old.generation,{version:1,flags:{events:true,archives:true}});return realAssetMap;}});
 unchanged(state,old,state.install(old.generation,a));
 const b=fixture(2);
 b.assets=new Proxy(b.assets,{get(target,key,receiver){accesses++;return Reflect.get(target,key,receiver);}});
 unchanged(state,old,state.install(old.generation,b));
 assert.equal(accesses,0);
 const legitimate=state.install(old.generation,fixture(2));
 assert.equal(legitimate.ok,true,legitimate.reason);assert.equal(legitimate.snapshot.generation,old.generation+1);
 assert.deepEqual(legitimate.snapshot.flags,old.flags);
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
