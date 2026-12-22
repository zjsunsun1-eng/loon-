'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),z=require('node:zlib'),{performance}=require('node:perf_hooks');
const {processComplete,guarded}=require('./mixed-frames.cjs');
const spec=(kind,codings)=>({complete:true,representation:'base64-wire',kind,schema:'phase21-demo-'+kind+'-v1',contentEncoding:codings.length?codings.join(', '):'identity'});
const bank={gzip:[z.gzipSync,z.gunzipSync],deflate:[z.deflateSync,z.inflateSync],br:[z.brotliCompressSync,z.brotliDecompressSync]};
const pack=(b,cs)=>cs.reduce((x,c)=>bank[c][0](x),Buffer.from(b)).toString('base64');
const unpack=(b,cs)=>cs.slice().reverse().reduce((x,c)=>bank[c][1](x),Buffer.from(b,'base64'));
const promo='{"kind":"demo.promo","scope":"synthetic-display"}';
const ndKeep=Buffer.from('{"kind":"normal","text":"中文😀","unknown":[1]}\r\n\n{}\n');
const ndBody=Buffer.concat([Buffer.from(promo+'\n'),ndKeep]);
const sseKeep=Buffer.from('id: 51\r\n:keep\r\ndata: 欢迎😀\r\n\r\ndata: [DONE]\n\n');
const sseBody=Buffer.concat([sseKeep.subarray(0,0),Buffer.from('event: demo.promo\r\ndata: '+promo+'\r\n\r\n'),sseKeep]);
function frame(payload,flag=0){const h=Buffer.alloc(5);h[0]=flag;h.writeUInt32BE(payload.length,1);return Buffer.concat([h,payload]);}
const ordinary=Buffer.from('22020802488100','hex'),advert=Buffer.from('220408011200','hex');
const gKeep=Buffer.concat([frame(ordinary),frame(Buffer.alloc(0))]);
const gBody=Buffer.concat([frame(Buffer.concat([ordinary,advert])),frame(Buffer.alloc(0))]);
for(const [kind,body,keep] of [['ndjson',ndBody,ndKeep],['sse',sseBody,sseKeep],['grpc',gBody,gKeep]]){
 for(const cs of [[],['gzip'],['gzip','br']])test(kind+' '+(cs.join(',')||'identity')+' exact survivors',async()=>{
  const a=pack(body,cs),r=await processComplete(a,spec(kind,cs),1);assert.equal(r.changed,true,JSON.stringify(r));assert.equal(r.removed,1);assert.deepEqual(unpack(r.body,cs),keep);
  const again=await processComplete(r.body,spec(kind,cs),3);assert.equal(again.changed,false);assert.equal(again.body,r.body);
 });
}
test('incomplete, unsupported compressed flag and bad gRPC message preserve whole original',async()=>{
 for(const extra of [Buffer.from([0,0,0]),frame(ordinary,1),frame(Buffer.from('0b0c','hex'))]){
  const a=pack(Buffer.concat([gBody,extra]),['br']);const r=await processComplete(a,spec('grpc',['br']));assert.equal(r.changed,false);assert.equal(r.body,a);
 }
});
test('late malformed NDJSON and SSE partial event, incorrect coding and proof',async()=>{
 for(const [k,v] of [['ndjson',Buffer.concat([ndBody,Buffer.from('{')])],['sse',Buffer.concat([sseBody,Buffer.from('data: incomplete')])]]){
  const a=pack(v,['gzip']);assert.equal((await processComplete(a,spec(k,['gzip']))).body,a);
 }
 const a=pack(ndBody,['gzip','br']);for(const e of [{...spec('ndjson',['br','gzip'])},{...spec('ndjson',['gzip','br']),complete:false},{...spec('ndjson',['gzip','br']),schema:'unknown'}])assert.equal((await processComplete(a,e)).body,a);
});
test('prior lifecycle discards replacement on configuration generation change',async()=>{
 let g=0;const scheduler={now:()=>performance.now(),set:(ms,fn)=>setTimeout(fn,Math.ceil(ms)+2),clear:clearTimeout};
 const input=pack(gBody,['gzip']);const p=guarded(input,spec('grpc',['gzip']),{generation:g,readGeneration:()=>g,deadlineMs:100,scheduler,step:1});g=1;
 const r=await p;assert.equal(r.kind,'original');assert.equal(r.value,input);
});
test('prior lifecycle on valid complete framed display',async()=>{
 const scheduler={now:()=>performance.now(),set:(ms,fn)=>setTimeout(fn,Math.ceil(ms)+2),clear:clearTimeout};
 const input=pack(ndBody,['br']),r=await guarded(input,spec('ndjson',['br']),{generation:1,readGeneration:()=>1,deadlineMs:100,scheduler,step:2});
 assert.equal(r.kind,'replace');assert.deepEqual(unpack(r.value,['br']),ndKeep);
});
test('prior single-flight cache: only deterministic synthetic fixture uses fixed identity, no cross-body caching',async()=>{
 const path=require('node:path');const base=process.env.PREVIOUS_PHASES||path.resolve(__dirname,'..');
 const {createAsyncCache}=require(path.join(base,'phase-20','async-cache.cjs'));
 const cache=createAsyncCache({ttlMs:1000,timeoutMs:500,maxEntries:2,maxInFlight:1});
 const input=pack(ndBody,['gzip']),e=spec('ndjson',['gzip']);let calls=0;
 const loader=async()=>{calls++;const r=await processComplete(input,e,2);return r.body;};
 const a=cache.get('synthetic-fixture-A',loader),b=cache.get('synthetic-fixture-A',loader);
 assert.equal(a,b);const x=await a;assert.equal(x.status,'loaded');assert.deepEqual(unpack(x.value,['gzip']),ndKeep);assert.equal(calls,1);
 cache.setGeneration(1);await cache.get('synthetic-fixture-A',loader);assert.equal(calls,2);
 cache.close();assert.equal(cache.stats().entries,0);assert.equal(cache.stats().inFlight,0);
});
