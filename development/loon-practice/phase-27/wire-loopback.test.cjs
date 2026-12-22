'use strict';
const T=require('node:test'), A=require('node:assert/strict'), z=require('node:zlib');
const {startLab,collectLab,BODY}=require('./wire-loopback.cjs');
const header=(input,key)=>input.headers.filter(([n])=>n.toLowerCase()===key).map(x=>x[1]);
async function setup(t){const h=await startLab();t.after(()=>h.close());return h;}
T('HTTP/1.1 Content-Length and chunked delivery yield same complete entity',async t=>{
 const h=await setup(t);
 const a=await collectLab(h.port,'plain'),b=await collectLab(h.port,'chunked');
 A.equal(a.status,'observed');A.equal(b.status,'observed');A.deepEqual(a.input.body,BODY);A.deepEqual(b.input.body,BODY);
 A.deepEqual(header(a.input,'content-length'),[String(BODY.length)]);
 A.deepEqual(header(b.input,'transfer-encoding'),['chunked']);A.deepEqual(header(b.input,'content-length'),[]);
});
T('wire collector leaves gzip, deflate and Brotli coded and preserves duplicate fields',async t=>{
 const h=await setup(t);
 for(const [k,decode] of [['gzip',z.gunzipSync],['deflate',z.inflateSync],['br',z.brotliDecompressSync],
 ['multi',b=>z.gunzipSync(z.brotliDecompressSync(b))]]){
  const o=await collectLab(h.port,k);A.equal(o.status,'observed');A.notDeepEqual(o.input.body,BODY);
  A.deepEqual(decode(o.input.body),BODY);
 }
 const d=await collectLab(h.port,'duplicate');A.deepEqual(header(d.input,'content-encoding'),['gzip','gzip']);
 const bad=await collectLab(h.port,'bad');A.equal(bad.status,'observed');A.throws(()=>z.gunzipSync(bad.input.body));
});
T('HEAD, 304 and 204 no body; 206 stays partial; redirect not followed',async t=>{
 const h=await setup(t);
 const a=await collectLab(h.port,'etag',{method:'HEAD'}), b=await collectLab(h.port,'etag',{conditional:true}),
 c=await collectLab(h.port,'empty'),d=await collectLab(h.port,'range'),e=await collectLab(h.port,'redirect');
 A.deepEqual([a,b,c,d,e].map(x=>x.input.status),[200,304,204,206,302]);
 A.deepEqual([a,b,c].map(x=>x.input.body.length),[0,0,0]);A.equal(d.input.body.length,12);
 A.deepEqual(header(e.input,'location'),['/plain']);A.equal(h.counts().requests,5);
});
T('trailers remain visible beside dechunked body; no rename of charset',async t=>{
 const h=await setup(t);
 const o=await collectLab(h.port,'trailer'), p=await collectLab(h.port,'charset');
 A.deepEqual(o.trailers,[['X-Lab-End','yes']]);A.deepEqual(o.input.body,BODY);
 A.deepEqual(header(p.input,'content-type'),['application/json; charset=iso-8859-1']);
});
T('wire faults cannot emit partial envelope and fresh request recovers',async t=>{
 const h=await setup(t);
 const a=await Promise.all([
  collectLab(h.port,'truncated'),collectLab(h.port,'stall',{timeoutMs:30}),
  collectLab(h.port,'stall',{timeoutMs:1000,abortAfterMs:30}),collectLab(h.port,'plain',{maxBytes:1}),
  collectLab(h.port,'http://other.invalid')
 ]);
 A.deepEqual(a.map(x=>x.reason),['incomplete','timeout','aborted','body-limit','invalid-options']);
 A.ok(a.every(x=>x.status==='unavailable'&&!('input'in x)));
 const good=await collectLab(h.port,'plain');A.deepEqual(good.input.body,BODY);
});
