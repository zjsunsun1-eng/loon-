'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {replay,scoreIdentity,selectRoute}=require('./historical-replay.cjs');
const {scanJSON}=require('../../loon-practice/phase-13/data/data-policy.cjs');
// Invocation requires a private raw directory, explicit file/date list, and separately reviewed
// private score fingerprint set. Never publish any of these raw files or approval hashes.
const [dir,manifestPath,reviewPath]=process.argv.slice(2);
if(!dir||!manifestPath||!reviewPath)throw Error('private raw directory, manifest and review required');
const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
const approved=new Set(JSON.parse(fs.readFileSync(reviewPath,'utf8')));
const counts={recommend:0,score:0,wet:0,rewardMetadata:0,liveTabs:0,skippedIncomplete:0,modifiedRecommend:0,modifiedScore:0,removedRecommend:0,removedScore:0,normalPosts:0,preservedMatchInfo:0,disabledExact:0,repeatExact:0,nonTargetExact:0};
const perf={recommend:[],score:[],recommendOff:[],scoreOff:[]},records=[];
function bodyText(x){
 const c=x.response?.content;if(typeof c?.text!=='string')return null;
 let b=c.encoding==='base64'?Buffer.from(c.text,'base64'):Buffer.from(c.text);
 let s=b.toString('utf8'); if(!Buffer.from(s).equals(b)||!Number.isInteger(c.size)||c.size!==b.length)return null;
 return s;
}
function redactTargetLists(s,mode){
 const result=scanJSON(s).fields.get('result');let nodes=[];
 if(mode==='recommend')nodes=[result.fields.get('ad_flow')];
 else for(const c of result.fields.get('components').entries)if(JSON.parse(s.slice(c.fields.get('code').start,c.fields.get('code').end))==='match')nodes.push(c.fields.get('data').fields.get('eventInfo'));
 let text='',offset=0;for(const n of nodes){text+=s.slice(offset,n.start)+'[]';offset=n.end}return text+s.slice(offset);
}
function assertOutside(before,after,mode,reviewed){
 assert.equal(redactTargetLists(before,mode),redactTargetLists(after,mode),'all bytes outside target lists unchanged');
 const x=JSON.parse(before),y=JSON.parse(after);
 const root=scanJSON(before),root2=scanJSON(after);
 function lex(s,n){return s.slice(n.start,n.end)}
 const data=root.fields.get('result'),data2=root2.fields.get('result');
 if(mode==='recommend'){
   const target=x.result.ad_flow,remain=y.result.ad_flow;
   counts.normalPosts+=x.result.data.length;
   assert.equal(lex(before,data.fields.get('data')),lex(after,data2.fields.get('data')));
   assert.equal(lex(before,data.fields.get('ad_poster')),lex(after,data2.fields.get('ad_poster')));
   assert.equal(lex(before,data.fields.get('ad_inside_pop')),lex(after,data2.fields.get('ad_inside_pop')));
   x.result.ad_flow=remain;
   assert.deepEqual(x,y);return target.length-remain.length;
 }
 let n=0;
 for(let i=0;i<x.result.components.length;i++){
  let c=x.result.components[i],next=y.result.components[i];
  if(c.code==='match'&&Array.isArray(c.data.eventInfo)){
   const oldRows=c.data.eventInfo,newRows=next.data.eventInfo;
   const expect=oldRows.filter(r=>!reviewed.has(scoreIdentity(x.result.adPageId,r)));
   assert.deepEqual(newRows,expect);n+=oldRows.length-newRows.length;
   const r1=data.fields.get('components').entries[i].fields.get('data').fields.get('matchInfo');
   const r2=data2.fields.get('components').entries[i].fields.get('data').fields.get('matchInfo');
   assert.equal(lex(before,r1),lex(after,r2));counts.preservedMatchInfo+=c.data.matchInfo.length;
   c.data.eventInfo=newRows;
  }
 }
 assert.deepEqual(x,y);return n;
}
function timings(mode,input,on,reviewed){
 for(let i=0;i<60;i++){
  const t=process.hrtime.bigint();replay(input,on,reviewed);if(i>=10)perf[mode].push(Number(process.hrtime.bigint()-t)/1e6);
  const u=process.hrtime.bigint();replay(input,{},reviewed);if(i>=10)perf[mode+'Off'].push(Number(process.hrtime.bigint()-u)/1e6);
 }
}
for(const m of manifest){
 const raw=fs.readFileSync(path.join(dir,m.name)); const z=JSON.parse(raw);
 const stat={name:m.name,upload:m.upload,bytes:raw.length,entries:z.log.entries.length,hupu:0,recommend:0,score:0,wet:0,rewardMetadata:0,liveTabs:0,modifiedRecommend:0,modifiedScore:0,removedRecommend:0,removedScore:0};
 for(const x of z.log.entries){
  let u;try{u=new URL(x.request.url)}catch{continue}
  if(u.hostname==='hupu.com'||u.hostname.endsWith('.hupu.com'))stat.hupu++;
  const mode=selectRoute(x.request.url);
  if(u.hostname==='goblin.hupu.com'&&u.pathname.endsWith('/reward-free-ad/popup')){stat.rewardMetadata++;counts.rewardMetadata++;continue}
  if(u.hostname==='match-api.hupu.com'&&u.pathname.endsWith('/matchallapi/liveTabList')){stat.liveTabs++;counts.liveTabs++;continue}
  const wet=u.hostname==='bbs.mobileapi.hupu.com'&&u.pathname.endsWith('/topics/getTopicThreads')&&u.searchParams.getAll('topic_id').join(',')==='177';
  if(!mode&&!wet)continue;
  const body=bodyText(x);if(body===null){counts.skippedIncomplete++;continue}
  const input={scope:'private-historical-replay',url:x.request.url,method:x.request.method,status:x.response.status,mime:x.response.content.mimeType.split(';')[0],complete:true,coding:'identity',writers:1,body};
  if(wet){stat.wet++;counts.wet++;const a=replay(input,{recommend:true,score:true},approved);assert.equal(a.body,body);assert.equal(a.changed,false);counts.nonTargetExact++;continue}
  stat[mode]++;counts[mode]++;
  const off=replay(input,{},approved);assert.equal(off.body,body);assert.equal(off.changed,false);counts.disabledExact++;
  const on=replay(input,{recommend:true,score:true},approved);
  const n=assertOutside(body,on.body,mode,approved);assert.equal(n,on.removed);
  if(on.changed){const k=mode==='recommend'?'Recommend':'Score';stat['modified'+k]++;counts['modified'+k]++;stat['removed'+k]+=n;counts['removed'+k]+=n;}
  const repeated=replay({...input,body:on.body},{recommend:true,score:true},approved);assert.equal(repeated.body,on.body);assert.equal(repeated.changed,false);counts.repeatExact++;
  if(mode==='score'){const none=replay(input,{score:true},new Set());assert.equal(none.body,body);assert.equal(none.changed,false)}
  timings(mode,input,{recommend:true,score:true},approved);
 }
 records.push(stat);
}
function summary(a){if(!a.length)return null;a.sort((x,y)=>x-y);const q=p=>a[Math.ceil(p*a.length)-1];return {n:a.length,p50ms:q(.5),p95ms:q(.95),p99ms:q(.99)}}
console.log(JSON.stringify({scope:'private historical input; aggregate only, decoded response-body replay not live network, no reward bodies parsed, no true device, no raw data persisted',files:records,counts,timing:Object.fromEntries(Object.entries(perf).map(([k,a])=>[k,summary(a)])),processMaxRSSKiB:process.resourceUsage().maxRSS,node:process.version,platform:process.platform},null,2));

