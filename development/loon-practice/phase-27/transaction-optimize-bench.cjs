'use strict';
// Run each baseline/optimized encoding in a separate Node process, e.g.
// node transaction-optimize-bench.cjs baseline identity 80
const assert=require('node:assert/strict'),{gzipSync,gunzipSync}=require('node:zlib'),{performance}=require('node:perf_hooks');
function paired(variant){
 if(variant==='baseline')return require('../phase-26/system-lab.cjs');
 if(variant==='optimized')return require('./system-lab-optimized.cjs');
 throw Error('mode');
}
function configure(S,mask,custom={}){
 const snapshot=JSON.stringify({version:2,remoteRevision:0,local:{'display.feed':Boolean(mask&1),'display.side':Boolean(mask&2)},remote:{}});
 return {snapshot,generation:1,expectedGeneration:1,manifestDigest:S.expectedManifestDigest(),bodyRewrite:false,...custom};
}
function input(S,raw,encoding,custom={}){
 const b=Buffer.isBuffer(raw)?raw:Buffer.from(raw);
 return {url:S.ROUTE,method:'GET',status:200,mediaType:'application/json',encoding,
  bytes:encoding==='gzip'?gzipSync(b):b,writer:'sole-verified',...custom};
}
const positive=id=>({id,kind:'demo-promo',placement:'lab-paid',pinned:false,essential:false});
const organic=id=>({id,kind:'normal',title:'测试文本'.repeat(10),meta:{x:id}});
function exact(a,b){assert.equal(a.reason,b.reason);assert.equal(a.changed,b.changed);assert.equal(a.removed,b.removed);assert.deepEqual(a.bytes,b.bytes);}
function parity(){
 const A=paired('baseline'),B=paired('optimized');
 let seed=9287, tests=0;
 const rand=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 const special='{"big":9007199254740993,"pos":"\\u4e2d","zero":-0,"n":1e400}',promo=JSON.stringify(positive(2));
 const protectedCase=promo.replace('"essential":false','"essential":true');
 const bodies=['{','{"cards":[],"side":{"cards":null}}','{"cards":['+promo+'],"side":{"cards":['+special+']}}',
  '{"cards":['+promo+','+special+'],"side":{"cards":['+protectedCase+']}}',
  '{"cards":[{"id":1,"\\u0069d":2}],"side":{"cards":[]}}',
  '{"cards":[],"side":{"cards":[]},"constructed":{"prototype":2}}',
  '{"cards":['+special+','+promo+'],"side":{"cards":['+special+','+promo+']},"x":9e400}',
  'null','[]','{"cards":[],"side":{"cards":[]}}',
  '{"cards":[],"side":{"cards":[]},"unknown":{"name":"x"}}',
  Buffer.from([0xc0,0x80])];
 for(let i=0;i<160;i++){
  const rows=n=>Array.from({length:n},(_,j)=>rand()%5<2?JSON.stringify(positive(j)):rand()%7===0?protectedCase:special).join(', \r\n');
  bodies.push('{"cards":['+rows(rand()%20)+'],"side":{"cards":['+rows(rand()%16)+']},"normal":true}');
 }
 for(const enc of ['identity','gzip'])for(const raw of bodies)for(let mask=0;mask<4;mask++){
  const source=input(A,raw,enc);
  exact(A.apply(source,configure(A,mask)),B.apply(source,configure(B,mask)));tests++;
 }
 for(const patch of [{status:304},{writer:'ambiguous'},{method:'HEAD'},{url:A.ROUTE+'/neighbor'},{mediaType:'text/html'},{encoding:'br'},
  {bytes:Buffer.from([31,139,8,0])}]){
  const source=input(A,bodies.at(-1),'gzip',patch);
  exact(A.apply(source,configure(A,3)),B.apply(source,configure(B,3)));tests++;
 }
 for(const patch of [{snapshot:'{'},{expectedGeneration:2},{manifestDigest:'not-baseline'},{bodyRewrite:true}]){
  const source=input(A,bodies.at(-1),'gzip');
  exact(A.apply(source,configure(A,3,patch)),B.apply(source,configure(B,3,patch)));tests++;
 }
 console.log(JSON.stringify({mode:'complete P26 system parity, synthetic',cases:tests,node:process.version}));
}
function bench(variant,encoding,trials){
 if(!['identity','gzip'].includes(encoding)||!Number.isSafeInteger(trials)||trials<10||trials>500)throw Error('benchmark args');
 const S=paired(variant);
 const a=Array.from({length:600},(_,i)=>i%7===0?positive(i):organic(i));
 const b=Array.from({length:600},(_,i)=>i%9===0?positive(i+1000):organic(i+1000));
 const raw=Buffer.from(JSON.stringify({cards:a,side:{cards:b},tail:'preserve'}));
 const expected={cards:a.filter(x=>x.kind==='normal'),side:{cards:b.filter(x=>x.kind==='normal')},tail:'preserve'};
 const n=a.length+b.length-expected.cards.length-expected.side.cards.length, conf=configure(S,3), req=input(S,raw,encoding);
 const check=r=>{
  assert.equal(r.removed,n);assert.deepEqual(JSON.parse(encoding==='gzip'?gunzipSync(r.bytes):r.bytes),expected);
 };
 for(let i=0;i<10;i++)check(S.apply(req,conf));
 const rssBeforeKiB=process.resourceUsage().maxRSS;
 const time=[],cpu=[],start=performance.now(),begCpu=process.cpuUsage();
 for(let i=0;i<trials;i++){
  const c=process.cpuUsage(),t=performance.now(),r=S.apply(req,conf),elapsed=performance.now()-t,u=process.cpuUsage(c);
  time.push(elapsed);cpu.push((u.user+u.system)/1000);check(r);
 }
 const metric=values=>{
  values.sort((a,b)=>a-b);
  const q=p=>values[Math.ceil(values.length*p)-1];
  return {p50:q(.50),p95:q(.95),p99:q(.99)};
 };
 const complete=process.cpuUsage(begCpu);
 console.log(JSON.stringify({variant,encoding,node:process.version,platform:process.platform,arch:process.arch,concurrency:1,prewarm:10,trials,
  bytes:raw.length,wireBytes:req.bytes.length,targetPerTrial:n,failures:0,wallMs:metric(time),cpuMs:metric(cpu),
  elapsedWithCheckMs:performance.now()-start,totalCpuWithCheckMs:(complete.user+complete.system)/1000,
  rssHighWaterBeforeKiB:rssBeforeKiB,rssPeakLifetimeKiB:process.resourceUsage().maxRSS}));
}
function main(argv){
 if(argv[0]==='parity')return parity();
 return bench(argv[0],argv[1],Number(argv[2]||80));
}
if(require.main===module)main(process.argv.slice(2));
module.exports={main,paired};
