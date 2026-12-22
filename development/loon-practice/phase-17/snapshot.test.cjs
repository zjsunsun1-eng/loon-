'use strict';
const test=require('node:test'),a=require('node:assert/strict'),{base,update,session}=require('./snapshot.cjs');
test('explicit local false overrides upstream true but not sibling default',()=>{
 const x=update(base,{epoch:4,flags:{banner:true,badge:true}});
 a.equal(session(x,{banner:false}).banner,false);a.equal(session(x,{banner:false}).badge,true);
});
test('old, repeated and invalid versions never replace previous exact snapshot',()=>{
 const x=update(base,{epoch:8,flags:{badge:true}});for(const epoch of [2,8,2.9,'10',Number.MAX_SAFE_INTEGER+1])a.equal(update(x,{epoch,flags:{badge:false}}),x);
});
test('unknown key invalidates whole update, not only its own value',()=>{
 a.equal(update(base,{epoch:2,flags:{banner:true,other:true}}),base);
});
test('accessor field is not invoked',()=>{
 let n=0;const x={epoch:2};Object.defineProperty(x,'flags',{get(){n++;return {banner:true}}});
 a.equal(update(base,x),base);a.equal(n,0);
});
test('invalid local settings do not overwrite last valid remote snapshot',()=>{
 const x=update(base,{epoch:1,flags:{banner:true}});a.equal(session(x,{banner:'false'}),x.flags);
});
test('accepted snapshots are immutable, rollback to own prior object is explicit and standalone',()=>{
 const x=update(base,{epoch:2,flags:{banner:true}}),y=update(x,{epoch:3,flags:{badge:true}});
 a.equal(session(y,{}).badge,true);a.equal(session(x,{}).badge,false);a.ok(Object.isFrozen(x.flags));
});
