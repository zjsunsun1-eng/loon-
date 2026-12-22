'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const z=require('node:zlib');
const {transform,fixtureConfig}=require(resolve(process.argv[2]));
const M=require(resolve(process.argv[3]));
const REPORT=[];
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const v2enc='gzip, br';
const makeWire=(body,v)=>v===2?z.brotliCompressSync(z.gzipSync(body)):body;
const decode=(body,v)=>v===2?z.gunzipSync(z.brotliDecompressSync(body)):body;
const h=(r,k)=>Array.isArray(r.headers)?r.headers.filter(([n])=>n.toLowerCase()===k).map(([,v])=>v):Object.entries(r.headers).filter(([n])=>n.toLowerCase()===k).map(([,v])=>v);
function input(body,v,over={}){
 const encoding=v===2?v2enc:'identity';
 return {url:'https://audioarchive.example/lab/catalogue-v'+v,method:'GET',status:200,mimeType:'application/octet-stream',encoding,body,complete:true,
  headers:[['Content-Type','application/octet-stream'],['Content-Length',String(body.length)],['Content-Encoding',encoding],['ETag','"origin-stale"'],['Vary','Accept-Encoding']],requestHeaders:[],...over};
}
function unchanged(x,c){const r=transform(x,c);assert.equal(r.changed,false,r.reason);assert.equal(r.removed,0);assert.equal(r.body,x.body);assert.equal(r.headers,x.headers);}
for(const version of [1,2])test('binary lineage v'+version+' lossless survivor frame bytes, two hidden orders',()=>{
 for(const order of [0,1]){
  const f=M.archive(version,order);
  const x=input(makeWire(f.input,version),version),c=fixtureConfig(version,13);
  const r=transform(x,c);
  assert.equal(r.changed,true,r.reason);assert.equal(r.removed,f.removed);
  assert.deepEqual(decode(r.body,version),f.expect);
  assert.deepEqual(h(r,'content-length'),[String(r.body.length)]);
  assert.deepEqual(h(r,'cache-control'),['no-store']);assert.deepEqual(h(r,'etag'),[]);
  assert.deepEqual(h(r,'content-encoding'),h(x,'content-encoding'));
  unchanged({...x,body:r.body,headers:r.headers},c);
 }
});
test('all malformed, duplicate, trailing, wrong magic, terminal and all-removal cases return exact originals',()=>{
 for(const v of [1,2])for(const f of M.badArchives(v))unchanged(input(makeWire(f,v),v),fixtureConfig(v,3));
});
test('known coding but corrupt inner gzip, truncated br, wrong application order and metadata conflict do not edit',()=>{
 const f=M.archive(2,1).input, gzip=z.gzipSync(f),bad=Buffer.from(gzip);bad[bad.length-1]^=1;
 const good=makeWire(f,2), cfg=fixtureConfig(2,9);
 for(const b of [z.brotliCompressSync(bad),good.subarray(0,-2),z.gzipSync(z.brotliCompressSync(f)),f])
  unchanged(input(b,2),cfg);
 const x=input(good,2);
 unchanged({...x,encoding:'br, gzip'},cfg);
 unchanged({...x,headers:[...x.headers,['content-encoding',v2enc]]},cfg);
 unchanged({...x,headers:x.headers.map(p=>p[0]==='Content-Length'?[p[0],String(good.length-1)]:p)},cfg);
});
test('strict lineage and fixed route reject swapped cache/version, generation, manifest and bypass metadata',()=>{
 const f=M.archive(1,0),one=input(f.input,1),cfg=fixtureConfig(1,8),two=fixtureConfig(2,8);
 for(const candidate of [two,{...cfg,manifestDigest:two.manifestDigest},{...cfg,generation:7},{...cfg,expectedGeneration:9},{...cfg,enabled:false},{...cfg,enabled:'true'}])unchanged(one,candidate);
 for(const delta of [
  {url:one.url+'?v=1'},{url:'https://audioarchive.example/lab/catalogue-v9'},
  {method:'HEAD'},{status:206},{status:304},{complete:false},{mimeType:'text/plain'},
  {requestHeaders:[['If-None-Match','"old"']]},{requestHeaders:[['Range','bytes=0-7']]},
  {headers:[...one.headers,['Cache-Control','private, no-transform']]},
  {headers:[...one.headers,['Content-Digest','synthetic-only']]},
 ])unchanged({...one,...delta},cfg);
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
