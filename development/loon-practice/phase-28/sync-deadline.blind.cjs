'use strict';
const assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
const {resolve}=require('node:path');
const {createBudget}=require(resolve(process.argv[2]));
(async()=>{
 const pool=createBudget({maxActive:1,maxQueued:0,maxBytes:64,timeoutMs:18});
 let before,after,attemptedLate=false;const entered=performance.now();
 const result=await pool.run(4,(_signal,mayPublish)=>{
  before=mayPublish();const stop=Math.max(entered+42,performance.now()+26);
  while(performance.now()<stop){}
  after=mayPublish();if(after)attemptedLate=true;
  return 'late-result';
 });
 assert.equal(before,true);assert.equal(after,false);assert.equal(attemptedLate,false);
 assert.deepEqual(result,{status:'unavailable',reason:'timeout'});
 await pool.drain();const stats=pool.stats();
 assert.equal(stats.active,0);assert.equal(stats.reservedBytes,0);assert.equal(stats.timers,0);
 console.log(JSON.stringify({node:process.version,REPORT:[{name:'monotonic publication gate rejects synchronous work completing beyond deadline without claiming JS preemption',pass:true}]},null,2));
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
