'use strict';
// Real Node/zlib measurements on synthetic byte patterns only; not Loon or HTTP latency.
const assert=require('node:assert/strict'),os=require('node:os');
const {performance}=require('node:perf_hooks');
const z=require('node:zlib');
const {decodeObserved}=require('./compression-pipeline.cjs');
const input=Buffer.alloc(768*1024);
for(let i=0;i<input.length;i++)input[i]=(i%7777)^((i>>>8)&255);
const brOptions={params:{[z.constants.BROTLI_PARAM_QUALITY]:4}};
const g=z.gzipSync(input),d=z.deflateSync(input),b=z.brotliCompressSync(input,brOptions);
const layered=z.brotliCompressSync(g,brOptions);
const crc=Buffer.from(g);crc[crc.length-8]^=1;
const cases={
 'gzip-768KiB':[g,'gzip',true],
 'deflate-768KiB':[d,'deflate',true],
 'br-768KiB':[b,'br',true],
 'gzip-br-768KiB':[layered,'gzip, br',true],
 'gzip-limit-640KiB':[g,'gzip',false,{maxDecodedBytes:640*1024}],
 'gzip-truncated':[g.subarray(0,-2),'gzip',false],
 'deflate-truncated':[d.subarray(0,-2),'deflate',false],
 'br-truncated':[b.subarray(0,-2),'br',false],
 'gzip-crc':[crc,'gzip',false],
 'br-unverified':[b,'br',false,{},'decoded']
};
function run(id,n){
 const [wire,ce,want,opts,representation='wire']=cases[id];
 const evidence=Object.freeze({representation,contentEncoding:ce});
 const checked=out=>{
  assert.equal(out.status,want?'decoded':'pass-through');
  if(want)assert.deepEqual(out.body,input);else assert.equal(out.body,wire);
 };
 const saved=Buffer.from(wire);
 for(let i=0;i<30;i++)checked(decodeObserved(wire,evidence,opts));
 const before=process.memoryUsage(), rssBefore=process.resourceUsage().maxRSS;
 const ts=[];
 let heap=before.heapUsed, external=before.external, rss=before.rss, mismatches=0;
 const wall=performance.now();
 for(let i=0;i<n;i++){
  const t=performance.now(),out=decodeObserved(wire,evidence,opts);ts.push(performance.now()-t);
  try{checked(out)}catch{mismatches++;}
  if((i&15)===0){const m=process.memoryUsage();heap=Math.max(heap,m.heapUsed);external=Math.max(external,m.external);rss=Math.max(rss,m.rss);}
 }
 const wallMs=performance.now()-wall;
 assert.deepEqual(wire,saved);
 ts.sort((a,b)=>a-b);const q=k=>ts[Math.ceil(k*n)-1];
 return {case:id,samples:n,inputBytes:wire.length,expectedInspectionBytes:want?input.length:0,wallMs,
  p50Ms:q(.5),p95Ms:q(.95),p99Ms:q(.99),mismatches,
  lifetimeRssKiBBefore:rssBefore,lifetimeMaxRssKiB:process.resourceUsage().maxRSS,
  sampledHeapUsedMaxBytes:heap,sampledExternalMaxBytes:external,sampledRssMaxBytes:rss};
}
function cli(args){
 const [which='all',count='120']=args;
 const n=Number(count);
 if((which!=='all'&&!Object.hasOwn(cases,which))||!Number.isSafeInteger(n)||n<30||n>2000)
  throw Error('usage: [case|all] [30..2000]');
 const rows=(which==='all'?Object.keys(cases):[which]).map(x=>run(x,n));
 console.log(JSON.stringify({scope:'Node host native codecs, synthetic inputs, not network/Loon',
  environment:{node:process.version,zlib:process.versions.zlib,brotli:process.versions.brotli,platform:process.platform,arch:process.arch,cpu:os.cpus()[0]?.model},
  memory:'RSS is OS process lifetime high-water (KiB on Linux), includes fixture creation and earlier cases; post-call JS heap/external samples are not exact native working memory or decompression CPU budget.',
  methodology:'Nearest rank; compression to create all fixtures and correctness assertions outside per-decode timer. wallMs includes assertions. One selected case per new process isolates measured workload.',
  rows},null,2));
 if(rows.some(x=>x.mismatches))process.exitCode=1;
}
if(require.main===module)cli(process.argv.slice(2));
module.exports={cli};
