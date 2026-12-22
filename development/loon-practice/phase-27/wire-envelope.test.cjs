'use strict';
const T=require('node:test'),A=require('node:assert/strict'),z=require('node:zlib');
const {startLab,collectLab}=require('./wire-loopback.cjs');
const {transformEnvelope,fixtureConfig}=require('./envelope.cjs');
const values=(headers,key)=>headers.filter(([n])=>n.toLowerCase()===key).map(([,v])=>v);
const control=id=>({id,kind:'news',title:'normal',other:{unknown:true}});
const expected={cards:[control(2)],side:{cards:[control(3)]},footer:{token:'display-fixture'}};
async function setup(t){const h=await startLab();t.after(()=>h.close());return h;}
T('complete real entities preserve supported coding and emit exact length of new bytes',async t=>{
 const h=await setup(t);
 const cases=[
 ['plain',b=>b],['chunked',b=>b],['gzip',z.gunzipSync],['deflate',z.inflateSync],
 ['br',z.brotliDecompressSync],['multi',b=>z.gunzipSync(z.brotliDecompressSync(b))]
 ];
 for(const [k,decode] of cases){
  const r=await collectLab(h.port,k);
  A.equal(r.status,'observed');
  const out=transformEnvelope(r.input,fixtureConfig());
  A.equal(out.changed,true,k+' '+out.reason);A.equal(out.removed,2);
  A.deepEqual(JSON.parse(decode(out.body)),expected);
  A.deepEqual(values(out.headers,'content-encoding'),values(r.input.headers,'content-encoding'));
  A.deepEqual(values(out.headers,'content-length'),[String(out.body.length)]);
  A.deepEqual(values(out.headers,'transfer-encoding'),[]);
 }
});
T('cache validators invalidated on changed body; no assumptions for conditional or partial',async t=>{
 const h=await setup(t);
 const main=await collectLab(h.port,'etag');const o=transformEnvelope(main.input,fixtureConfig());
 A.equal(o.changed,true,o.reason);A.deepEqual(values(o.headers,'etag'),[]);
 A.deepEqual(values(o.headers,'last-modified'),[]);A.deepEqual(values(o.headers,'vary'),['Accept-Encoding']);
 A.deepEqual(values(o.headers,'cache-control'),['no-store']);
 for(const [k,options] of [['etag',{conditional:true}],['plain',{conditional:true}],['etag',{method:'HEAD'}],
 ['range',{}],['redirect',{}],['empty',{}]]){
  const {input}=await collectLab(h.port,k,options);
  const v=transformEnvelope(input,fixtureConfig());
  A.equal(v.changed,false,k+' '+v.reason);A.equal(v.body,input.body);A.equal(v.headers,input.headers);
 }
});
T('encoded-vs-invalid evidence and trailers refuse edit without losing original bytes',async t=>{
 const h=await setup(t);
 for(const k of ['duplicate','bad','charset','type','trailer']){
  const {input}=await collectLab(h.port,k);
  const o=transformEnvelope(input,fixtureConfig());
  A.equal(o.changed,false,k+' '+o.reason);A.equal(o.body,input.body);A.equal(o.headers,input.headers);
 }
});
