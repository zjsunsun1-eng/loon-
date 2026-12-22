'use strict';
const test=require('node:test'),A=require('node:assert/strict'),http=require('node:http'),z=require('node:zlib');
const {transform,fixtureConfig,CAPS}=require('./archive-catalogue.cjs');
const {startArchiveGateway}=require('./archive-wire.cjs');
const B=(...x)=>Buffer.from(x),cat=(...x)=>Buffer.concat(x);
const tlv=(t,x)=>{let p=Buffer.alloc(3);p[0]=t;p.writeUInt16BE(x.length,1);return cat(p,x)};
const fr=(t,x=Buffer.alloc(0))=>{let p=Buffer.alloc(5);p[0]=t;p.writeUInt32BE(x.length,1);return cat(p,x)};
const t=(a=0x31,b=0xa7,c=0,d=0)=>[tlv(1,B(a)),tlv(2,B(b)),tlv(3,B(c)),tlv(4,B(d))];
const paid=fr(65,cat(...t())),other=fr(19,B(9,0,255,23)),unknown=fr(65,cat(...t(),tlv(9,B(0)))),protectedOne=fr(65,cat(...t(0x31,0xa7,1,0))),link=fr(65,cat(...t(0x31,0xa7,0,1)));
const terminal=fr(255),all=(v,frs)=>cat(Buffer.from('ARC'+v),...frs,terminal);
const live=all(1,[paid,other,protectedOne,unknown,link,paid]),want=all(1,[other,protectedOne,unknown,link]);
const blend=x=>z.brotliCompressSync(z.gzipSync(x)),unblend=x=>z.gunzipSync(z.brotliDecompressSync(x));
const i=(body=live,version=1,props={})=>({url:'https://audioarchive.example/lab/catalogue-v'+version,method:'GET',status:200,mimeType:'application/octet-stream',encoding:version===1?'identity':'gzip, br',body,complete:true,...props});
function one(original,wexpected,cfg=fixtureConfig(1)){const r=transform(original,cfg);A.equal(r.changed,true);A.deepEqual(r.body,wexpected);A.ok(r.removed>0);return r}
function hold(original,cfg=fixtureConfig(1)){const r=transform(original,cfg);A.equal(r.changed,false);A.strictEqual(r.body,original.body);A.strictEqual(r.headers,original.headers);A.equal(r.removed,0)}
test('identity preserves exact protected, link, opaque frame and ordering',()=>{const source=i(live,1,{headers:{vary:'Accept-Encoding',etag:'"old"',age:'3'}}),r=one(source,want);A.equal(r.removed,2);A.deepEqual(r.headers,{'vary':'Accept-Encoding','cache-control':'no-store','content-length':String(want.length),'content-type':'application/octet-stream'});hold({...source,headers:r.headers,body:r.body})});
test('matching markers arbitrary order not based on id/position',()=>{const m=t();one(i(all(1,[fr(65,cat(m[3],m[1],m[2],m[0])),other])),all(1,[other]))});
test('non-targets include missing/changed/>1-byte/unknown tags',()=>{hold(i(all(1,[fr(65,cat(...t().slice(0,3))),fr(65,cat(...t(0x32))),fr(65,cat(...t().slice(0,3),tlv(4,B(0,0)))),unknown,protectedOne,link])))});
test('bad inner duplicate/truncation/malformed length and bad terminal preserve all bytes',()=>{for(const bad of [cat(Buffer.from('ARC1'),paid,fr(65,cat(...t(),tlv(4,B(0)))),terminal),cat(Buffer.from('ARC1'),paid,fr(65,B(1,0,8,1)),terminal),live.subarray(0,-1),cat(live,B(0)),cat(live.subarray(0,-5),fr(255,B(0)))])hold(i(bad))});
test('not removing only content and bounded frame/count decisions',()=>{hold(i(all(1,[paid])));hold(i(all(1,[paid,fr(19,Buffer.alloc(CAPS.frameBytes+1))])));hold(i(all(1,[paid,...Array.from({length:CAPS.frames},()=>fr(19))])))});
test('strict version/scope/completeness and manifest includes generation checks',()=>{const a=i();for(const cfg of [{...fixtureConfig(1),enabled:false},{...fixtureConfig(1),expectedGeneration:2},{...fixtureConfig(1),manifestDigest:fixtureConfig(2).manifestDigest},fixtureConfig(2)])hold(a,cfg);for(const q of [{complete:false},{status:206},{url:a.url+'?near=1'},{url:a.url.replace('https','http')},{method:'HEAD'},{mimeType:'application/octet-stream;charset=ascii'},{encoding:'br'}])hold({...a,...q})});
test('header raw evidence overrides/coheres exactly; ambiguous and protected retained',()=>{for(const h of [[['ETag','"a"'],['etag','"b"']],{'content-encoding':'gzip'}, {'content-length':String(live.length-1)}, {'transfer-encoding':'chunked','content-length':String(live.length)},{'cache-control':'public, no-transform'},{'content-digest':'content-marker'},{'surrogate-control':'max-age=913'},{'trailer':'etag'},{'content-location':'/lab/alias'}])hold(i(live,1,{headers:h}));hold(i(live,1,{requestHeaders:{range:'bytes=0-4'}}));hold(i(live,1,{requestHeaders:{'if-none-match':'"other"'}}))});
test('v2 strict reversed decode + reencode and exact expected bytes after decode',()=>{const input=all(2,[other,paid,unknown,link]),after=all(2,[other,unknown,link]),body=blend(input);let a=i(body,2,{headers:{'content-encoding':'gzip, br','content-length':String(body.length)}});const r=transform(a,fixtureConfig(2));A.equal(r.changed,true);A.deepEqual(unblend(r.body),after);A.equal(r.headers['content-encoding'],'gzip, br');A.equal(Number(r.headers['content-length']),r.body.length);hold({...a,body:r.body,headers:r.headers},fixtureConfig(2));});
test('wrong coding stack, malformed Brotli, expansion bound, version magic and unknown route no-edit',()=>{const valid=all(2,[paid,other]);for(const code of [z.gzipSync(z.brotliCompressSync(valid)),blend(valid).subarray(0,-4),blend(Buffer.alloc(CAPS.decoded+1)),blend(live)])hold(i(code,2),fixtureConfig(2));hold(i(blend(valid),2,{encoding:'br,gzip'}),fixtureConfig(2));hold(i(undefined,1,{url:'https://audioarchive.example/lab/catalogue-v3'}))});
test('proxy and caller buffer accessors cannot influence edition',()=>{let traps=0;const body=Buffer.from(live);Object.defineProperty(body,'buffer',{get(){traps++;throw Error('unexpected')}});one(i(body),want);const a=i(live,1,{headers:new Proxy({}, {ownKeys(){traps++;throw Error('unexpected')}})});hold(a);A.equal(traps,0)});
function fetch(port,path,headers={},method='GET'){return new Promise((ok,no)=>{const q=http.request({hostname:'127.0.0.1',port,path,headers,method,agent:false},r=>{const parts=[];r.on('data',x=>parts.push(x));r.on('end',()=>ok({status:r.statusCode,body:Buffer.concat(parts),headers:r.headers}));r.on('error',no);});q.on('error',no);q.end()})}
function openOrigin(fn){return new Promise((ok,no)=>{const s=http.createServer(fn);s.once('error',no);s.listen(0,'127.0.0.1',()=>ok(s))})}
function close(s){return new Promise(ok=>s.close(ok))}
test('real localhost origin→gateway→client observes exact outcome, conditions, truncation, resources',async()=>{
 const p2=blend(all(2,[paid,protectedOne,other])), p2want=all(2,[protectedOne,other]);
 const origin=await openOrigin((req,res)=>{
  if(req.url==='/lab/truncated'){res.writeHead(200,{'content-type':'application/octet-stream','content-length':'93'});res.write(Buffer.alloc(3));return setImmediate(()=>res.destroy())}
  if(req.headers['if-none-match']){res.writeHead(304,{etag:'"before"'});return res.end()}
  if(req.headers.range){res.writeHead(206,{'content-range':'bytes 0-3/'+live.length,'content-type':'application/octet-stream','content-length':'4'});return res.end(live.subarray(0,4))}
  const payload=req.url.endsWith('-v2')?p2:live;
  res.writeHead(200,{'content-type':'application/octet-stream','content-length':String(payload.length),'etag':'"before"','vary':'Accept-Encoding',...(payload===p2?{'content-encoding':'gzip, br'}:{})});res.end(payload)
 });
 let host;
 try{
  host=await startArchiveGateway({originPort:origin.address().port,configFor:path=>fixtureConfig(path.endsWith('-v2')?2:1),maxActive:4});
  const get=(p,h,m)=>fetch(host.port,p,h,m);
  let r=await get('/lab/catalogue-v1');A.equal(r.status,200);A.deepEqual(r.body,want);A.equal(r.headers['cache-control'],'no-store');A.equal(r.headers.etag,undefined);A.equal(Number(r.headers['content-length']),want.length);A.equal(r.headers.vary,'Accept-Encoding');
  r=await get('/lab/catalogue-v2');A.deepEqual(unblend(r.body),p2want);A.equal(r.headers['content-encoding'],'gzip, br');
  r=await get('/lab/catalogue-v3');A.deepEqual(r.body,live);A.equal(r.headers.etag,'"before"');
  r=await get('/lab/catalogue-v1',{},'HEAD');A.equal(r.status,200);A.equal(r.body.length,0);A.equal(Number(r.headers['content-length']),live.length);
  r=await get('/lab/catalogue-v1',{'if-none-match':'"before"'});A.equal(r.status,304);A.equal(r.body.length,0);
  r=await get('/lab/catalogue-v1',{range:'bytes=0-3'});A.equal(r.status,206);A.deepEqual(r.body,live.subarray(0,4));
  r=await get('/lab/truncated');A.equal(r.status,502);A.equal(r.body.length,0);
  const many=await Promise.all(Array.from({length:4},()=>get('/lab/catalogue-v2')));for(const x of many)A.deepEqual(unblend(x.body),p2want);
  await new Promise(ok=>setTimeout(ok,45));
  const q=host.stats();A.equal(q.admitted,11);A.equal(q.edited,6);A.equal(q.held,4);A.equal(q.unobserved,1);A.ok(q.high<=4);A.equal(q.live,0);A.equal(q.upstreamRequests,0);A.equal(q.inboundSockets,0);
 }finally{if(host)await host.stop();await close(origin)}
});
test('real localhost active rollover blocks an edit both before compute and before publication',async()=>{
 const raw1=all(1,[paid,protectedOne]),raw2=blend(all(2,[paid,protectedOne]));
 let active=fixtureConfig(1,11),phase='replace',reads=0;
 const origin=await openOrigin((req,res)=>{
  const resp=req.url.endsWith('-v2')?raw2:raw1;
  setImmediate(()=>{
   if(phase==='replace')active=fixtureConfig(2,12);
   else if(phase==='mutate')Object.assign(active,fixtureConfig(2,15));
   res.writeHead(200,{'content-length':resp.length,'content-type':'application/octet-stream',etag:'"current-origin-origin"','cache-control':'max-age=123',...(resp===raw2?{'content-encoding':'gzip, br'}:{})});
   res.end(resp);
  });
 });
 let host;try{
  host=await startArchiveGateway({originPort:origin.address().port,configFor:()=>{
   if(phase==='late'&&++reads===3)active=fixtureConfig(2,18);
   return active
  }});
  function preserved(r){A.equal(r.status,200);A.deepEqual(r.body,raw1);A.equal(r.headers.etag,'"current-origin-origin"');A.equal(r.headers['cache-control'],'max-age=123');A.equal(Number(r.headers['content-length']),raw1.length);}
  preserved(await fetch(host.port,'/lab/catalogue-v1'));
  phase='mutate';active=fixtureConfig(1,14);
  preserved(await fetch(host.port,'/lab/catalogue-v1'));
  phase='late';active=fixtureConfig(1,17);reads=0;
  preserved(await fetch(host.port,'/lab/catalogue-v1'));A.equal(reads,3);
  phase='healthy';
  const later=await fetch(host.port,'/lab/catalogue-v2');A.equal(later.status,200);A.deepEqual(unblend(later.body),all(2,[protectedOne]));A.equal(later.headers['cache-control'],'no-store');A.equal(later.headers.etag,undefined);
  await new Promise(ok=>setTimeout(ok,30));A.equal(host.stats().edited,1);A.equal(host.stats().held,3);A.equal(host.stats().live,0);
 }finally{if(host)await host.stop();await close(origin)}
});
