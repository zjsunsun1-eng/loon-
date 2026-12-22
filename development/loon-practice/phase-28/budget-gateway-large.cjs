'use strict';
// Actual localhost HTTP/1.1 two-hop laboratory. Never accepts arbitrary targets or redirects.
const http=require('node:http'),z=require('node:zlib'),E=require('../phase-27/envelope.cjs');
const {createBudget}=require('./resource-budget.cjs');
const {addAbortListener}=require('node:events');
const pos=id=>({id,kind:'demo-promo',placement:'lab-paid',pinned:false,essential:false});
const keep=id=>({id,kind:'story',title:'正常',unknown:{n:null}});
const BODY=Buffer.from(JSON.stringify({cards:[pos(1),keep(2),{...pos(3),pinned:true}],side:{cards:[keep(4),pos(5)]},footer:{stable:true}}));
const LARGE=Buffer.from(JSON.stringify({cards:Array.from({length:400},(_,i)=>i%6?{...keep(i),detail:'ordinary-'+i+'-'.repeat(410)}:pos(i)),side:{cards:[keep(800),pos(801)]},footer:{stable:true}}));
const MULTI=z.brotliCompressSync(z.gzipSync(LARGE));
const ROUTES=['plain','chunked','gzip','deflate','br','multi','etag','empty','partial','redirect','truncate','bad','no-transform','digest','trailer','private','large','large-multi','stall'];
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
  let b=kind==='large'?LARGE:kind==='large-multi'?MULTI:BODY;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Vary','Accept-Encoding');
  res.setHeader('ETag','"origin-v1"');res.setHeader('Cache-Control','public,max-age=60');
  if(kind==='etag'&&req.headers['if-none-match']==='"origin-v1"'){res.statusCode=304;res.end();return}
  if(kind==='empty'){res.statusCode=204;res.end();return}
  if(kind==='partial'){res.statusCode=206;b=BODY.subarray(0,16);res.setHeader('Content-Range','bytes 0-15/'+BODY.length)}
  if(kind==='redirect'){res.statusCode=302;b=Buffer.alloc(0);res.setHeader('Location','/plain')}
  if(kind==='large-multi')res.setHeader('Content-Encoding','gzip, br');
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
  if(kind==='stall')return;
  if(kind==='truncate'){res.write(b.subarray(0,10));const t=setTimeout(()=>res.destroy(),8);res.once('close',()=>clearTimeout(t));return}
  res.end(b);
 });
}
function request(port,kind,{method='GET',headers={},timeoutMs=1200,maxBytes=262144,signal}={}){
 if(!set.has(kind)||!['GET','HEAD'].includes(method))return Promise.resolve({ok:false,reason:'route'});
 return new Promise(resolve=>{
  let done=false,timer,req,listener,failure=null;
  const finish=(r)=>{if(done)return;done=true;clearTimeout(timer);listener?.[Symbol.dispose]();resolve(r)};
  const fail=reason=>{if(done||failure)return;failure=reason;req?.destroy();};
  req=http.request({hostname:'127.0.0.1',port,path:'/'+kind,method,headers,agent:false,maxHeaderSize:8192},res=>{
   let n=0,parts=[];
   res.on('data',c=>{if(done)return;n+=c.length;if(n>maxBytes)fail('limit');else parts.push(c)});
   res.once('aborted',()=>fail('aborted'));res.once('error',()=>fail('stream-error'));res.once('close',()=>{if(!res.complete)fail('incomplete')});
   res.once('end',()=>res.complete&&!failure?finish({ok:true,status:res.statusCode,headers:pairs(res.rawHeaders),trailers:pairs(res.rawTrailers),body:Buffer.concat(parts,n)}):fail('incomplete'));
  });req.once('error',()=>fail('transport-error'));
  req.once('close',()=>{if(!done)finish({ok:false,reason:failure||'incomplete'});});
  if(signal)listener=addAbortListener(signal,()=>fail('client-abort'));
  timer=setTimeout(()=>fail('timeout'),timeoutMs);req.end();
 });
}
// Only these identified test-origin routes intentionally inject transport faults.
// This is trusted fixture metadata, not automatic classification of incoming traffic.
const faultFixtures=new Set(['stall','truncate']);
async function startBudgetGateway({budget={},lanes,config=E.fixtureConfig()}={}){
 const caps={maxActive:4,maxQueued:8,maxBytes:786432,timeoutMs:200,...budget};
 let regular,fault;
 if(lanes){
   const a=lanes.regular,b=lanes.fault;
   if(!a||!b||['maxActive','maxQueued','maxBytes'].some(k=>!Number.isSafeInteger(a[k])||
      !Number.isSafeInteger(b[k])||a[k]+b[k]>caps[k]))throw new RangeError('lane limits exceed combined budget');
   regular=createBudget({...a,timeoutMs:caps.timeoutMs});
   fault=createBudget({...b,timeoutMs:caps.timeoutMs});
 }else regular=createBudget(caps);
 const origin=await startOrigin();
 const outcomes={changed:0,pass:0,unavailable:0,disconnected:0,downstreamError:0};
 const reasons=new Map();
 function unavailable(res,reason,phase){
  const key=phase+':'+reason;reasons.set(key,(reasons.get(key)||0)+1);
  outcomes.unavailable++;
  if(res.destroyed)return;
  res.writeHead(reason==='capacity'?503:502,{'Cache-Control':'no-store','Content-Length':'0','X-Lab-Outcome':'unavailable','X-Lab-Reason':phase+':'+reason});
  res.end();
 }
 const gateway=await bind(async(req,res)=>{
  const kind=req.url.slice(1);if(!set.has(kind)||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return;}
  const rq=pairs(req.rawHeaders),forward={};for(const [k,v] of rq){const n=k.toLowerCase();if(['if-none-match','range','cache-control','accept-encoding'].includes(n))forward[n]=v;}
  const ctrl=new AbortController();
  res.once('close',()=>{if(!res.writableFinished)ctrl.abort();});
  const weight=kind==='large'||kind==='large-multi'?262144:32768;
  const pool=fault&&faultFixtures.has(kind)?fault:regular;
  let phase='queued';
  const work=await pool.run(weight,async (signal,mayPublish)=>{
   phase='origin';
   const old=await request(origin.port,kind,{method:req.method,headers:forward,timeoutMs:1000,
        maxBytes:kind==='large'||kind==='large-multi'?262144:16384,signal});
   if(!old.ok)return {old};
   phase='origin-complete';
   const next=E.transformEnvelope({url:'https://display.example/lab/feed',method:req.method,status:old.status,requestHeaders:rq,
       headers:old.headers,trailers:old.trailers,body:old.body,complete:true,representation:'entity-coded',writer:'sole-verified'},config);
   if(!mayPublish()||res.destroyed)return {disconnected:true};
   const fields=next.headers.filter(([n])=>!['connection','keep-alive','proxy-connection'].includes(n.toLowerCase()));
   fields.push(['X-Lab-Outcome',next.changed?'changed':'pass']);
   phase='downstream';
   const sent=await new Promise(resolve=>{
    let completed=false,listener;
    function done(result){if(completed)return;completed=true;listener?.[Symbol.dispose]();
      res.removeListener('finish',finished);res.removeListener('close',closed);resolve(result);}
    function finished(){done('sent');}
    function closed(){done(res.writableFinished?'sent':'disconnected');}
    listener=addAbortListener(signal,()=>{if(!res.writableFinished)res.destroy();});
    res.once('finish',finished);res.once('close',closed);
    try{
      res.writeHead(old.status,fields.flat());
      if(!next.changed&&old.trailers.length)res.addTrailers(Object.fromEntries(old.trailers));
      res.end(next.body);
    }catch{done('write-error');res.destroy();}
   });
   return sent==='sent'?{result:next.changed?'changed':'pass'}:
     sent==='write-error'?{writeError:true}:{disconnected:true};
  },{signal:ctrl.signal});
  if(work.status!=='ok'){
   if(res.destroyed||res.headersSent){outcomes.disconnected++;return;}
   return unavailable(res,work.reason,phase);
  }
  if(work.value.result){outcomes[work.value.result]++;return;}
  if(work.value.writeError){outcomes.downstreamError++;return;}
  if(work.value.disconnected||res.destroyed){outcomes.disconnected++;return;}
  return unavailable(res,work.value.old.reason,'origin-failed');
 });
 function stats(){
  const a=regular.stats(),b=fault?.stats();
  const pool=b?Object.fromEntries(Object.entries(a).map(([k,v])=>[k,k==='closed'?v&&b[k]:v+b[k]])):a;
  return {pool,lanes:b?{regular:a,fault:b}:null,reasons:Object.fromEntries(reasons),
    outcomes:{...outcomes},live:{origin:origin.live(),gateway:gateway.live()}};
 }
 return {request:(kind,o)=>request(gateway.port,kind,o),originRequest:(kind,o)=>request(origin.port,kind,o),stats,
  close:async()=>{regular.close();fault?.close();await Promise.all([gateway.close(),origin.close()]);await Promise.all([regular.drain(),fault?.drain()]);}};
}
module.exports={startBudgetGateway,BODY,LARGE};
