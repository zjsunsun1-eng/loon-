'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test'),z=require('node:zlib');
const {processDemo}=require('./mixed-demo.cjs');
const normal=Buffer.from('22020802488100220508022a0178','hex');
const promo=Buffer.from('220408011200','hex');
const root=Buffer.concat([normal.subarray(0,4),promo,normal.subarray(4)]);
const bank={gzip:[z.gzipSync,z.gunzipSync],deflate:[z.deflateSync,z.inflateSync],br:[z.brotliCompressSync,z.brotliDecompressSync]};
const wrap=(b,cs)=>cs.reduce((x,c)=>bank[c][0](x),b).toString('base64');
const unwrap=(b,cs)=>cs.slice().reverse().reduce((x,c)=>bank[c][1](x),Buffer.from(b,'base64'));
const cfg=cs=>({schema:'phase19-demo-display-v1',representation:'base64-wire',contentEncoding:cs.length?cs.join(', '):'identity'});
for(const cs of [[],['gzip'],['deflate'],['br'],['gzip','br'],['deflate','gzip','br']])test('exact preserved plaintext '+(cs.join(',')||'identity'),()=>{
 const x=processDemo(wrap(root,cs),cfg(cs));assert.equal(x.changed,true);assert.equal(x.removed,1);assert.deepEqual(unwrap(x.body,cs),normal);
 const y=processDemo(x.body,cfg(cs));assert.equal(y.changed,false);assert.equal(y.body,x.body);
});
test('unproven schema, layer order, and representation preserve original',()=>{
 const cs=['gzip','br'],x=wrap(root,cs);
 for(const e of [{...cfg(cs),schema:'unknown'},{...cfg(cs),representation:'decoded'},{...cfg(cs),contentEncoding:'br, gzip'},{...cfg(cs),contentEncoding:'zstd'}]){
  const r=processDemo(x,e);assert.equal(r.changed,false);assert.equal(r.body,x);
 }
});
test('unknown wire, duplicate discriminator and malformed Base64 pass through',()=>{
 for(const v of [Buffer.from('0b0c','hex'),Buffer.from('220408010801','hex')]){const x=wrap(Buffer.concat([root,v]),['gzip']);assert.equal(processDemo(x,cfg(['gzip'])).body,x);}
 const x='AB==';assert.equal(processDemo(x,cfg([])).body,x);
});
test('malformed compressed suffix never gives partial data',()=>{
 const b=z.gzipSync(root),x=b.subarray(0,b.length-3).toString('base64');assert.equal(processDemo(x,cfg(['gzip'])).body,x);
});
