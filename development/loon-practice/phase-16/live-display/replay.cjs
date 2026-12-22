'use strict';
// Offline HAR replay only. No service calls, no filenames, request URLs, bodies or headers in reports.
const fs=require('node:fs'),a=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const route=/^https:\/\/dingshi2\.qiumibao\.com\/livetext\/data\/cache\/livetext\/\d+\/\d+\/(lit_)?page_\d+\/\d+\.json(?:\?[^#\r\n]*)?$/;
function snapshots(files) {
 if(!files.length||files.length>8)throw Error('archive count');
 let total=0,excluded=0;const list=[];
 for(const name of files){
  if(fs.statSync(name).size>32*1024*1024)throw Error('archive budget');
  const entries=JSON.parse(fs.readFileSync(name,'utf8')).log.entries;
  if(!Array.isArray(entries)||entries.length>3000)throw Error('archive shape');
  total+=entries.length;
  for(const e of entries) {
   const q=e.request,r=e.response;
   if(typeof q?.url!=='string'||q.url.length>2048||q.method!=='GET'||r?.status!==200)continue;
   const match=route.exec(q.url);if(!match)continue;
   const own=r._loonOriginal?.content;
   const c=own??r.content;
   if(typeof c?.text!=='string'||typeof c.mimeType!=='string'||c.text.length>1024*1024){excluded++;continue;}
   let body=c.text;
   if(c.encoding==='base64'){
    const bytes=Buffer.from(body,'base64');if(bytes.toString('base64')!==body){excluded++;continue;}
    try{body=new TextDecoder('utf8',{fatal:true}).decode(bytes);}catch{excluded++;continue;}
   }else if(c.encoding!==undefined){excluded++;continue;}
   if(!Array.isArray(JSON.parse(body))){excluded++;continue;}
   list.push({entry:{url:q.url,method:q.method,status:r.status,type:c.mimeType},body,original:!!own,lane:match[1]?'lit':'page'});
  }
 }
 return {total,excluded,list};
}
function rank(samples) {
 const x=samples.slice().sort((a,b)=>a-b),q=p=>x[Math.ceil(p*x.length)-1]??null;
 return {n:x.length,p50Ms:q(.5),p95Ms:q(.95),p99Ms:q(.99)};
}
function literalRows(s,scan){const t=scan(s);a.ok(t&&Array.isArray(t.entries));return t.entries.map(x=>s.slice(x.start,x.end));}
function verify(files,{transform,scanJSON},flags) {
 const {total,excluded,list}=snapshots(files);
 const summary={archiveCount:files.length,exchanges:total,excluded,original:0,captured:0,variants:{off:{n:0,removed:0},masterOnly:{n:0,removed:0},aiOnly:{n:0,removed:0},both:{n:0,removed:0}},retainedByteStableChecks:0,secondPassChecks:0};
 const orig=[],cold=process.resourceUsage().maxRSS;
 for(const x of list){summary[x.original?'original':'captured']++;if(!x.original)continue;
  const before=literalRows(x.body,scanJSON);
  const result={};
  for(const [label,opt] of Object.entries(flags)){
   const output=transform(x.entry,x.body,opt);
   a.equal(typeof output,'string');
   const v=summary.variants[label];v.n++;
   const after=literalRows(output,scanJSON);v.removed+=before.length-after.length;
   let j=0;
   for(const s of after){while(j<before.length&&before[j]!==s)j++;a.ok(j<before.length,'retained ordinal/lexeme damaged');j++;summary.retainedByteStableChecks++;}
   a.ok(transform(x.entry,output,opt)===output,'idempotence');summary.secondPassChecks++;
   result[label]=output;
  }
  a.ok(result.off===x.body,'disabled bytes');
  a.ok(result.masterOnly===x.body&&result.aiOnly===x.body,'independent lockout');
  orig.push(x);
 }
 a.ok(orig.length>0);
 const times=[];
 for(const x of orig)transform(x.entry,x.body,flags.both);
 const turns=250;
 for(let i=0;i<turns;i++)for(const x of orig){const t=performance.now();transform(x.entry,x.body,flags.both);times.push(performance.now()-t);}
 return {scope:'training-only original capture replay; no HTTP or iPhone; results reused, not fresh samples',...summary,timing:rank(times),baselineRssKiB:cold,processLifetimeMaxRssKiB:process.resourceUsage().maxRSS};
}
module.exports={verify,snapshots,rank};
if(require.main===module)try{ const c=require('./live-display.js');console.log(JSON.stringify(verify(process.argv.slice(2),c,{off:{live_enabled:false,live_ai:false},masterOnly:{live_enabled:true,live_ai:false},aiOnly:{live_enabled:false,live_ai:true},both:{live_enabled:true,live_ai:true}}),null,2)); }catch{process.exitCode=1;console.error('Offline capture replay failed; payload deliberately withheld.');}
