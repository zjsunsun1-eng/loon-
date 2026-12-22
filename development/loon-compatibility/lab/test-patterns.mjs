import assert from 'node:assert/strict';
import {test} from 'node:test';
import {settings,saveFixture,editTree,editSseFixture,editWireFixture} from './pattern-probes.mjs';
const U=(...x)=>new Uint8Array(x);
test('saved false outranks args and ignores untrusted keys/types',()=>{
  assert.deepEqual(settings({label:true,cards:true},{cards:false,unknown:9},{label:false,cards:'false'}),{label:false,cards:false});
});
test('typed patch retains sibling and rejects empty or failed store write',()=>{
  let value={label:true,cards:true};
  const store={read:()=>value,write:newVal=>{value=newVal;return true}};
  assert.equal(saveFixture(store,{cards:false,unknown:true}),true);
  assert.deepEqual(value,{label:true,cards:false});
  assert.equal(saveFixture(store,{cards:'false'}),false);
  assert.equal(saveFixture({...store,write:()=>false},{label:false}),false);
  assert.equal(saveFixture({...store,write:()=>{throw Error('fixture denied')}},{label:false}),false);
});
test('remove referenced card and choose valid selected fallback',()=>{
  const src={parts:{a:{kind:'fixture-promotion',paid:true},b:{type:'normal'},c:{paid:true}},order:['a','b','c'],selected:'a',version:1};
  assert.deepEqual(editTree(src),{parts:{b:{type:'normal'},c:{paid:true}},order:['b','c'],selected:'b',version:1});
  assert.ok(src.parts.a);
});
test('unknown, dangling, and empty-after-edit trees keep original identity',()=>{
  const ss=[{parts:{},order:['missing']},{parts:{a:{kind:'fixture-promotion',paid:true}},order:['a']},{parts:[],order:[]}];
  for(const x of ss)assert.equal(editTree(x),x);
});
test('SSE single event: UTF-8 text and boundary retain framing',()=>{
  for(const n of ['\n','\r\n']){
    const start='data: {"fixture":true,"showExtra":true,"text":"样例🙂"}', suffix=n+n+': heartbeat'+n+n+'data: INVALID'+n+n;
    assert.equal(editSseFixture(start+suffix),start.replace('true,"text"','false,"text"')+suffix);
  }
});
test('SSE multi-line event, malformed frames and incomplete tail are not edited',()=>{
  const input='data: {"fixture":true,\ndata: "showExtra":true}\n\ndata: broken\n\ndata: {"fixture":true,"showExtra":true}';
  assert.equal(editSseFixture(input),input);
});
test('toy protobuf wire: preserves unknown 64-bit varint, bytes and input',()=>{
  const x=U(8,1,16,255,255,255,255,255,255,255,255,255,1,26,3,0,254,255);
  const y=editWireFixture(x);
  assert.notEqual(y,x);assert.equal(x[1],1);assert.equal(y[1],0);
  assert.deepEqual(y.slice(2),x.slice(2));
});
test('toy protocol fails open before altering any malformed/unknown bytes',()=>{
  const cases=[U(8,1,26,10,9),U(8,1,26,128),U(8,1,21,0,0,0,0),U(8,1,8,0),U(8,129,0),U(8,0)];
  for(const x of cases)assert.equal(editWireFixture(x),x);
});
