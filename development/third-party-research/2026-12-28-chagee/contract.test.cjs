'use strict';
const assert = require('node:assert/strict');
// Independent synthetic contracts; NOT the upstream implementation or network data.
let passed=0;function test(name,fn){fn();passed++;console.log('PASS '+name)}
const clone=x=>JSON.parse(JSON.stringify(x));
function transform(input,operation,scopeVerified=true){
  if(!scopeVerified || typeof input!=='string')return input;
  try {
    const outer=JSON.parse(input), before=JSON.stringify(outer);
    if(!outer || typeof outer!=='object')return input;
    if(operation==='slot' && Array.isArray(outer.data?.campaigns))outer.data.campaigns=[];
    if(operation==='coupon' && Object.hasOwn(outer,'data') && outer.data?.role==='ad-only')outer.data=null;
    if(operation==='flag' && outer.data?.presentation?.sponsored===true)outer.data.presentation.sponsored=false;
    if(operation==='nested' && typeof outer.data?.layout==='string'){
      const inner=JSON.parse(outer.data.layout);
      if(!Array.isArray(inner.blocks))return input;
      const safe=inner.blocks.filter(block=>block?.role!=='verified-sponsored');
      if(safe.length!==inner.blocks.length){inner.blocks=safe;outer.data.layout=JSON.stringify(inner)}
    }
    if(operation==='mixed' && Array.isArray(outer.data?.modules)){
      outer.data.modules=outer.data.modules.map(m=>m?.role==='verified-sponsored' && Array.isArray(m.items)?{...m,items:[]}:m);
    }
    return JSON.stringify(outer)===before?input:JSON.stringify(outer);
  } catch{return input}
}
const str=JSON.stringify, parse=JSON.parse;
const slot=str({code:0,data:{campaigns:[1,2],menu:['tea'],future:{x:1}}});
test('ad list preserves sibling menu and status',()=>assert.deepEqual(parse(transform(slot,'slot')),{code:0,data:{campaigns:[],menu:['tea'],future:{x:1}}}));
test('scope mismatch preserves exact bytes',()=>assert.equal(transform(slot,'slot',false),slot));
test('empty list idempotent',()=>{let x=transform(slot,'slot');assert.equal(transform(x,'slot'),x)});
test('malformed body passes through',()=>assert.equal(transform('{','nested'),'{'));
test('ad-only nullable object',()=>assert.deepEqual(parse(transform(str({ok:true,data:{role:'ad-only',id:2}}),'coupon')),{ok:true,data:null}));
test('normal coupon preserved',()=>{let x=str({ok:true,data:{role:'customer-voucher',id:2}});assert.equal(transform(x,'coupon'),x)});
test('flag false keeps envelope',()=>assert.deepEqual(parse(transform(str({data:{presentation:{sponsored:true,format:'tile'},order:7}}),'flag')),{data:{presentation:{sponsored:false,format:'tile'},order:7}}));
const nested=str({data:{layout:str({version:7,blocks:[{role:'verified-sponsored',id:'a'},{role:'order',id:'b'},{role:'unknown',id:'c'}]}),cart:3}});
test('nested serialization retained and only proven block removed',()=>{let o=parse(transform(nested,'nested'));assert.equal(typeof o.data.layout,'string');assert.deepEqual(parse(o.data.layout),{version:7,blocks:[{role:'order',id:'b'},{role:'unknown',id:'c'}]});assert.equal(o.data.cart,3)});
test('invalid inner JSON exact original',()=>{let s=str({data:{layout:'{',cart:2}});assert.equal(transform(s,'nested'),s)});
test('nested wrong type exact original',()=>{let s=str({data:{layout:str({blocks:'bad'})}});assert.equal(transform(s,'nested'),s)});
test('mixed modules preserve normal buy buttons and unknown values',()=>{let x={data:{modules:[{role:'verified-sponsored',items:[1]},{role:'buy',items:[2]},{role:'new',items:[3]}]}};assert.deepEqual(parse(transform(str(x),'mixed')),{data:{modules:[{role:'verified-sponsored',items:[]},{role:'buy',items:[2]},{role:'new',items:[3]}]}})});
test('unrecognized routes and types unchanged',()=>{let x=str({data:{campaigns:{unexpected:1}}});assert.equal(transform(x,'slot'),x);assert.equal(transform(slot,'new'),slot)});
test('no changed values preserves whitespace',()=>{let x=' { "data": { "campaigns": [] }} ';assert.equal(transform(x,'slot'),x)});
test('all operations idempotent',()=>{for(const [s,o] of [[slot,'slot'],[nested,'nested'],[str({data:{presentation:{sponsored:true}}}),'flag'],[str({data:{modules:[{role:'verified-sponsored',items:[1]}]}}),'mixed']]){let x=transform(s,o);assert.equal(transform(x,o),x)}});
console.log('passed '+passed+'/14');
