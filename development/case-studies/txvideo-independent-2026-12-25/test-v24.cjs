'use strict';const fs=require('fs'),vm=require('vm'),z=require('zlib'),assert=require('assert/strict');
let old=fs.readFileSync('tx1216/txvideo-independent-v2.1.js','utf8'),next=fs.readFileSync('tx1237/txvideo-independent-v2.4.js','utf8'),all={detail:true,feed:true,video:true,splash:true,feedcache:true,videocache:true,splashquic:true,diagnostic:true},headers={'content-type':'application/octet-stream','alt-svc':'clear','x-other':'keep'};
function run(code,e,b,args){let done,calls=0;vm.runInNewContext(code,{$request:{url:e.request.url,method:e.request.method},$response:{body:new Uint8Array(b),status:e.response.status,headers:{...headers}},$argument:args,Uint8Array,DataView,$utils:{gzip:x=>new Uint8Array(z.gzipSync(x)),ungzip:x=>new Uint8Array(z.gunzipSync(x,{maxOutputLength:16*1024*1024}))},console:{log:()=>{}},$done:o=>{done=o;calls++}},{timeout:3000});assert.equal(calls,1);return {done,b:done.body?Buffer.from(done.body):b}}
let count=0,modified=0;
for(let f of ['tx1445/1445_1798166400085.har','tx1448/1448_1798167930230.har','tx1451/1451_1798168862545.har'])for(let e of JSON.parse(fs.readFileSync(f)).log.entries){
 if(!/^https?:\/\/(i\.video|iacc)\.qq\.com\//i.test(e.request.url))continue;
 let b=Buffer.from(e.response.content?.text||'',e.response.content?.encoding==='base64'?'base64':'utf8'),a=run(old,e,b,all),c=run(next,e,b,all);
 assert.ok(a.b.equals(c.b)); for(let [k,v]of Object.entries(headers))assert.equal(c.done.headers[k],v);
 assert.ok(c.done.headers['X-Dot-TXV-Diagnostic'].startsWith('V2.4;'));
 const off=run(next,e,b,{...all,diagnostic:false});assert.equal(off.done.headers,undefined);assert.ok(off.b.equals(a.b));count++;if(!b.equals(c.b))modified++;
}
console.log(JSON.stringify({requests:count,modified,body_byte_equal:true,all_original_headers_preserved:true,disabled_no_header:true}));
