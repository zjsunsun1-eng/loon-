'use strict';
const http=require('node:http'),crypto=require('node:crypto'),{test}=require('node:test'),a=require('node:assert/strict');
const C=require('./cache-diagnosis.js');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const old=Buffer.from('const display = "old";'),current=Buffer.from('const display = "new";');
const base='https://cache.example.invalid/assets/main.js?v=v2',expected={url:base,digest:sha(current)};
async function setup(fn){
 let state={body:current,etag:'"v2"',cacheControl:'max-age=0, must-revalidate',mode:'conditional'};
 const server=http.createServer((req,res)=>{
  res.setHeader('ETag',state.etag);res.setHeader('Cache-Control',state.cacheControl);res.setHeader('Age','15');
  if(state.mode==='error'){res.statusCode=503;return res.end('unavailable');}
  if(state.mode==='partial'){res.setHeader('Content-Length',state.body.length+20);res.end(state.body);return;}
  if(state.mode==='conditional'&&req.headers['if-none-match']===state.etag){res.statusCode=304;return res.end();}
  res.statusCode=200;res.end(state.body);
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 async function request(ifNoneMatch){
  return new Promise((resolve,reject)=>{
   const req=http.get({hostname:'127.0.0.1',port:server.address().port,path:'/assets/main.js?v=v2',headers:ifNoneMatch?{'If-None-Match':ifNoneMatch}:{}},res=>{
    let chunks=[],n=0;res.on('data',b=>{n+=b.length;if(n>65536){res.destroy();reject(Error('cap'));}else chunks.push(b);});
    res.on('aborted',()=>reject(Error('aborted')));res.on('error',reject);
    res.on('end',()=>{
     const response={};if(res.statusCode===200)response.digest=sha(Buffer.concat(chunks));
     if(res.headers.etag)response.etag=res.headers.etag;if(res.headers['cache-control'])response.cacheControl=res.headers['cache-control'];if(res.headers.age)response.age=Number(res.headers.age);
     resolve({requestUrl:base,status:res.statusCode,response,...(ifNoneMatch?{ifNoneMatch}:{})});
    });
   });
   req.setTimeout(1000,()=>req.destroy(Error('timeout')));req.on('error',reject);
  });
 }
 try{await fn(state,request);}finally{await new Promise(r=>server.close(r));}
}
test('actual local 200 body hash, server cache metadata not device load',()=>setup(async(s,get)=>{const x=C.inspect(expected,await get());a.equal(x.download,'matched');a.equal(x.load,'unknown');a.equal(x.policy.ageSeconds,15);a.equal(x.linked,false);}));
test('real local 304 conditional with verified held bytes',()=>setup(async(s,get)=>{const first=await get();const r=await get(first.response.etag);a.equal(r.status,304);r.cached={url:base,digest:first.response.digest,etag:first.response.etag};a.equal(C.inspect(expected,r).cache,'revalidated');}));
test('stale server returns old bytes despite version query',()=>setup(async(s,get)=>{s.body=old;s.etag='"old"';const x=C.inspect(expected,await get());a.equal(x.download,'mismatch');a.equal(x.cache,'stale-bytes');}));
test('misleading same ETag 304 cannot prove new content',()=>setup(async(s,get)=>{s.body=old;s.etag='"same"';const first=await get();s.body=current;const r=await get('"same"');a.equal(r.status,304);r.cached={url:base,digest:first.response.digest,etag:'"same"'};a.equal(C.inspect(expected,r).download,'mismatch');}));
test('http503 and partial body never produce complete downloaded evidence',()=>setup(async(s,get)=>{s.mode='error';a.equal(C.inspect(expected,await get()).download,'error');s.mode='partial';await a.rejects(()=>get());}));
test('no-store observed policy does not make loaded or function evidence',()=>setup(async(s,get)=>{s.cacheControl='no-store';const x=C.inspect(expected,await get());a.equal(x.download,'matched');a(x.policy.noStore);a(!x.linked);}));
