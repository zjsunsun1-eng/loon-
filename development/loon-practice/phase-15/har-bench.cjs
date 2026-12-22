'use strict';
// Real-capture performance is private local replay only. No URLs, names or bodies in the output.
const assert=require('node:assert/strict'), os=require('node:os');
const {performance}=require('node:perf_hooks');
const {exercise}=require('../phase-13/replay/run.cjs');
const {runLocal}=require('../phase-13/base/exchange.cjs');
const N=120, WARM=20;
function stat(t) {
  const v=t.samples.sort((a,b)=>a-b), at=q=>v[Math.ceil(q*v.length)-1]??null;
  return {n:v.length,p50Ms:at(.50),p95Ms:at(.95),p99Ms:at(.99),failures:t.failures,
          failureRate:v.length?t.failures/v.length:null,bytesMin:t.min===Infinity?null:t.min,bytesMax:t.max};
}
const acc=()=>({samples:[],failures:0,min:Infinity,max:0});
function benchmark(files) {
  assert.ok(files.length>0);
  const runs={it:{enabled:acc(),off:acc(),idempotent:acc()},gamersky:{enabled:acc(),off:acc(),idempotent:acc()}};
  const corpus=exercise(files,(key,{exchange,on,off,apply,expected,removed})=>{
    // Each edit has already passed an independent keep/drop oracle in exercise.
    const ops=[
      ['enabled',exchange,on,expected,removed],
      ['off',exchange,off,exchange.body,0],
      ['idempotent',{...exchange,body:expected},on,expected,0]
    ];
    for(const [label,ex,opt,want,drop] of ops) {
      const t=runs[key][label], b=Buffer.byteLength(ex.body);
      for(let i=0;i<WARM;i++) assert.equal(runLocal(ex,opt,apply).body,want);
      t.min=Math.min(t.min,b); t.max=Math.max(t.max,b);
    }
    for(let i=0;i<N;i++) {
      // Rotate execution order to distribute warm-up and GC effects.
      for(let k=0;k<ops.length;k++){
        const [label,ex,opt,want,drop]=ops[(i+k)%ops.length], t=runs[key][label], start=performance.now();
        const out=runLocal(ex,opt,apply);
        t.samples.push(performance.now()-start);
        if(out.body!==want || (out.removed??0)!==drop || out.changed!==(want!==ex.body))t.failures++;
      }
    }
  });
  assert.ok(corpus.it.original+corpus.gamersky.original>0,'No eligible original response');
  assert.equal(corpus.it.original+corpus.gamersky.original,corpus.it.checks+corpus.gamersky.checks,
    'Only original-response archives accepted for this benchmark');
  const times=Object.fromEntries(Object.entries(runs).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).map(([l,t])=>[l,stat(t)]))]));
  for(const [k,series] of Object.entries(times))for(const data of Object.values(series))
    assert.equal(data.n,corpus[k].original*N,'Original-replay observer coverage mismatch');
  const failures=Object.values(times).flatMap(Object.values).reduce((n,x)=>n+x.failures,0);
  return {schema:1,kind:'authorized original HAR offline replay; not network or iPhone',environment:{node:process.version,platform:process.platform,arch:process.arch,cpu:os.cpus()[0]?.model,release:os.release()},sampleMethod:'120 warm repeated calls per original per path; fixture extraction, disk, and assertions outside timer; repeated calls are not distinct interactions',corpus,times,failures};
}
module.exports={benchmark,stat};
if(require.main===module)try {
  const report=benchmark(process.argv.slice(2));
  console.log(JSON.stringify(report,null,2));process.exitCode=report.failures?1:0;
}catch{
  console.error('P15 historical replay rejected; no private payload emitted.');process.exitCode=1;
}
