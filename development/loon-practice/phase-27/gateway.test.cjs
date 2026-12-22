'use strict';
const assert=require('node:assert/strict'),z=require('node:zlib'),{performance}=require('node:perf_hooks');
const G=require('./gateway.cjs'),E=require('./envelope.cjs');
const header=(r,k)=>r.headers.filter(x=>x[0].toLowerCase()===k).map(x=>x[1]);
function decode(r){let body=r.body;const c=header(r,'content-encoding')[0];if(c)for(const k of c.split(',').map(x=>x.trim()).reverse())body=({gzip:z.gunzipSync,deflate:z.inflateSync,br:z.brotliDecompressSync})[k](body);return body;}
const positive=['plain','chunked','gzip','deflate','br','multi','etag'];
const blocked=['empty','partial','redirect','bad','no-transform','digest','trailer','private'];
const expected=JSON.parse(G.BODY);expected.cards=expected.cards.filter(x=>x.id!==1);expected.side.cards=expected.side.cards.filter(x=>x.id!==5);
const noChange=async(g,k,o)=>{const [a,b]=await Promise.all([g.originRequest(k,o),g.request(k,o)]);assert(a.ok&&b.ok);assert.equal(a.status,b.status);assert.deepEqual(a.body,b.body);assert.deepEqual(a.trailers,b.trailers);for(const name of ['content-type','content-encoding','content-length','content-range','etag','cache-control','location','content-digest','vary','trailer'])assert.deepEqual(header(a,name),header(b,name),k+' '+name);return b;};
const changed=async(g,k)=>{const x=await g.request(k);assert(x.ok&&x.status===200,k);assert.deepEqual(JSON.parse(decode(x)),expected);
 assert.deepEqual(header(x,'cache-control'),['no-store']);assert.deepEqual(header(x,'content-length'),[String(x.body.length)]);assert.equal(header(x,'transfer-encoding').length,0);assert.equal(header(x,'etag').length,0);assert.deepEqual(header(x,'vary'),['Accept-Encoding']);return x;};
const results=[];
async function suite(engine){
 const g=await G.startGateway(E.fixtureConfig({engine})),rows={},start=performance.now();let cases=0,unobservable=0,changedCount=0,unchangedCount=0;
 try{
  for(const k of positive){const x=await changed(g,k);rows[k]={status:x.status,body:x.body.toString('base64'),coding:header(x,'content-encoding'),length:header(x,'content-length')};cases++;changedCount++}
  for(const k of blocked){await noChange(g,k);cases++;unchangedCount++}
  await noChange(g,'plain',{method:'HEAD'});cases++;unchangedCount++;
  const notModified=await noChange(g,'etag',{headers:{'If-None-Match':'"origin-v1"'}});assert.equal(notModified.status,304);assert.equal(notModified.body.length,0);cases++;unchangedCount++;
  const cond=await noChange(g,'etag',{headers:{'If-None-Match':'"other"'}});assert.equal(cond.status,200);cases++;unchangedCount++;
  await noChange(g,'plain',{headers:{Range:'bytes=0-1'}});cases++;unchangedCount++;
  await noChange(g,'plain',{headers:{'Cache-Control':'no-transform'}});cases++;unchangedCount++;
  const original=await g.originRequest('truncate');assert.equal(original.ok,false);const truncated=await g.request('truncate');assert(truncated.ok&&truncated.status===502&&truncated.body.length===0);cases++;unobservable++;
  assert(g.outcomes().filter(x=>x.result==='pass').every(x=>x.originalExact));assert.equal(g.outcomes().filter(x=>x.result==='changed').reduce((n,x)=>n+x.removed,0),2*positive.length);
  results.push({engine,verifiedTransactions:cases,changed:changedCount,pass:unchangedCount,transportUnobservable:unobservable,failures:0,elapsedMs:performance.now()-start});
 }finally{await g.close();assert.deepEqual(g.live(),{gateway:0,origin:0});}
 return rows;
}
async function stress(engine){
 const g=await G.startGateway(E.fixtureConfig({engine}));const kinds=['plain','gzip','multi','chunked','no-transform','private','partial','etag'];
 let errors=0,n=0;const times=[],start=performance.now(),cpu=process.cpuUsage();
 try{
  for(let i=0;i<16;i++)await Promise.all(kinds.map(async k=>{const t=performance.now();const r=await g.request(k);times.push(performance.now()-t);n++;
   try{assert(r.ok);if(positive.includes(k)){assert.deepEqual(JSON.parse(decode(r)),expected);assert.equal(header(r,'content-length')[0],String(r.body.length));assert.equal(header(r,'etag').length,0);}else if(k==='partial'){assert.equal(r.status,206);assert.deepEqual(r.body,G.BODY.subarray(0,16))}else{assert.deepEqual(r.body,G.BODY)}}catch(e){errors++;throw e}}));
 }finally{await g.close();assert.deepEqual(g.live(),{gateway:0,origin:0});}
 times.sort((a,b)=>a-b);const usage=process.cpuUsage(cpu);return {engine,concurrency:8,n,errors,elapsedMs:performance.now()-start,p50:times[64],p95:times[121],p99:times[126],cpuUserMs:usage.user/1000,cpuSystemMs:usage.system/1000,peakRssKiB:process.resourceUsage().maxRSS,open:g.live()};
}
(async()=>{const a=await suite('baseline'),b=await suite('optimized');assert.deepEqual(a,b);const s=[await stress('baseline'),await stress('optimized')];console.log(JSON.stringify({scope:'real local HTTP/1.1 origin→gateway→client, synthetic content; no native Loon/HAR',results,parityPositiveEntities:Object.keys(a).length,stress:s,node:process.version},null,2))})().catch(e=>{console.error(e);process.exitCode=1});
