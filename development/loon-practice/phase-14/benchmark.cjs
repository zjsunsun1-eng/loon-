'use strict';
const {performance}=require('node:perf_hooks'),fs=require('node:fs'),{parseConfig}=require('./parser.cjs'),{analyze}=require('./model.cjs');
const R=String.raw;
const third=[
 ['x01','body','request'],['x02','script','response'],['x03','script','response'],['x04','body','response'],
 ['x05','script','request'],['x06','script','response'],['x07','header','request'],['x08','terminal','request']
].map(([id,role,phase],i)=>({id,rows:[{line:1,role,phase,pattern:R`/^https:\/\/synthetic\.invalid\/view(?:\?|$)/i`,flags:i%2?{display:true}:{},opaque:false}]}));
const fabricated=(prefix,n,scenario)=>Array.from({length:n},(_,i)=>({
 id:prefix+i,rows:[{line:1,role:i%2?'script':'body',phase:'response',
  pattern:scenario==='opaque'?R`/^https:\/\/fabricated\.invalid\/[^/]+$/`:R`/^https:\/\/synthetic\.invalid\/view`+(scenario==='sparse'?i:'')+R`(?:\?|$)/`,
  opaque:false,flags:{} }]
}));
function bench(label,inputs){
 for(let i=0;i<3;i++)analyze(inputs);
 global.gc?.();const heap0=process.memoryUsage().heapUsed, tt=[];let out;
 for(let i=0;i<30;i++){const t=performance.now();out=analyze(inputs);tt.push(performance.now()-t);}
 global.gc?.();tt.sort((a,b)=>a-b);
 return {label,plugins:inputs.length,rows:out.declaredRows,samples:tt.length,p50ms:tt[15],p95ms:tt[28],retainedHeapDelta:global.gc?process.memoryUsage().heapUsed-heap0:null,counts:out.counts};
}
function main(path){
 const raw=path?JSON.parse(fs.readFileSync(path,'utf8')):[], formatted=[];
 const frozen=raw.map(x=>{
  const model={...parseConfig(x.text,{name:x.id}),id:x.id};
  formatted.push({id:x.id,path:x.path,blob:x.blob,excludedLines:x.excluded,sourceLines:x.lines,parsedActions:model.rows.length,unknownLines:model.unknown.length,mitmMetadata:model.metadata.mitm.length,routingMetadata:model.metadata.route.length});
  return model;
 });
 const cohorts=[
   bench('80 synthetic sparse',fabricated('s',80,'sparse')),
   bench('80 synthetic overlapping',fabricated('d',80,'dense')),
   bench('80 synthetic opaque',fabricated('k',80,'opaque'))
 ];
 if(frozen.length)cohorts.push(bench('10 own archived extracts + 8 third-party-derived shapes + 62 synthetic',frozen.concat(third,fabricated('a',62,'dense'))));
 const report=frozen.length?analyze(frozen):null;
 return {node:process.version,cohorts,actualConfigurationNotCollected:true,formal:formatted,
  scan:report&&{declaredPlugins:report.declaredPlugins,declaredRows:report.declaredRows,counts:report.counts,
   examples:report.findings.filter(z=>z.urlEvidence==='overlap').slice(0,16)}};
}
if(require.main===module)console.log(JSON.stringify(main(process.argv[2]),null,2));
module.exports={main};
