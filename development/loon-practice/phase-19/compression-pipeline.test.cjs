'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const z=require('node:zlib');
const {CAPS,decodeObserved}=require('./compression-pipeline.cjs');
const own=Buffer.from('isolated synthetic body; 队列');
const header=contentEncoding=>({representation:'wire',contentEncoding});
const families={gzip:z.gzipSync,deflate:z.deflateSync,br:z.brotliCompressSync};
function unchanged(buf,e,opts){
 const before=Buffer.isBuffer(buf)?Buffer.from(buf):buf;
 const r=decodeObserved(buf,e,opts);
 assert.equal(r.status,'pass-through');assert.equal(r.body,buf);
 if(Buffer.isBuffer(buf))assert.deepEqual(buf,before);
 assert.equal(Object.hasOwn(r,'layers'),false);return r;
}
function decoded(buf,e,body=own,opts){
 const before=Buffer.from(buf),r=decodeObserved(buf,e,opts);
 assert.equal(r.status,'decoded',r.reason);assert.deepEqual(r.body,body);
 assert.deepEqual(buf,before);return r;
}
for(const [name,encode] of Object.entries(families)){
 test(name+' round-trip with exact encoding evidence',()=>{
  const wire=encode(own);const r=decoded(wire,header(' \t'+name.toUpperCase()+' \t'));
  assert.deepEqual(r.layers,[{encoding:name,inputBytes:wire.length,outputBytes:own.length}]);
 });
 test(name+' truncated input and appended unrelated bytes cannot escape partial data',()=>{
  const wire=encode(own);
  unchanged(wire.subarray(0,-2),header(name));
  unchanged(Buffer.concat([wire,Buffer.from([1,2,3])]),header(name));
 });
}
test('gzip multiple valid members consume complete representation',()=>{
 const wire=Buffer.concat([z.gzipSync(own),z.gzipSync(own)]);
 decoded(wire,header('gzip'),Buffer.concat([own,own]));
});
test('two and three explicit layers reverse their application order',()=>{
 const inner=z.gzipSync(own), middle=z.deflateSync(inner), wire=z.brotliCompressSync(middle);
 const r=decoded(wire,header('gzip, deflate, br'));
 assert.deepEqual(r.encodings,['gzip','deflate','br']);
 assert.deepEqual(r.layers.map(x=>x.encoding),['br','deflate','gzip']);
 decoded(z.brotliCompressSync(inner),header('gzip, br'));
 unchanged(wire,header('br, deflate, gzip'));
});
test('partially decoded outer valid and inner corrupt preserves entire original encoded body',()=>{
 const completelyDifferent=Buffer.from('this is plain text');
 unchanged(z.brotliCompressSync(completelyDifferent),header('gzip, br'));
});
test('unknown / absent evidence / decoded representation do not trigger magic guessing',()=>{
 const wire=z.gzipSync(own);
 for(const e of [undefined,{},header(''),header('identity, gzip'),header('gzip,,,br'),
  header('gzip\n'),header('gzip; mode=x'),header('x-gzip'),
  {representation:'decoded',contentEncoding:'gzip'},
  {representation:'wire',contentEncoding:'gzip',secondEncoding:'br'},
  {representation:'unknown',contentEncoding:'gzip'},
  Object.create(header('gzip'))]) unchanged(wire,e);
 unchanged(wire,header('identity'));
});
test('metadata getters are not invoked and options cannot grow caps',()=>{
 let called=false;
 unchanged(z.gzipSync(own),{representation:'wire',get contentEncoding(){called=true;return 'gzip';}});
 assert.equal(called,false);
 unchanged(z.gzipSync(own),header('gzip'),{maxDecodedBytes:CAPS.maxDecodedBytes+1});
 unchanged(z.gzipSync(own),header('gzip'),{maxLayers:0});
 unchanged(z.gzipSync(own),header('gzip'),{unknown:10});
});
test('reject raw deflate instead of trying a legacy guess, and reject non-Buffers',()=>{
 unchanged(z.deflateRawSync(own),header('deflate'));
 unchanged(new Uint8Array(own),header('gzip'));
});
test('input budget and layer budget are independent',()=>{
 const one=z.gzipSync(own),two=z.brotliCompressSync(one);
 assert.equal(unchanged(one,header('gzip'),{maxInputBytes:one.length-1}).reason,'input-limit');
 assert.equal(unchanged(two,header('gzip, br'),{maxLayers:1}).reason,'layer-limit');
});
test('final and cumulative limits refuse original encoded bytes on overrun',()=>{
 const inner=z.gzipSync(own),wire=z.brotliCompressSync(inner);
 assert.equal(unchanged(inner,header('gzip'),{maxDecodedBytes:own.length-1}).reason,'output-limit');
 assert.equal(unchanged(wire,header('gzip, br'),{maxTotalDecodedBytes:inner.length+own.length-1}).reason,'output-limit');
 decoded(wire,header('gzip, br'),own,{maxTotalDecodedBytes:inner.length+own.length});
});
test('intermediate budget cannot be bypassed by small final leaf',()=>{
 const inner=z.gzipSync(own),wire=z.brotliCompressSync(inner);
 assert.ok(own.length<inner.length);
 unchanged(wire,header('gzip, br'),{maxDecodedBytes:inner.length-1});
});
test('all codings handle valid empty body; zero raw bytes are not a stream',()=>{
 for(const [name,encode] of Object.entries(families)){
  decoded(encode(Buffer.alloc(0)),header(name),Buffer.alloc(0));
  unchanged(Buffer.alloc(0),header(name));
 }
});
test('gzip footer changed and independent recovery call valid',()=>{
 const wire=z.gzipSync(own),broken=Buffer.from(wire);broken[broken.length-8]^=1;
 unchanged(broken,header('gzip'));decoded(wire,header('gzip'));
});
