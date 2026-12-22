'use strict';
/* Offline Stage 15 Node instrumentation. No network, real URLs, or production writes. */
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const {performance} = require('node:perf_hooks');

const SCHEMA = 'loon-p15-node-stress-v1';
const route = 'https://display.example/feed';
const pattern = /^https:\/\/display\.example\/feed(?:\?[a-z0-9=]{0,32})?$/;
const exact = u => u === route || (u.startsWith(route+'?') && /^[a-z0-9=]{0,32}$/.test(u.slice(route.length+1)));
const marker = x => x?.tag === 'fixture-only' && x?.kind === 'promo' && x?.protect === false;
const usages = () => {
 const m = process.memoryUsage();
 return {rssBytes:m.rss,heapUsedBytes:m.heapUsed,processMaxRssKiB:process.resourceUsage().maxRSS};
};
const elapsed = t => performance.now()-t;
const quant = (a,p) => {
 const x = a.slice().sort((m,n)=>m-n);
 return x.length ? x[Math.max(0,Math.ceil(p*x.length)-1)] : null;
};
const latency = a => ({samples:a.length,p50ms:quant(a,.5),p95ms:quant(a,.95),p99ms:quant(a,.99)});
function fixtures(tinyOnly=false) {
 const build = (n,width,on=true)=>JSON.stringify({items:Array.from({length:n},(_,i)=>
 ({tag:on&&i%20===0?'fixture-only':'ordinary',kind:'promo',protect:i%20!==0,body:'x'.repeat(width)})),page:'keep'});
 const tiny=build(32,60);if(tinyOnly)return [{id:'tiny',raw:tiny,mode:'edit',url:route}];
 const medium=build(512,70), large=build(1800,180), oversize=build(2000,250), noHit=build(512,70,false);
 const invalid='{"items":[{"tag":"fixture-only","tag":"ordinary","kind":"promo","protect":false}]}';
 const retained='{ "id":900719925474099312345, "label":"\\u0041","n":1e+03 }';
 const removable='{"tag":"fixture-only","kind":"promo","protect":false}';
 const lex='{"items":['+removable+','+retained+'], "cursor":1e+02}';
 const lexExpected='{"items":['+retained+'], "cursor":1e+02}';
 const plain = (id,raw,mode='edit') => ({id, raw, mode, url:route});
 return [
  plain('tiny',tiny),plain('medium',medium),plain('large',large),plain('over-budget',oversize,'pass'),
  plain('no-hit',noHit,'pass'),plain('truncated',medium.slice(0,-1),'pass'),plain('duplicate-key',invalid,'pass'),
  plain('empty','','pass'),plain('would-empty','{"items":['+removable+']}','pass'),
  {...plain('literal-preservation',lex),expected:lexExpected},
  {...plain('off-route-large',large,'pass'),url:'https://display.example/reader'},
 ];
}
function ref(raw) {
 try {
  const x=JSON.parse(raw);
  if(!Array.isArray(x.items))return raw;
  const kept=x.items.filter(r=>!marker(r));
  return kept.length===0||kept.length===x.items.length?raw:JSON.stringify({...x,items:kept});
 } catch {return raw;}
}
function fit(f,out) {
 if(f.expected!==undefined)return f.expected===out;
 if(f.mode==='pass')return out===f.raw;
 return out===ref(f.raw)&&out!==f.raw;
}
function worker(dataset,variant,iterations) {
 const coldLoadStart=performance.now();
 const {editList}=require('../phase-13/data/data-policy.cjs');
 const loadMs=elapsed(coldLoadStart);
 const all=fixtures(), setupMemory=usages();
 const run = variant==='regex' ? (u,body)=>pattern.test(u)?editList(body,['items'],marker).body:body
   : (u,body)=>exact(u)?editList(body,['items'],marker).body:body;
 for(const f of all)if(!fit(f,run(f.url,f.raw)))throw Error('independent contract '+f.id);
 const samples=[], scenarioSamples=new Map();
 let failures=0, maxHeap=setupMemory.heapUsedBytes, maxRss=setupMemory.rssBytes;
 const sample = () => {
  const m=usages(); maxHeap=Math.max(maxHeap,m.heapUsedBytes); maxRss=Math.max(maxRss,m.rssBytes); return m;
 };
 if(dataset==='cold') {
  // No editList execution before the first timed effect in actual cold worker.
  // Cold gets its own implementation in coldWorker; reaching here is programmer error.
  throw Error('use coldWorker');
 }
 const measure = (id,call,ok) => {
  const t=performance.now(), y=call(), ms=elapsed(t);
  const s=scenarioSamples.get(id)||[];
  samples.push(ms);s.push(ms);scenarioSamples.set(id,s);
  if(!ok(y))failures++;
 };
 const timeline=[]; const start=performance.now(), cpuStart=process.cpuUsage();
 if(dataset==='route80') {
  const routes=Array.from({length:80},(_,i)=>'https://rule-'+i+'.example/feed');
  const set=new Set(routes);
  const rs=routes.map((_,i)=>new RegExp('^https://rule-'+i+'\\.example/feed$'));
  const pred=variant==='regex'?u=>rs.some(r=>r.test(u)):u=>set.has(u);
  for(let i=0;i<1000;i++)pred(routes[i%80]);
  const probes=[
   [routes[0],true,'first-hit'],[routes[79],true,'last-hit'],
   ['https://rule-79.example/not-feed',false,'path-miss'],['https://else.example/feed',false,'origin-miss']
  ];
  for(let i=0;i<iterations;i++){
   const [u,w,id]=probes[i%probes.length]; measure(id,()=>pred(u),x=>x===w);
   if(i%128===0)sample();
  }
 } else {
  const cases=dataset==='soak'?all.filter(x=>['tiny','medium','large','off-route-large','truncated','duplicate-key'].includes(x.id)):all;
  // Precompute expected once: checks do not contribute to timed operations; retained oracle strings are part of process RSS.
  const expected=new Map(cases.map(f=>[f.id,f.expected??(f.mode==='pass'?f.raw:ref(f.raw))]));
  for(const f of cases)for(let w=0;w<3;w++)run(f.url,f.raw);
  for(let i=0;i<iterations;i++){
   const f=cases[i%cases.length];
   measure(f.id,()=>run(f.url,f.raw),answer=>answer===expected.get(f.id));
   if(i%16===0)sample();
   if(dataset==='soak'&&i%Math.max(1,Math.floor(iterations/8))===0)timeline.push({at:i,ms:elapsed(start),...sample()});
  }
 }
 const final=sample(), cpu=process.cpuUsage(cpuStart);
 return {loadMs,cpuMs:(cpu.user+cpu.system)/1000,durationMs:elapsed(start),routeCount:dataset==='route80'?80:null,failures,failureRate:failures/iterations,attempts:iterations,latency:latency(samples),
   processMaxRssKiB:final.processMaxRssKiB,sampledHeapMaxBytes:maxHeap,sampledRssMaxBytes:maxRss,
   startHeapBytes:setupMemory.heapUsedBytes,endHeapBytes:final.heapUsedBytes,timeline,
   cases:Object.fromEntries([...scenarioSamples].map(([k,a])=>[k,latency(a)])),
   inputBytes:dataset==='route80'?null:Object.fromEntries(all.map(f=>[f.id,Buffer.byteLength(f.raw)]))};
}
function coldWorker(variant) {
 const before=usages(), start=performance.now(), {editList}=require('../phase-13/data/data-policy.cjs');
 const loadMs=elapsed(start);
 const f=fixtures(true)[0], fStart=performance.now(), firstCpu=process.cpuUsage();
 const matched=variant==='regex'?pattern.test(f.url):exact(f.url);
 const out=matched?editList(f.raw,['items'],marker).body:f.raw;
 const firstCallMs=elapsed(fStart), cpu=process.cpuUsage(firstCpu), ok=fit(f,out), after=usages();
 return {loadMs,firstCallMs,firstCpuMs:(cpu.user+cpu.system)/1000,ok,processMaxRssKiB:after.processMaxRssKiB,
   sampledHeapMaxBytes:Math.max(before.heapUsedBytes,after.heapUsedBytes),sampledRssMaxBytes:Math.max(before.rssBytes,after.rssBytes)};
}
function launch(dataset,variant,n) {
 const t=performance.now();
 const p=spawnSync(process.execPath,[__filename,'--worker',dataset,variant,String(n)],{encoding:'utf8',timeout:180_000,maxBuffer:4096*1024});
 const totalWallMs=elapsed(t);
 if(p.error||p.status!==0)throw Error('child '+dataset+'/'+variant+' '+(p.error?.code??p.status)+' '+p.stderr.slice(0,500));
 return {...JSON.parse(p.stdout),totalWallMs};
}
const environment=()=>({node:process.version,v8:process.versions.v8,platform:process.platform,arch:process.arch,release:os.release(),cpuModel:os.cpus()[0]?.model??null,cpuLogical:os.cpus().length});
const workloads=options=>({cold:options.quick?8:100,warm:options.quick?110:1100,route80:options.quick?800:16000,soak:options.quick?120:12000});
function run(options={}) {
 const config=workloads(options), installed={};
 for(const variant of ['regex','exact'])installed[variant]={};
 const collect={regex:[],exact:[]};
 for(let i=0;i<config.cold;i++)for(const k of i%2?['exact','regex']:['regex','exact'])collect[k].push(launch('cold',k,1));
 for(const variant of ['regex','exact']){
  const measurements=collect[variant];
  installed[variant].cold={attempts:measurements.length,failures:measurements.filter(x=>!x.ok).length,failureRate:measurements.filter(x=>!x.ok).length/measurements.length,latency:latency(measurements.map(x=>x.totalWallMs)),
   loadLatency:latency(measurements.map(x=>x.loadMs)),firstCallLatency:latency(measurements.map(x=>x.firstCallMs)),firstCpuLatency:latency(measurements.map(x=>x.firstCpuMs)),
   processMaxRssKiB:Math.max(...measurements.map(x=>x.processMaxRssKiB)),sampledHeapMaxBytes:Math.max(...measurements.map(x=>x.sampledHeapMaxBytes))};
 }
 for(const [i,key] of ['warm','route80','soak'].entries()){
  for(const variant of i%2?['exact','regex']:['regex','exact'])installed[variant][key]=launch(key,variant,config[key]);
 }
 return {schema:SCHEMA,scope:'synthetic Node-only; targeted URL JavaScript models, not actual Rewrite, devices, or native Loon',environment:environment(),
  config,startedAt:options.startedAt??null,percentile:'nearest rank; p99 with <100 samples equals/approaches maximum',
  memory:'Linux process lifetime high water RSS (KiB) including Node; heap is sampled post-call and can miss execution peak. Finite test, not leak proof.',
  variants:installed};
}
function compare(previous,current,variant='exact') {
 if(!['exact','regex'].includes(variant))throw Error('unknown variant');
 if(previous?.schema!==SCHEMA||current?.schema!==SCHEMA)throw Error('incompatible schema');
 for(const key of ['environment','config'])if(JSON.stringify(previous[key])!==JSON.stringify(current[key]))throw Error('incompatible '+key);
 const regressions=[], comparisons=[];
 for(const name of ['cold','warm','route80','soak']){
  const a=previous.variants?.[variant]?.[name],b=current.variants?.[variant]?.[name];
  if(!a||!b||a.attempts!==b.attempts||a.attempts!==current.config[name]||
     !Number.isInteger(a.failures)||!Number.isInteger(b.failures)||Math.min(a.failures,b.failures)<0||
     Math.max(a.failures,b.failures)>a.attempts)throw Error('invalid comparable samples '+name);
  if(a.failures!==0)throw Error('unhealthy baseline '+name);
  const signature=x=>JSON.stringify({routeCount:x.routeCount??null,inputBytes:x.inputBytes??null,
     cases:Object.fromEntries(Object.entries(x.cases??{}).sort(([u],[v])=>u.localeCompare(v)).map(([k,row])=>[k,row.samples]))});
  if(signature(a)!==signature(b))throw Error('incompatible scenario mix '+name);
  if(b.failures!==0)regressions.push({name,kind:'functional',failures:b.failures});
  const measured=[['p95ms',a.latency?.p95ms,b.latency?.p95ms,1.35,name==='route80'?.03:1],
                  ['p99ms',a.latency?.p99ms,b.latency?.p99ms,1.55,name==='route80'?.06:3],
                  ['rssKiB',a.processMaxRssKiB,b.processMaxRssKiB,1.25,4096],
                  ['sampledHeapBytes',a.sampledHeapMaxBytes,b.sampledHeapMaxBytes,1.40,4*1024*1024]];
  for(const [kind,baseline,actual,ratio,absolute] of measured){
   if(![baseline,actual].every(x=>typeof x==='number'&&Number.isFinite(x)&&x>=0))throw Error('invalid comparable metric '+name+'/'+kind);
   const row={name,kind,baseline,actual,ratio,absolute};
   comparisons.push(row);
   if(actual>baseline*ratio && actual-baseline>absolute)regressions.push(row);
  }
  for(const [key,baseCase] of Object.entries(a.cases??{})){
   const nowCase=b.cases[key];
   // Tail estimates of very small strata are reported, not release gates.
   for(const [kind,min,ratio,absolute] of [['p95ms',20,1.50,name==='route80'?.03:1],
        ['p99ms',100,1.65,name==='route80'?.06:3]]){
    if(baseCase.samples<min)continue;
    const baseline=baseCase[kind],actual=nowCase[kind];
    if(![baseline,actual].every(x=>typeof x==='number'&&Number.isFinite(x)&&x>=0))throw Error('invalid scenario metric '+key);
    const row={name,scenario:key,kind,baseline,actual,ratio,absolute};
    comparisons.push(row);
    if(actual>baseline*ratio&&actual-baseline>absolute)regressions.push(row);
   }
  }
 }
 return {variant,ok:regressions.length===0,regressions,comparisons};
}
function main(args) {
 if(args[0]==='--worker'){
  const [,dataset,variant,n]=args;
  if(!['cold','warm','route80','soak'].includes(dataset)||!['regex','exact'].includes(variant)
   || !Number.isInteger(+n)||+n<1||+n>100000)throw Error('invalid worker arguments');
  console.log(JSON.stringify(dataset==='cold'?coldWorker(variant):worker(dataset,variant,+n)));return;
 }
 if(args[0]==='--compare'){
  if(args.length<3||args.length>4)throw Error('usage: --compare reference.json current.json [exact|regex]');
  const [,,current,v]=args;
  const result=compare(JSON.parse(fs.readFileSync(args[1],'utf8')),JSON.parse(fs.readFileSync(current,'utf8')),v);
  console.log(JSON.stringify(result,null,2)); if(!result.ok)process.exitCode=2; return;
 }
 if(args.length>1||(args.length===1&&args[0]!=='--quick'))throw Error('usage: [--quick] | --compare reference current [exact|regex]');
 const report=run({quick:args.includes('--quick'),startedAt:new Date().toISOString()});
 console.log(JSON.stringify(report,null,2));
 if(Object.values(report.variants).some(v=>Object.values(v).some(x=>x.failures)))process.exitCode=2;
}
if(require.main===module)main(process.argv.slice(2));
module.exports={exact,pattern,fixtures,worker,coldWorker,run,compare,main};
