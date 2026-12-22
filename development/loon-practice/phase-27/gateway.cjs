'use strict';
// Actual localhost HTTP/1.1 two-hop laboratory. Never accepts arbitrary targets or redirects.
const http=require('node:http'),z=require('node:zlib'),E=require('./envelope.cjs');
const pos=id=>({id,kind:'demo-promo',placement:'lab-paid',pinned:false,essential:false});
const keep=id=>({id,kind:'story',title:'正常',unknown:{n:null}});
const BODY=Buffer.from(JSON.stringify({cards:[pos(1),keep(2),{...pos(3),pinned:true}],side:{cards:[keep(4),pos(5)]},footer:{stable:true}}));
const ROUTES=['plain','chunked','gzip','deflate','br','multi','etag','empty','partial','redirect','truncate','bad','no-transform','digest','trailer','private'];
const set=new Set(ROUTES),pairs=raw=>{const a=[];for(let i=0;i<raw.length;i+=2)a.push([raw[i],raw[i+1]]);return a;};
function bind(listener){
 const sockets=new Set();let requests=0;
 const server=http.createServer({maxHeaderSize:8192},(req,res)=>{requests++;listener(req,res)});
 server.on('connection',s=>{sockets.add(s);s.once('close',()=>sockets.delete(s));});
 return new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',()=>resolve({port:server.address().port,live:()=>sockets.size,requests:()=>requests,close:async()=>{const drains=[...sockets].map(s=>new Promise(ok=>s.once('close',ok)));await Promise.all([new Promise(ok=>{server.close(()=>ok());for(const s of sockets)s.destroy();}),...drains]);}}));});
}
function startOrigin(){
 return bind((req,res)=>{
  const kind=req.url.slice(1);if(!set.has(kind)||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return}
  let b=BODY;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Vary','Accept-Encoding');
  res.setHeader('ETag','"origin-v1"');res.setHeader('Cache-Control','public,max-age=60');
  if(kind==='etag'&&req.headers['if-none-match']==='"origin-v1"'){res.statusCode=304;res.end();return}
  if(kind==='empty'){res.statusCode=204;res.end();return}
  if(kind==='partial'){res.statusCode=206;b=BODY.subarray(0,16);res.setHeader('Content-Range','bytes 0-15/'+BODY.length)}
  if(kind==='redirect'){res.statusCode=302;b=Buffer.alloc(0);res.setHeader('Location','/plain')}
  if(kind==='gzip'){b=z.gzipSync(b);res.setHeader('Content-Encoding','gzip')}
  if(kind==='deflate'){b=z.deflateSync(b);res.setHeader('Content-Encoding','deflate')}
  if(kind==='br'){b=z.brotliCompressSync(b);res.setHeader('Content-Encoding','br')}
  if(kind==='multi'){b=z.brotliCompressSync(z.gzipSync(b));res.setHeader('Content-Encoding','gzip, br')}
  if(kind==='bad')res.setHeader('Content-Encoding','gzip');
  if(kind==='no-transform')res.setHeader('Cache-Control','public,no-transform');
  if(kind==='private')res.setHeader('Cache-Control','private');
  if(kind==='digest')res.setHeader('Content-Digest','sha-256=:fixture:');
  if(kind==='chunked'||kind==='trailer'){
   if(kind==='trailer')res.setHeader('Trailer','X-Lab-End');
   res.write(b.subarray(0,9));if(kind==='trailer')res.addTrailers({'X-Lab-End':'observed'});res.end(b.subarray(9));return
  }
  res.setHeader('Content-Length',String(b.length));
  if(kind==='truncate'){res.write(b.subarray(0,10));setTimeout(()=>res.destroy(),8);return}
  res.end(b);
 });
}
function request(port,kind,{method='GET',headers={},timeoutMs=1200,maxBytes=262144}={}){
 if(!set.has(kind)||!['GET','HEAD'].includes(method))return Promise.resolve({ok:false,reason:'route'});
 return new Promise(resolve=>{
  let done=false,timer,req;
  const finish=(r)=>{if(done)return;done=true;clearTimeout(timer);resolve(r)};
  const fail=reason=>{finish({ok:false,reason});req?.destroy()};
  req=http.request({hostname:'127.0.0.1',port,path:'/'+kind,method,headers,agent:false,maxHeaderSize:8192},res=>{
   let n=0,parts=[];
   res.on('data',c=>{if(done)return;n+=c.length;if(n>maxBytes)fail('limit');else parts.push(c)});
   res.once('aborted',()=>fail('aborted'));res.once('error',()=>fail('stream-error'));res.once('close',()=>{if(!res.complete)fail('incomplete')});
   res.once('end',()=>res.complete?finish({ok:true,status:res.statusCode,headers:pairs(res.rawHeaders),trailers:pairs(res.rawTrailers),body:Buffer.concat(parts,n)}):fail('incomplete'));
  });req.once('error',()=>fail('transport-error'));timer=setTimeout(()=>fail('timeout'),timeoutMs);req.end();
 });
}
async function startGateway(config=E.fixtureConfig()){
 const origin=await startOrigin(),outcomes=[];
 const gateway=await bind(async(req,res)=>{
  const kind=req.url.slice(1);if(!set.has(kind)||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return;}
  const rq=pairs(req.rawHeaders),forward={};for(const [k,v] of rq){const n=k.toLowerCase();if(['if-none-match','range','cache-control','accept-encoding'].includes(n))forward[n]=v;}
  const observed=await request(origin.port,kind,{method:req.method,headers:forward});
  if(res.destroyed)return;
  if(!observed.ok){outcomes.push({kind,result:'unobservable',reason:observed.reason});res.writeHead(502,{'Cache-Control':'no-store','Content-Length':'0'});res.end();return;}
  const r=E.transformEnvelope({url:'https://display.example/lab/feed',method:req.method,status:observed.status,requestHeaders:rq,headers:observed.headers,trailers:observed.trailers,body:observed.body,complete:true,representation:'entity-coded',writer:'sole-verified'},config);
  // Reframe at this HTTP hop. Keep complete original coded entity and end-to-end fields for no-op.
  const fields=r.headers.filter(([name])=>!['connection','keep-alive','proxy-connection'].includes(name.toLowerCase()));
  const raw=fields.flat();
  try{
   res.writeHead(observed.status,raw);
   if(!r.changed&&observed.trailers.length)res.addTrailers(Object.fromEntries(observed.trailers));
   res.end(r.body);
   outcomes.push({kind,result:r.changed?'changed':'pass',removed:r.removed,reason:r.reason,entityLength:r.body.length,originalExact:!r.changed&&r.body===observed.body&&r.headers===observed.headers});
  }catch{outcomes.push({kind,result:'unobservable',reason:'downstream-write'});res.destroy();}
 });
 return {port:gateway.port,originPort:origin.port,request: (k,o)=>request(gateway.port,k,o),originRequest:(k,o)=>request(origin.port,k,o),outcomes:()=>outcomes.slice(),live:()=>({gateway:gateway.live(),origin:origin.live()}),close:async()=>{await gateway.close();await origin.close();}};
}
module.exports={startGateway,startOrigin,request,BODY,ROUTES};
