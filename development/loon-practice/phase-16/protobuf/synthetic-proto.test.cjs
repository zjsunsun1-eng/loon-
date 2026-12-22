'use strict';
// Own synthetic records only. Run with node --test.
const {test}=require('node:test'), a=require('node:assert/strict');
const {filterSyntheticDisplay: f, MAX_MESSAGE_BYTES, MAX_CARDS}=require('./synthetic-proto.cjs');
const b=(...x)=>Uint8Array.from(x.flatMap(y=>typeof y==='number'?[y]:Array.from(y)));
const seq=(i)=>{const l=[];while(i>=128){l.push((i%128)|128);i=Math.floor(i/128);}return b(...l,i);};
const fld=(k,v)=>b(k,seq(v.length),v);
const card=(id,kind=1,issuer=1,protect=0,label=b(0,255),reverse=false)=>{
  const fs=[b(8,seq(id)),b(16,kind),b(24,issuer),b(32,protect),fld(42,label)];
  return fld(18,b(...(reverse?fs.reverse():fs)));
};
const version=b(8,1);
const requireBypass=(body,status='unsupported')=>{
  const r=f(body,true);a.equal(r.status,status);a.equal(r.removed,0);a.equal(r.body,body);
};
test('default off and strict boolean',()=>{const input=b(version,card(1),card(2,2,7));
  for(const enable of [undefined,false,1,'true',null])a.deepEqual(f(input,enable),{status:'disabled',body:input,removed:0});});
test('byte-identical retained cards, opaque label and original order (including header interleaving)',()=>{
  const keep=card(1,1,1,0,b(0,255,192,128),true);
  const protectedCard=card(3,2,7,1,b(128),true);
  const input=b(keep,card(2,2,7),version,protectedCard);
  const offset=b(123,input,123).subarray(1,-1);
  const r=f(offset,true);a.equal(r.removed,1);a.equal(r.status,'changed');
  a.deepEqual(r.body,b(keep,version,protectedCard));a.deepEqual(offset,input);
  a.equal(f(r.body,true).body,r.body);a.deepEqual(f(offset,true),r);
});
test('matching requires every independent signal; never delete all cards',()=>{
  requireBypass(b(version,card(1,1,7),card(2,2,1),card(3,2,7,1)),'unchanged');
  requireBypass(b(version,card(1,2,7),card(2,2,7)),'unchanged');
});
test('unknown field, version, kind, issuer, flag and unknown binary wire bypass all',()=>{
  for(const suffix of [b(24,1),card(3,3),card(3,1,5),card(3,1,1,2),
                      fld(18,b(8,3,16,1,24,1,32,0,42,1,1,48,0)),b(21,0,0,0,0)])
    requireBypass(b(version,card(1),card(2,2,7),suffix));
  requireBypass(b(8,2,card(1),card(2,2,7)));
});
test('duplicate/missing tags and duplicate IDs bypass all',()=>{
  for(const body of [b(version),b(card(1)),b(version,version,card(1)),
    b(version,card(1),card(1,2,7)),b(version,fld(18,b(8,1,16,2,24,7,32,0,32,1,42,1,1))),
    b(version,fld(18,b(8,1,16,2,24,7,32,0))),b(version,card(0))]) requireBypass(body);
});
test('canonical safe uint32 and strict lengths',()=>{
  const malformed=[b(0x88,0,1,card(1)),b(version,18,0x80,0),b(version,18,1,0),
    b(version,18,0xff,0xff,0xff,0xff,0x1f),b(version,18,0x80,0x80,0x80,0x80,0x80,0),
    b(version,18,25,card(1)),b(version,card(1).subarray(0,-1)),b(version,card(1,1,1,0,b()))];
  for(const body of malformed)requireBypass(body);
  a.equal(f(b(version,card(1),card(0xffffffff,2,7)),true).removed,1);
});
test('caps and buffer contracts',()=>{
  requireBypass(new Uint8Array(MAX_MESSAGE_BYTES+1));requireBypass(new Uint8Array());
  requireBypass(b(version,card(1,1,1,0,new Uint8Array(1025))));
  const make=(n)=>b(version,...Array.from({length:n},(_,i)=>card(i+1)));
  requireBypass(make(MAX_CARDS),'unchanged');requireBypass(make(MAX_CARDS+1));
  requireBypass(new Uint8Array(new SharedArrayBuffer(3)));
  requireBypass(Buffer.from(b(version,card(1))));
  requireBypass(new Uint16Array(4));
  const shadowed=b(version,card(1),card(2,2,7));
  for(const key of ['buffer','byteOffset','length','subarray'])Object.defineProperty(shadowed,key,{get(){throw Error('not called');}});
  a.deepEqual(f(shadowed,true).body,b(version,card(1)));
});
test('controlled truncations and deterministic repeated filtering',()=>{
  let x=123;
  for(let i=0;i<200;i++){
    x=(Math.imul(x,1664525)+1013904223)>>>0;
    const keep=card(1,1,1,0,new Uint8Array(1+x%64).fill(x&255),!!(x&1));
    const good=b(version,keep,card(2,2,7));
    const broken=good.subarray(0,good.length-1);
    requireBypass(broken);
    const r=f(good,true);a.deepEqual(r.body,b(version,keep));a.deepEqual(f(good,true),r);
    a.equal(f(r.body,true).status,'unchanged');
  }
});