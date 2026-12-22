'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{createHash}=require('node:crypto');
const {performance}=require('node:perf_hooks');
const {createAssetStore}=require('./asset-store.cjs');
const arg=Number(process.argv[2]||10), dir=fs.mkdtempSync(path.join(process.env.P24_TMP||os.tmpdir(),'asset-bench-'));
try{
 const asset=Buffer.alloc(262144,0xA7), sha256=createHash('sha256').update(asset).digest('hex');
 const meta=id=>({id,assets:[{name:'data',size:asset.length,sha256,dependsOn:[]}]});
 const payload=new Map([['data',asset]]), store=createAssetStore(dir);
 const samples=new Float64Array(2000);
 let generation=0,total=0,failures=0,bytesHigh=0;
 const t0=performance.now();
 do{
  const t=performance.now(), id=total%2===0?'one':'two';
  const result=store.activate(generation,meta(id),payload);
  if(result.status!=='ok'||result.generation!==generation+1||result.active.id!==id){failures++;break;}
  generation++;
  const read=createAssetStore(dir).read();
  if(read.status!=='ok'||read.generation!==generation||read.active.assets[0].sha256!==sha256){failures++;break;}
  samples[total++%samples.length]=performance.now()-t;
  bytesHigh=Math.max(bytesHigh,fs.statSync(path.join(dir,'asset-state.json')).size);
 }while(performance.now()-t0<arg*1000);
 const times=Array.from(samples.subarray(0,Math.min(samples.length,total))).sort((a,b)=>a-b);
 const q=x=>+(times[Math.ceil(x*times.length)-1]||0).toFixed(3);
 console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,filesystem:process.env.P24_TMP==='/dev/shm'?'tmpfs':'test-temp',
 elapsedMs:+(performance.now()-t0).toFixed(3),total,failures,maxStateFileBytes:bytesHigh,
 payloadBytes:asset.length,processMaxRSSKiB:process.resourceUsage().maxRSS,
 finalStoreFiles:fs.readdirSync(dir).sort(),latencyMs:{sampleCount:times.length,p50:q(.5),p95:q(.95),p99:q(.99)}},null,2));
 if(failures||total<1)process.exitCode=1;
}finally{fs.rmSync(dir,{recursive:true,force:true});}
