'use strict';
// Isolated Node diagnostic: demonstrate backing allocation retention, not a Loon benchmark.
const {spawnSync}=require('node:child_process');
const {performance,PerformanceObserver}=require('node:perf_hooks');
const assert=require('node:assert/strict');
const modes=['view','copy','string-slice','string-copy'];
function sample(label){return {label,...process.memoryUsage(),maxRSSKiB:process.resourceUsage().maxRSS};}
const immediate=()=>new Promise(resolve=>setImmediate(resolve));
async function diagnosticGC(){for(let i=0;i<4;i++){global.gc();await immediate();await immediate();}}
async function work(mode){
 const samples=[],events=[];const gc=new PerformanceObserver(l=>{for(const r of l.getEntries())events.push({kind:r.detail?.kind,durationMs:r.duration});});gc.observe({entryTypes:['gc']});
 await diagnosticGC();samples.push(sample('before'));
 const held=[];const start=performance.now();
 for(let n=0;n<12;n++){
   let b=Buffer.allocUnsafeSlow(4*1024*1024);b.fill(65+n);
   if(mode==='view')held.push(b.subarray(0,32));
   else if(mode==='copy')held.push(Buffer.from(b.subarray(0,32)));
   else {
     const s=b.toString('latin1'); const part=s.slice(0,32);
     held.push(mode==='string-copy'?Buffer.from(part,'latin1').toString('latin1'):part);
   }
   samples.push(sample('allocated-'+n));
 }
 const elapsed=performance.now()-start;
 await diagnosticGC();samples.push(sample('held-after-gc'));
 for(let i=0;i<held.length;i++){assert.equal(held[i].length,32);assert.equal(typeof held[i]==='string'?held[i].charCodeAt(0):held[i][0],65+i);}
 held.length=0;await diagnosticGC();samples.push(sample('released-after-gc'));
 gc.disconnect();console.log(JSON.stringify({mode,node:process.version,elapsedMs:elapsed,samples,gc:events,correct:true}));
}
if(process.argv[2])work(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1});
else{
 const runs=[];for(const mode of [...modes,...modes.slice().reverse()]){const r=spawnSync(process.execPath,['--expose-gc',__filename,mode],{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr);runs.push(JSON.parse(r.stdout));}
 console.log(JSON.stringify({protocol:'12 x 4MiB touched buffers; retain only 32 units; independent processes AB/BA, GC diagnostic separately, no production inference',runs},null,2));
}
