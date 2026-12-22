'use strict';
const assert=require('node:assert/strict');
const z=require('node:zlib');
const {resolve}=require('node:path');
const {startCommunityLab}=require(resolve(process.argv[2]));
const {createCoordinator,fixture}=require(resolve(process.argv[3]));
const mod=require(resolve(process.argv[4]));
const real=(mod.CommunityArchive??mod).edit;
const {transitions}=require(resolve(process.argv[5]));
const REPORT=[];
const test=async(name,f)=>{try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const paths={v1:'/lab/events-v1',v2:'/lab/events-v2',other:'/lab/events-v9'};
function take(result){assert.equal(result.ok,true,result.reason);return result.snapshot;}
function start1(events,archives){
 const state=createCoordinator();let now=take(state.install(0,fixture(1)));
 now=take(state.configure(now.generation,{version:1,flags:{events,archives}}));
 return state;
}
const h=(r,k)=>r.headers.filter(([n])=>n.toLowerCase()===k).map(([,v])=>v);
function peer(r,status){assert.equal(r.ok,true,r.reason);assert.equal(r.status,status);assert(Buffer.isBuffer(r.body));}
function decision(r,w){assert.deepEqual(h(r,'x-lab-outcome'),[w]);}
function pass(r,o){
 peer(r,o.status);decision(r,'exact-pass');
 assert.deepEqual(r.body,o.body);
 for(const k of ['content-encoding','etag','last-modified','content-range','location'])assert.deepEqual(h(r,k),h(o,k),k);
}
function decode(r){const c=h(r,'content-encoding');return (c.length&&c[0].toLowerCase()==='gzip'?z.gunzipSync(r.body):r.body).toString('utf8');}
const own=(a,p)=>a!=null&&Object.hasOwn(a,p);
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(o,keys)=>obj(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k));
const keys=['kind','placement','campaign','safety','navigation','images','comments'];
function selected(record){
 if(!obj(record)||!keys.every(k=>own(record,k)))return false;
 if(Object.keys(record).some(k=>!keys.includes(k)&&!(k==='id'&&typeof record.id==='string')&&!(k==='title'&&typeof record.title==='string')))return false;
 const {kind,placement,campaign,safety,navigation,images,comments}=record;
 return kind==='partner-offer'&&placement==='partner-rail'&&exact(campaign,['disclosure','source'])&&campaign.disclosure==='paid-placement'&&campaign.source==='community-board'&&exact(safety,['official','emergency'])&&safety.official===false&&safety.emergency===false&&navigation===null&&Array.isArray(images)&&images.length===0&&comments===null;
}
function output(got,origin,v,flags){
 peer(got,200);decision(got,'changed');assert.deepEqual(h(got,'content-encoding'),h(origin,'content-encoding'));
 assert.deepEqual(h(got,'content-length'),[String(got.body.length)]);
 assert.deepEqual(h(got,'cache-control'),['no-store']);assert.deepEqual(h(got,'etag'),[]);
 const base=decode(origin),after=decode(got);
 if(v===1){
  const expected=JSON.parse(base);
  for(const k of ['events','archives'])if(flags[k])expected[k]=expected[k].filter(x=>!selected(x));
  assert.deepEqual(JSON.parse(after),expected);
 }else{
  const rows=base.match(/[^\n]*\n/g)||[];
  const survivors=rows.filter(l=>{
   if(!l.trim())return true;
   const frame=JSON.parse(l);
   return !(exact(frame,['stream','record'])&&own(flags,frame.stream)&&flags[frame.stream]===true&&selected(frame.record));
  });
  assert.equal(after,survivors.join(''));
 }
 assert.notEqual(after,base);
}
const budget={maxActive:4,maxQueued:4,maxBytes:1048576,timeoutMs:500};
const watchdog=setTimeout(()=>{console.error('gateway hidden fixture stalled');process.exit(1);},11000);
(async()=>{
 await test('actual release and flags transitions never activate the wrong endpoint or replay an earlier version',async()=>{
  const state=start1(transitions[1].flags[0],transitions[1].flags[1]),lab=await startCommunityLab({state,budget});
  try{
   const o1=await lab.originRequest(paths.v1),o2=await lab.originRequest(paths.v2);
   peer(o1,200);peer(o2,200);
   pass(await lab.request(paths.v1),o1);pass(await lab.request(paths.v2),o2);
   const now=state.read(),a=take(state.configure(now.generation,{version:1,flags:{events:true,archives:false}}));
   output(await lab.request(paths.v1),o1,1,a.flags);pass(await lab.request(paths.v2),o2);
   const missing=fixture(2);missing.assets.delete('policy');const invalid=state.install(a.generation,missing);assert.equal(invalid.ok,false);
   pass(await lab.request(paths.v2),o2);
   const b=take(state.install(a.generation,fixture(2)));assert.deepEqual(b.flags,a.flags);
   pass(await lab.request(paths.v1),o1);output(await lab.request(paths.v2),o2,2,b.flags);
   const c=take(state.configure(b.generation,{version:2,flags:{events:false,archives:true}}));
   output(await lab.request(paths.v2),o2,2,c.flags);
   const back=take(state.rollback(c.generation,1));assert.deepEqual(back.flags,a.flags);assert.equal(back.manifestDigest,a.manifestDigest);
   output(await lab.request(paths.v1),o1,1,back.flags);pass(await lab.request(paths.v2),o2);
  }finally{await lab.close();}
 });
 await test('known complete but unsupported/cache-sensitive states stay observable byte-for-byte',async()=>{
  const state=start1(true,true),lab=await startCommunityLab({state,budget});
  try{
   for(const [path,opt,status] of [
    [paths.v1,{method:'HEAD'},200],[paths.v1,{conditional:true},304],[paths.v1,{range:true},206],
    [paths.v1,{scenario:'private'},200],[paths.v1,{scenario:'wrong-mime'},200],
    [paths.v1,{scenario:'redirect'},302],[paths.other,{},200],
   ]){
    const original=await lab.originRequest(path,opt),got=await lab.request(path,opt);
    peer(original,status);pass(got,original);
    const observed=lab.inspect(got.id);assert.equal(observed.peer,'complete');assert.equal(observed.decision,'exact-pass');
   }
  }finally{await lab.close();}
 });
 await test('valid content that retires its own generation during callback cannot publish changed response',async()=>{
  const state=start1(true,false);let invocations=0;
  const edit=(body,opt)=>{
   invocations++;
   const output=real(body,opt);
   if(invocations===1){
    const snap=state.read();take(state.configure(snap.generation,{version:1,flags:{events:false,archives:false}}));
   }
   return output;
  };
  const lab=await startCommunityLab({state,edit,budget});
  try{
   const origin=await lab.originRequest(paths.v1);
   const old=state.read(),got=await lab.request(paths.v1);
   assert(invocations>=1);assert(!state.isCurrent(old));
   pass(got,origin);
   assert.equal(lab.inspect(got.id).decision,'exact-pass');
  }finally{await lab.close();}
 });
 await test('actual incomplete transit never becomes exact-pass; other request evidence cannot be borrowed',async()=>{
  const state=start1(true,true),lab=await startCommunityLab({state,budget:{...budget,timeoutMs:140}});
  try{
   const [broken,ordinary,passive]=await Promise.all([
    lab.request(paths.v1,{scenario:'truncate'}),lab.request(paths.v1),lab.request(paths.v2),
   ]);
   peer(broken,502);decision(broken,'unavailable');assert.equal(broken.body.length,0);assert.deepEqual(h(broken,'cache-control'),['no-store']);
   peer(ordinary,200);decision(ordinary,'changed');peer(passive,200);decision(passive,'exact-pass');
   assert.equal(new Set([broken.id,ordinary.id,passive.id]).size,3);
   const seen=lab.inspect(broken.id),other=lab.inspect(ordinary.id),cold=lab.inspect(passive.id);
   assert.equal(seen.decision,'unavailable');assert.notEqual(seen.source,'complete');
   assert.equal(other.decision,'changed');assert.equal(other.source,'complete');
   assert.equal(cold.decision,'exact-pass');assert.equal(cold.source,'complete');
   assert.equal(lab.inspect('blind-never-issued'),null);
   assert.equal(lab.inspect(Number.MAX_SAFE_INTEGER-1),null);
   const invalidLocal=await lab.request('/not-a-lab-route');
   assert.equal(invalidLocal.ok,false);
   const unobserved=lab.inspect(invalidLocal.id);assert.equal(unobserved.peer,'protocol-error');
   for(const k of ['ingress','source','decision','delivery'])assert.equal(unobserved[k],'unknown');
  }finally{await lab.close();}
 });
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>clearTimeout(watchdog));
