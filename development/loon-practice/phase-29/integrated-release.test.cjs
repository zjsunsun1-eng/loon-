'use strict';
// Known public engineering integration; not independent hidden blind or production validation.
const test=require('node:test'),assert=require('node:assert/strict'),z=require('node:zlib');
const {createCoordinator,fixture}=require('./release-coordinator.cjs');
const {startCommunityLab}=require('./community-gateway.cjs');
const V1='/lab/events-v1',V2='/lab/events-v2';
const h=(x,k)=>x.headers.find(([n])=>n.toLowerCase()===k)?.[1];
const exact=(response,origin)=>{assert.equal(response.ok,true);assert.equal(response.status,origin.status);assert.deepEqual(response.body,origin.body);for(const k of ['etag','last-modified','cache-control','content-encoding','content-range','vary']) assert.equal(h(response,k),h(origin,k));assert.equal(h(response,'x-lab-outcome'),'exact-pass');};
function body(r,v){assert.equal(r.status,200);return v===2?z.gunzipSync(r.body).toString('utf8'):r.body.toString('utf8');}
function edit(r,v,removed,kept){assert.equal(r.ok,true);assert.equal(h(r,'x-lab-outcome'),'changed');assert.equal(h(r,'cache-control'),'no-store');assert.equal(h(r,'etag'),undefined);assert.equal(h(r,'last-modified'),undefined);assert.equal(Number(h(r,'content-length')),r.body.length);const b=body(r,v);for(const x of removed)assert(!b.includes(x),x);for(const x of kept)assert(b.includes(x),x);assert(b.includes('9007199254740993134'));return b;}
async function close(g){await g.close();const s=g.stats();for(const k of ['active','queued','reservedBytes','timers'])assert.equal(s.pool[k],0,k);assert.equal(s.sockets.origin,0);assert.equal(s.sockets.gateway,0);}
test('atomic bundle updates, cache rejection, per-module migration, separate route and rollback in actual loopback',async()=>{
 const c=createCoordinator();const g=await startCommunityLab({state:c,budget:{maxActive:4,maxQueued:6,maxBytes:655360,timeoutMs:500}});
 try{
  const a=await g.originRequest(V1),b=await g.originRequest(V2);
  exact(await g.request(V1),a); // no bundle
  assert(c.install(0,fixture(1)).ok);
  exact(await g.request(V1),a); // defaults off
  assert(c.configure(c.read().generation,{version:1,flags:{events:true}}).ok);
  const before=c.read();edit(await g.request(V1),1,['ad-event'],['ad-archive','story','archive','1.2000']);
  exact(await g.request(V2),b); // inactive version
  const bad=fixture(2);bad.assets.delete('policy');
  assert(!c.install(before.generation,bad).ok);assert.strictEqual(c.read(),before);
  const forged=fixture(2),old=fixture(1);forged.assets.set('schema',old.assets.get('schema'));assert(!c.install(before.generation,forged).ok);assert.strictEqual(c.read(),before);
  assert(c.install(before.generation,fixture(2)).ok);
  assert.deepEqual(c.read().flags,{events:true,archives:false});
  exact(await g.request(V1),a);
  edit(await g.request(V2),2,['ad-event'],['ad-archive','story','archive','1.5000']);
  assert(!c.configure(before.generation,{version:2,flags:{archives:true}}).ok);
  assert(c.configure(c.read().generation,{version:2,flags:{archives:true}}).ok);
  edit(await g.request(V2),2,['ad-event','ad-archive'],['story','archive','1.5000']);
  const condition={conditional:true},range={range:true};
  exact(await g.request(V2,condition),await g.originRequest(V2,condition));
  exact(await g.request(V2,range),await g.originRequest(V2,range));
  assert(c.rollback(c.read().generation,1).ok);assert.deepEqual(c.read().flags,{events:true,archives:false});
  edit(await g.request(V1),1,['ad-event'],['ad-archive','story','archive']);
  exact(await g.request(V2),b);
  const t=g.telemetry();assert.equal(t.unknown.peer,0);
 }finally{await close(g);}
});
test('capture-time generation drift suppresses late change, next valid request unaffected',async()=>{
 const c=createCoordinator();assert(c.install(0,fixture(1)).ok);assert(c.configure(c.read().generation,{version:1,flags:{events:true}}).ok);
 let drift=true;const g=await startCommunityLab({state:c,onCaptured:()=>{if(drift){drift=false;assert(c.configure(c.read().generation,{version:1,flags:{archives:true}}).ok);}}});
 try{const a=await g.originRequest(V1);const response=await g.request(V1);exact(response,a);assert.equal(g.inspect(response.id).source,'complete');assert.equal(g.inspect(response.id).decision,'exact-pass');assert.equal(g.inspect(response.id).peer,'complete');edit(await g.request(V1),1,['ad-event','ad-archive'],['story','archive']);}finally{await close(g);}
});
test('two-writer conflict, unknown protocol and broken transport never claim a transformed response',async()=>{
 const c=createCoordinator();assert(c.install(0,fixture(1)).ok);assert(c.configure(c.read().generation,{version:1,flags:{events:true,archives:true}}).ok);
 const g=await startCommunityLab({state:c,writer:'conflict',budget:{timeoutMs:180}});
 try{exact(await g.request(V1),await g.originRequest(V1));exact(await g.request('/lab/events-v9'),await g.originRequest('/lab/events-v9'));const r=await g.request(V1,{scenario:'truncate'});assert(r.ok);assert.equal(r.status,502);assert.equal(r.body.length,0);assert.equal(h(r,'x-lab-outcome'),'unavailable');assert.notEqual(g.inspect(r.id).source,'complete');assert.equal(g.inspect(r.id).decision,'unavailable');}finally{await close(g);}
});
