'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const {createSettings,EXAMPLE_SCHEMA}=require('./settings-core.cjs');
const key='display.banner', badge='display.badge', debug='diagnostics.verbose';
const env=(revision,flags)=>({version:2,revision,flags});
const suite=()=>createSettings(EXAMPLE_SCHEMA);
const code=(c)=>({code:c});
test('defaults and explicit local false take precedence; null restores remote',()=>{
  const c=suite(), s=c.initial();
  assert.deepEqual({...c.effective(s)},{[key]:false,[badge]:true,[debug]:false});
  const remote=c.acceptRemote(s,env(1,{[key]:true}));
  const local=c.setLocal(remote,{[key]:false,[debug]:true});
  assert.equal(c.effective(local)[key],false); assert.equal(c.effective(local)[debug],true);
  assert.equal(c.effective(c.setLocal(local,{[key]:null}))[key],true);
});
test('remote replaces remote-only scope without deleting local',()=>{
  const c=suite(); let s=c.setLocal(c.initial(),{[key]:true});
  s=c.acceptRemote(s,env(5,{[badge]:false}));
  assert.equal(c.effective(s)[badge],false);
  s=c.acceptRemote(s,env(6,{}));
  assert.deepEqual({...c.effective(s)},{[key]:true,[badge]:true,[debug]:false});
});
test('stale, equal, and unsafe remote revisions never publish',()=>{
  const c=suite(), s=c.acceptRemote(c.initial(),env(10,{}));
  for(const n of [0,9,10]) assert.throws(()=>c.acceptRemote(s,env(n,{})),code('E_STALE'));
  for(const n of [-0,1.2,-1,Infinity,Number.MAX_SAFE_INTEGER+1,'20']) {
    assert.throws(()=>c.acceptRemote(s,env(n,{})),code('E_REVISION'));
  }
  assert.equal(s.remoteRevision,10);
});
test('remote cannot change local-only key; whole invalid patch is rejected',()=>{
  const c=suite(), s=c.initial();
  assert.throws(()=>c.acceptRemote(s,env(2,{[key]:true,[debug]:true})),code('E_FLAG'));
  assert.throws(()=>c.setLocal(s,{[key]:true,[badge]:1}),code('E_VALUE'));
  assert.equal(Object.keys(s.local).length,0);
});
test('snapshot is deterministic regardless of insertion; validated restart',()=>{
  const c=suite(), s=c.initial();
  const a=c.setLocal(s,{[key]:true,[badge]:false,[debug]:true});
  const b=c.setLocal(s,{[debug]:true,[badge]:false,[key]:true});
  const bytes=c.exportState(a); assert.equal(bytes,c.exportState(b));
  const restarted=suite();
  assert.equal(restarted.exportState(restarted.importState(bytes)),bytes);
});
test('legacy migration preserves explicit values and resets remote',()=>{
  const c=suite(), s=c.importState('{"version":1,"flags":{"banner":true,"badge":false,"debug":true}}');
  assert.equal(s.version,2); assert.equal(s.remoteRevision,0);
  assert.equal(Object.keys(s.remote).length,0);
  assert.deepEqual({...c.effective(s)},{[key]:true,[badge]:false,[debug]:true});
  assert.throws(()=>c.importState('{"version":1,"flags":{"future":true}}'),code('E_FLAG'));
  assert.throws(()=>c.importState('{"version":1,"flags":{"banner":1}}'),code('E_VALUE'));
  assert.throws(()=>c.importState('{"version":1,"flags":{},"remote":{}}'),code('E_SHAPE'));
});
test('malformed, duplicate lexical-equivalent, oversized, and corrupt snapshots fail closed',()=>{
  const c=suite();
  for(const [s,e] of [
    ['{"version":2','E_JSON'],
    [String.raw`{"version":1,"flags":{"banner":true,"\u0062anner":false}}`,'E_DUPLICATE'],
    ['{"version":1,"flags":{"constructor":true}}','E_KEY'],
    ['{"version":3,"flags":{}}','E_VERSION'],
    ['{"version":2,"remoteRevision":0,"local":{},"remote":{"display.banner":true}}','E_REVISION'],
    ['{"version":2,"remoteRevision":1,"local":{},"remote":{"diagnostics.verbose":true}}','E_FLAG'],
    ['{"version":2,"remoteRevision":1,"local":{"display.banner":{"nested":{}}},"remote":{}}','E_SHAPE'],
    [' '.repeat(32769),'E_LIMIT']
  ]) assert.throws(()=>c.importState(s),code(e));
});
test('accessors are not evaluated; symbols, inherited fields, and exotic values rejected',()=>{
  const c=suite(), s=c.initial();
  let executed=0;
  const accessor=Object.defineProperty({},key,{enumerable:true,get(){executed++; return true;}});
  assert.throws(()=>c.setLocal(s,accessor),code('E_PROPERTY')); assert.equal(executed,0);
  assert.throws(()=>c.setLocal(s,Object.create({[key]:true})),code('E_SHAPE'));
  assert.throws(()=>c.setLocal(s,{[Symbol('secret')]:true}),code('E_KEY'));
  assert.throws(()=>c.setLocal(s,{[key]:new Boolean(true)}),code('E_VALUE'));
});
test('no mutability leaks from inputs, outputs, schema, or forged state',()=>{
  const input=JSON.parse(JSON.stringify(EXAMPLE_SCHEMA)), c=createSettings(input);
  const s=c.initial(), p={[key]:true};
  const local=c.setLocal(s,p); p[key]=false; input.flags[key].default=true;
  assert.equal(c.effective(s)[key],false); assert.equal(c.effective(local)[key],true);
  assert.throws(()=>{local.local[key]=false;},TypeError);
  assert.throws(()=>{c.effective(local)[key]=false;},TypeError);
  assert.throws(()=>c.setLocal({...local},{[key]:false}),code('E_STATE'));
});
test('other schemas work without changing precedence/migration code',()=>{
  const custom=createSettings({flags:{'reader.zoom':{type:'boolean',default:true,remote:true}},v1Keys:{zoom:'reader.zoom'}});
  const migrated=custom.importState('{"version":1,"flags":{"zoom":false}}');
  const s=custom.acceptRemote(migrated,env(3,{'reader.zoom':true}));
  assert.equal(custom.effective(s)['reader.zoom'],false);
  assert.equal(custom.effective(custom.setLocal(s,{'reader.zoom':null}))['reader.zoom'],true);
});
