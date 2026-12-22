'use strict';
const {performance}=require('node:perf_hooks');
const {compareRules,patternFromRoutes}=require('./url-rule-proof.cjs');
const seeds=Array.from({length:32},(_,i)=>({host:'demo'+i+'.test',path:'/scope/path-'+i,query:i%2?'optional':'required'}));
const a=patternFromRoutes(seeds).pattern,b=patternFromRoutes(seeds.slice().reverse()).pattern;
const c=patternFromRoutes(seeds.map((r,i)=>i===31?{...r,path:'/scope/witness'}:r)).pattern;
const veryLong='^x'+('x'.repeat(8000))+'$';
const scenarios=[
 [a,b,'proved-equivalent'],[a,c,'different'],[a,veryLong,'unknown']
];
const start=performance.now(),seconds=Number(process.argv[2]||10);
let attempts=0,failures=0,heapHigh=0;
const tail=new Float64Array(12000);
while(performance.now()-start<seconds*1000){
 const [left,right,expected]=scenarios[attempts%scenarios.length];
 const t=performance.now(),r=compareRules(left,right);
 if(r.status!==expected||(expected==='different'&&r.witness!=='https://demo31.test/scope/path-31'))failures++;
 tail[attempts++%tail.length]=performance.now()-t;
 if(attempts%256===0)heapHigh=Math.max(heapHigh,process.memoryUsage().heapUsed);
}
const samples=Array.from(tail.slice(0,Math.min(attempts,tail.length))).sort((a,b)=>a-b);
const p=q=>+(samples[Math.ceil(q*samples.length)-1]||0).toFixed(6);
console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,durationMs:+(performance.now()-start).toFixed(3),
 rulesInSupportedUnion:32,acceptedPatternChars:a.length,unsupportedPatternChars:veryLong.length,attempts,failures,
 processMaxRSSKiB:process.resourceUsage().maxRSS,heapSampledHighBytes:heapHigh,
 latencyMs:{samples:samples.length,p50:p(.5),p95:p(.95),p99:p(.99)}},null,2));
if(failures||!attempts)process.exitCode=1;
