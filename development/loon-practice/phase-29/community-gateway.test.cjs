'use strict';
const T=require('node:test'),A=require('node:assert/strict'),z=require('node:zlib');
const {startCommunityLab,project}=require('./community-gateway.cjs');
const {createCoordinator,fixture}=require('./release-coordinator.cjs');
const E=require('./community-content.js');
const v1='/lab/events-v1',v2='/lab/events-v2',v9='/lab/events-v9';
const hv=(r,k)=>r.headers.find(([n])=>n.toLowerCase()===k)?.[1];
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function make(version,events=true,archives=true){
 const s=createCoordinator();A.equal(s.install(0,fixture(version)).ok,true);
 A.equal(s.configure(s.read().generation,{version,flags:{events,archives}}).ok,true);return s;
}
async function setup(t,version,options={}){
 const state=make(version);
 const lab=await startCommunityLab({state,...options});t.after(()=>lab.close());
 return {state,lab};
}
function exact(a,b){
 A.equal(b.ok,true);A.equal(a.status,b.status);A.deepEqual(a.body,b.body);
 for(const k of ['content-length','content-encoding','content-type','cache-control','etag','last-modified','location','content-range','vary'])
  A.equal(hv(a,k),hv(b,k),k);
 A.equal(hv(b,'x-lab-outcome'),'exact-pass');
}
T('real v1 edit preserves exact normal tokens and headers; inactive v2 exactly bypasses',async t=>{
 const {lab}=await setup(t,1);
 const x=await lab.request(v1);A.equal(hv(x,'x-lab-outcome'),'changed');A.equal(hv(x,'etag'),undefined);
 A.equal(hv(x,'last-modified'),undefined);A.equal(hv(x,'cache-control'),'no-store');
 A.equal(hv(x,'vary'),'Accept-Encoding');A.equal(Number(hv(x,'content-length')),x.body.length);
 const body=x.body.toString();A.match(body,/9007199254740993134/);A.match(body,/"stable":1\.2000/);
 A.doesNotMatch(body,/ad-event|ad-archive/);A.match(body,/\/lab\/read/);A.match(body,/\/lab\/picture/);A.match(body,/\/lab\/comments/);
 exact(await lab.originRequest(v2),await lab.request(v2));
});
T('real release changes active codec; v2 preserves survivor raw lines exactly and configured switch isolation',async t=>{
 const {state,lab}=await setup(t,1);
 A.equal(state.install(state.read().generation,fixture(2)).ok,true);
 A.equal(state.configure(state.read().generation,{version:2,flags:{events:true,archives:false}}).ok,true);
 const before=await lab.originRequest(v2),after=await lab.request(v2);
 A.equal(hv(after,'x-lab-outcome'),'changed');A.equal(hv(after,'content-encoding'),'gzip');
 A.equal(Number(hv(after,'content-length')),after.body.length);
 const orig=z.gunzipSync(before.body).toString(), got=z.gunzipSync(after.body).toString();
 const firstLineEnd=orig.indexOf('\n')+1;A.equal(got,orig.slice(firstLineEnd));
 A.equal(state.rollback(state.read().generation,1).ok,true);
 exact(await lab.originRequest(v2),await lab.request(v2));A.equal(hv(await lab.request(v1),'x-lab-outcome'),'changed');
});
T('unknown MIME/encoding; HTTP no-body and conditional/range/redirect; preserve complete carrier bytes',async t=>{
 const {lab}=await setup(t,2);
 for(const [p,o] of [[v9,{}],[v2,{scenario:'private'}],[v2,{scenario:'wrong-mime'}],[v2,{scenario:'bad-coding'}],
  [v2,{scenario:'duplicate'}],[v2,{method:'HEAD'}],[v2,{conditional:true}],[v2,{range:true}],[v2,{scenario:'redirect'}]]){
   exact(await lab.originRequest(p,o),await lab.request(p,o));
 }
});
T('version drift or unexpected changed output falls back to complete exact source',async t=>{
 const state=make(1);
 const lab=await startCommunityLab({state,onCaptured(){state.configure(state.read().generation,{version:1,flags:{events:false}});}});
 t.after(()=>lab.close());
 exact(await lab.originRequest(v1),await lab.request(v1));
 const bad=await startCommunityLab({state:make(1),edit(){return {ok:true,changed:true,removed:2,body:'{"events":[],"archives":[]}'};}});
 t.after(()=>bad.close());
 exact(await bad.originRequest(v1),await bad.request(v1));
});
T('direct envelope routine independently refuses aliases, unsafe metadata and forged incompleteness',async t=>{
 const {state,lab}=await setup(t,1), origin=await lab.originRequest(v1);
 for(const x of [
  [v1,[['Connection','close'],['connection','close']],origin],
  [v1,[['Connection','x-lab-unsafe']],origin],
  [v1,[],{...origin,headers:[...origin.headers,['CDN-Cache-Control','public']]}],
  [v1,[],{...origin,headers:[...origin.headers.filter(([n])=>n.toLowerCase()!=='vary'),['Vary','*']]}],
  ['/elsewhere-v1',[],origin]
 ]){
  const p=project(x[0],'GET',x[1],x[2],state.read(),E.edit,state);
  A.equal(p.status,'exact-pass');A.equal(p.body,origin.body);A.equal(p.headers,x[2].headers);
 }
 A.equal(project(v1,'GET',[],origin,state.read(),E.edit,{isCurrent(){throw Error('lab');}}).body,origin.body);
 A.deepEqual(project(v1,'GET',[],{...origin,ok:false},state.read(),E.edit,state),{status:'unavailable'});
});
T('transport faults, no-ingress caller and client abort never promoted to observed exact return',async()=>{
 const lab=await startCommunityLab({state:make(1),budget:{timeoutMs:90}});
 try{
  const bad=await lab.request(v1,{scenario:'truncate'}), stalled=await lab.request(v1,{scenario:'stall'});
  for(const x of [bad,stalled]){A.equal(x.status,502);A.equal(x.body.length,0);A.equal(hv(x,'x-lab-outcome'),'unavailable');}
  const absent=await lab.request('/caller-only');A.equal(absent.ok,false);
  A.deepEqual(lab.inspect(absent.id),{id:absent.id,peer:'protocol-error',ingress:'unknown',source:'unknown',decision:'unknown',delivery:'unknown'});
  const disconnect=await lab.request(v1,{scenario:'stall',abortAfterMs:30});
  A.equal(disconnect.ok,false);A.equal(lab.inspect(disconnect.id).peer,'disconnect');
  const good=await lab.request(v1);A.equal(hv(good,'x-lab-outcome'),'changed');
  await delay(5);
  A.equal(lab.inspect(bad.id).source,'incomplete');A.equal(lab.inspect(stalled.id).decision,'unavailable');
  A.equal(lab.inspect(good.id).source,'complete');
 }finally{await lab.close();}
 const s=lab.stats();A.equal(s.pool.active,0);A.equal(s.pool.queued,0);A.equal(s.pool.reservedBytes,0);
 A.equal(s.pool.timers,0);A.deepEqual(s.sockets,{origin:0,gateway:0});
});
T('unchanged-neighbor whitespace cannot be normalized by a forged candidate',()=>{
 const state=make(1);
 const target={id:'target',kind:'partner-offer',placement:'partner-rail',
  campaign:{disclosure:'paid-placement',source:'community-board'},safety:{official:false,emergency:false},navigation:null,images:[],comments:null};
 const raw='{"events":['+JSON.stringify(target)+', {"id":"ordinary-a"} ,   {"id":"ordinary-b"}],"archives":[]}';
 const body=Buffer.from(raw),headers=[['Content-Type','application/json'],['Content-Length',String(body.length)]];
 const old={ok:true,status:200,headers,trailers:[],body};
 const good=E.edit(raw,{version:1,events:true,archives:true});
 A.equal(good.changed,true);A.match(good.body,/ ,   /);
 const malicious=(text,options)=>{
  const candidate=E.edit(text,options);
  return {...candidate,body:candidate.body.replace(' ,   ', ',')};
 };
 const next=project(v1,'GET',[],old,state.read(),malicious,state);
 A.equal(next.status,'exact-pass');A.equal(next.body,body);
});
