'use strict';
const assert=require('node:assert/strict');
const z=require('node:zlib');
const {resolve}=require('node:path');
const {decodeObserved}=require(resolve(process.argv[2]));
const DE={gzip:z.gzipSync,deflate:z.deflateSync,br:z.brotliCompressSync};
const bytes=Buffer.from('合成字节\t🙂\u0000\\ end\n');
const e=contentEncoding=>({representation:'wire',contentEncoding});
function same(got,expected){assert.deepEqual(Buffer.from(got),Buffer.from(expected));}
function passthrough(input,ev,limits){
 const r=decodeObserved(input,ev,limits);assert.equal(r.status,'pass-through');assert.equal(r.body,input);
}
function decoded(input,encoding,out,layers,limits){
 const r=decodeObserved(input,e(encoding),limits);assert.equal(r.status,'decoded',JSON.stringify({encoding,reason:r.reason}));same(r.body,out);
 assert.deepEqual(r.layers,layers);
}
const cases=[];let assertions=0;
function c(name,f){try{f();cases.push({name,pass:true});}catch(e){cases.push({name,pass:false,error:e.stack});}}
function verify(input,ev,limits){passthrough(input,ev,limits);assertions++;}
c('single coding parity; no original Buffer mutation',()=>{
 for(const [encoding,enc] of Object.entries(DE)){
  const input=enc(bytes), original=Buffer.from(input);
  decoded(input,encoding,bytes,[{encoding,inputBytes:input.length,outputBytes:bytes.length}]);
  same(input,original);assertions++;
 }
});
c('reverse layered decode and both length transitions',()=>{
 const g=DE.gzip(bytes), d=DE.deflate(g), mixed=DE.br(d);
 decoded(mixed,'gzip, deflate, br',bytes,[
  {encoding:'br',inputBytes:mixed.length,outputBytes:d.length},
  {encoding:'deflate',inputBytes:d.length,outputBytes:g.length},
  {encoding:'gzip',inputBytes:g.length,outputBytes:bytes.length},
 ]);assertions++;
 for(const wrong of ['gzip, br, deflate','gzip, br','br, gzip, deflate','deflate, br, gzip'])verify(mixed,e(wrong));
});
c('explicit evidence only: do not sniff bytes',()=>{
 const input=DE.gzip(bytes);
 for(const ev of [undefined,{},e('identity'),e(undefined),e(''),e('gzip, '),e(', gzip'),e('gzip;foo=bar'),e('zstd'),{representation:'decoded',contentEncoding:'gzip'},{representation:'unknown',contentEncoding:'gzip'}])verify(input,ev);
 verify(z.deflateRawSync(bytes),e('deflate'));
 verify(DE.deflate(bytes),e('gzip'));
});
c('strict prefixes including missing checksum/trailer',()=>{
 for(const [encoding,enc] of Object.entries(DE)){
  const input=enc(bytes);
  for(let i=0;i<input.length;i++)verify(input.subarray(0,i),e(encoding));
 }
});
c('gzip CRC, ISIZE and deflate checksum corruption',()=>{
 const gzip=DE.gzip(bytes), deflate=DE.deflate(bytes);
 for(const i of [gzip.length-8,gzip.length-4]){
  const x=Buffer.from(gzip);x[i]^=1;verify(x,e('gzip'));
 }
 const x=Buffer.from(deflate);x[x.length-1]^=1;verify(x,e('deflate'));
});
c('noncoding trailing bytes rejected; gzip member and padding consumption checked',()=>{
 for(const [encoding,enc] of Object.entries(DE))for(const tail of [[1],[255,85,1]])verify(Buffer.concat([enc(bytes),Buffer.from(tail)]),e(encoding));
 const concat=Buffer.concat([DE.gzip(bytes),DE.gzip(bytes)]);
 decoded(concat,' \tGZIP\t ',Buffer.concat([bytes,bytes]),[{encoding:'gzip',inputBytes:concat.length,outputBytes:bytes.length*2}]);assertions++;
 const padded=Buffer.concat([concat,Buffer.from([0,0])]);
 const oracle=z.gunzipSync(padded,{info:true});
 if(oracle.engine.bytesWritten===padded.length){decoded(padded,'gzip',Buffer.concat([bytes,bytes]),[{encoding:'gzip',inputBytes:padded.length,outputBytes:bytes.length*2}]);assertions++;}
 else verify(padded,e('gzip'));
 verify(concat,e('\ngzip'));
});
c('failure in inner coding must return entire original outer wire',()=>{
 const bad=DE.gzip(bytes);bad[bad.length-8]^=1;
 const input=DE.br(bad);verify(input,e('gzip, br'));
 const unknown=DE.br(DE.deflate(bytes));verify(unknown,e('gzip, br'));
});
c('equal/tighter per-layer, total, input, and depth bounds',()=>{
 const g=DE.gzip(bytes), br=DE.br(g);
 const caps={maxInputBytes:br.length,maxDecodedBytes:Math.max(bytes.length,g.length),maxTotalDecodedBytes:bytes.length+g.length,maxLayers:2};
 decoded(br,'gzip, br',bytes,[
  {encoding:'br',inputBytes:br.length,outputBytes:g.length},
  {encoding:'gzip',inputBytes:g.length,outputBytes:bytes.length},
 ],caps);assertions++;
 for(const k of Object.keys(caps))verify(br,e('gzip, br'),{...caps,[k]:caps[k]-1});
 for(const lim of [{maxDecodedBytes:0},{maxLayers:4},{maxInputBytes:262145},{maxTotalDecodedBytes:2097153},{maxLayers:1.5}])verify(br,e('gzip, br'),lim);
});
console.log(JSON.stringify({node:process.version,zlib:process.versions.zlib,cases,assertions},null,2));
if(cases.some(x=>!x.pass))process.exitCode=1;
