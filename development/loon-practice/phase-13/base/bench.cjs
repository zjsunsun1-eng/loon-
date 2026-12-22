'use strict';
const {performance}=require('node:perf_hooks'),{editList}=require('../data/data-policy.cjs'),{runLocal}=require('./exchange.cjs');
const median=(x,q)=>x.slice().sort((a,b)=>a-b)[Math.min(x.length-1,Math.floor(q*x.length))];
const opts={enabled:true,method:'GET',acceptRoute:u=>u==='https://fixture.invalid/demo'};
const run=x=>editList(x,['items'],r=>r?.type==='promo'&&r?.evidence==='explicit'&&r?.protect===false);
const aggregate={node:process.version,environment:'local synthetic Node; retained heap delta is not peak or iPhone memory',groups:[]};
for(const n of [32,512,1600]){
 const value=JSON.stringify({items:Array.from({length:n},(_,i)=>({type:i%16===0?'promo':'story',evidence:i%16===0?'explicit':'',protect:i%16!==0,text:'x'.repeat(90)}))});
 const q={body:value,url:'https://fixture.invalid/demo',phase:'response',method:'GET',status:200,writer:'sole-verified',mediaType:'application/json'};
 for(const [tag,ctx] of [['positive',q],['unrelated',{...q,url:'https://fixture.invalid/other'}]]){
  for(let i=0;i<5;i++)runLocal(ctx,opts,run);
  global.gc?.();const startMem=process.memoryUsage().heapUsed;
  const times=[];let removed=0;for(let i=0;i<30;i++){const start=performance.now();removed+=runLocal(ctx,opts,run).removed??0;times.push(performance.now()-start);}
  global.gc?.();const heap=process.memoryUsage().heapUsed-startMem;
  aggregate.groups.push({scenario:tag,bytes:Buffer.byteLength(value),samples:30,removed,p50_ms:median(times,0.5),p95_ms:median(times,0.95),post_gc_heap_delta:global.gc?heap:null});
 }
}
console.log(JSON.stringify(aggregate,null,2));
