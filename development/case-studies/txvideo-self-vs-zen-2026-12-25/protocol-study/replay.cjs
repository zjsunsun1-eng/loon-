'use strict';
const fs=require('node:fs'),vm=require('node:vm'),w=require('./wire.cjs'),assert=require('node:assert/strict');
const [har,dir]=process.argv.slice(2),entries=JSON.parse(fs.readFileSync(har)).log.entries;
const variants=['old-v1','old-v2','old-v3','r2'],scripts=Object.fromEntries(variants.map(k=>[k,new vm.Script(fs.readFileSync(dir+'/'+k+'.js','utf8'))]));
const body=x=>{let c=x.content||x.postData||{};return Buffer.from(c.text||'',c.encoding==='base64'?'base64':'utf8')};
function run(k,x,resp){let out,n=0;const u=new URL(x.request.url),raw=body(resp?x.response:x.request);
 let ctx={Uint8Array,ArrayBuffer,DataView,console:{log(){}},$request:{url:x.request.url,body:new Uint8Array(body(x.request))},$argument:{feed:true,waterfall:true,carousel:true,detail:true,trailer:true},$done:r=>{out=r;n++}};
 if(resp)ctx.$response={status:x.response.status,body:u.hostname==='rdelivery.qq.com'?raw.toString():new Uint8Array(raw)};
 scripts[k].runInNewContext(ctx,{timeout:3000});assert.equal(n,1);return out?.body===undefined?raw:Buffer.from(out.body);}
const stats={requests:entries.length,trpc:{inputValid:0,inputUnsupported:0,outputs:{},structuredAd:[],r2Requests:{valid:0,modified:0,modifiedValid:0,bodyPreserved:0,invalid:0}},jce:{inputValid:0,inputUnsupported:0,unsupportedIndexes:[],modified:[],unchanged:0,invalidModified:[]},business:{},errors:[]};
const adTypes=xs=>xs.filter(x=>x.type.split('.').at(-1)==='AdResponseInfo');
// Exact survivor proof for ordered deletion-only changes; recurse only on changed LEN fields.
// Conservative: no claim of semantic safety if alignment is ambiguous or additions occur.
function deletionProof(before,after,depth=0){
 if(depth>32)return null; let a,b;try{a=w.proto(before);b=w.proto(after)}catch{return null}
 let j=0,retained=0,deleted=[];
 for(let x of a){let y=b[j];if(y&&x.raw.equals(y.raw)){retained++;j++;continue}
  if(y&&x.f===y.f&&x.w===2&&y.w===2){let r=deletionProof(x.data,y.data,depth+1);if(r&&r.deleted.length){j++;retained+=r.retained;deleted.push(...r.deleted.map(q=>[x.f,...q]));continue}}
  deleted.push([x.f]);
 }
 return j===b.length?{retained,deleted}:null;
}
function subs(a,b){let j=0;for(let x of a){if(j<b.length&&x.raw.equals(b[j].raw))j++;}return j===b.length}
for(let [i,x] of entries.entries()){
 let u=new URL(x.request.url),h=u.hostname,p=u.pathname,raw=body(x.response);
 if(h==='i.video.qq.com'&&p==='/'){
  let orig;try{orig=w.trpc(raw);stats.trpc.inputValid++}catch{stats.trpc.inputUnsupported++;}
  let ads=orig?adTypes(w.discover(orig.body)):[],adExample=ads.length?{i,input:ads,outputs:{}}:null;
  for(let k of variants){let s=stats.trpc.outputs[k]??={valid:0,unchanged:0,changed:0,modifiedValid:0,modifiedInvalid:0,headerPreserved:0};try{let b=run(k,x,true),changed=!b.equals(raw);s[changed?'changed':'unchanged']++;let f;try{f=w.trpc(b);s.valid++;if(changed){s.modifiedValid++;if(orig&&orig.header.equals(f.header))s.headerPreserved++;}}catch{if(changed)s.modifiedInvalid++;}if(adExample&&k==='r2'&&f){adExample.deletionProof=deletionProof(orig.body,f.body);}if(adExample)adExample.outputs[k]=f?adTypes(w.discover(f.body)):'unparsed';}catch(e){stats.errors.push({i,k,error:e.name});}}
  if(adExample)stats.trpc.structuredAd.push(adExample);
  let rq=body(x.request),rs=stats.trpc.r2Requests;try{let orig=w.trpc(rq);rs.valid++;let transformed=run('r2',x,false);if(!transformed.equals(rq)){rs.modified++;let v=w.trpc(transformed);rs.modifiedValid++;if(orig.body.equals(v.body))rs.bodyPreserved++;}}catch{rs.invalid++;}
 }else if(h==='iacc.qq.com'&&p==='/'){
  let a;try{a=w.txJce(raw);stats.jce.inputValid++}catch{stats.jce.inputUnsupported++;stats.jce.unsupportedIndexes.push(i);}
  try{let out=run('r2',x,true);if(out.equals(raw)){stats.jce.unchanged++;continue;}let b=w.txJce(out);if(!a)throw Error('input unknown');let changedTags=[],preserved=0;for(let f of a.fields){let matches=b.fields.filter(g=>g.tag===f.tag&&g.t===f.t);if(matches.some(g=>g.raw.equals(f.raw))){preserved++;continue;}changedTags.push({tag:f.tag,type:f.t,oldCount:f.count??null,newCount:matches.length===1?matches[0].count??null:null,retainedChildren:matches.length===1&&f.children&&matches[0].children?subs(f.children,matches[0].children):null});}
  let otherTop=a.top.filter(t=>t!==a.body),otherAfter=b.top.filter(t=>t!==b.body);
  stats.jce.modified.push({i,cmd:a.cmd,changedTags,preservedFields:preserved,otherTopPreserved:otherTop.length===otherAfter.length&&otherTop.every((t,j)=>t.raw.equals(otherAfter[j].raw))});
  }catch(e){stats.jce.invalidModified.push({i,error:e.name});}
 }else{
  // Explicitly count observations outside the replay rules, not proof of playback/UI.
  let kind=/getvinfo/i.test(p)?'playback/quality':/danmu|bullet/i.test(h+p)?'danmaku':/subtitle|caption/i.test(h+p)?'subtitle':/\.m4s$|\.mp4$|\.m3u8$/i.test(p)?'media':'other';
  if(kind!=='other'){let k=stats.business[kind]??={observed:0,responseBodyPresent:0,status200or206:0};k.observed++;k.responseBodyPresent+=raw.length>0;k.status200or206+=[200,206].includes(x.response.status);}
 }
}
console.log(JSON.stringify(stats,null,2));
