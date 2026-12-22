'use strict';
const {addAbortListener}=require('node:events');
const {createDisplay,ROUTE}=require('./display-owner.cjs');
const {listen,get,pairs}=require('./local-http.cjs');
const {makeTrace}=require('./local-trace.cjs');
const {createBudget}=require('../phase-28/resource-budget.cjs');
const PATH='/lab/hours',UNKNOWN='/lab/unknown';
const D1='a'.repeat(64),D2='b'.repeat(64);
const LIMITS=Object.freeze({maxActive:4,maxQueued:6,maxBytes:655360,timeoutMs:240,wireMax:32768,wirePartition:393216,corePartition:262144});
const wireWeight=98304;
const BODY=Buffer.from('MAKER-HOURS/1\r\nsite=workshop\r\nweekday=09:00-18:00\r\naccess=step-free\r\nnotice=duplicate-display-banner\r\nupdated=2026-12-22\r\n');
const UNMOD=Buffer.from('MAKER-HOURS/1\r\nsite=workshop\r\nweekday=09:00-18:00\r\naccess=step-free\r\nupdated=2026-12-22\r\n');
const UNKNOWN_BODY=Buffer.from([0,255,1,253,17]);
const modes=new Set(['edit','noop','collision','unknown-writer','stale','head','conditional','partial','redirect','truncated','stall','unknown']);
const geth=(a,k)=>a.find(([n])=>n.toLowerCase()===k)?.[1];
const marker='notice=duplicate-display-banner\r\n';
const stale=new Set(['content-length','cache-control','etag','last-modified','expires','age','warning','accept-ranges','transfer-encoding']);
const hop=new Set(['connection','keep-alive','proxy-connection']);
const unsafe=new Set(['set-cookie','cookie','authorization','proxy-authorization','www-authenticate','signature','signature-input','content-digest',
  'repr-digest','digest','content-md5','content-range','trailer','cdn-cache-control','surrogate-control']);
function owner(original){
 const raw=original.toString('utf8');
 if(!Buffer.from(raw).equals(original)||!raw.startsWith('MAKER-HOURS/1\r\n'))return {kind:'noop'};
 const lines=raw.match(/[^\r\n]*\r\n/g);
 if(!lines||lines.join('')!==raw||lines.filter(x=>x===marker).length!==1)return {kind:'noop'};
 return {kind:'replace',body:Buffer.from(lines.filter(x=>x!==marker).join(''))};
}
// Independent byte proof for the single advertised synthetic display edit.
function wholeLineProof(original,output){
 const line=Buffer.from(marker),start=original.indexOf(line),prefix=Buffer.from('MAKER-HOURS/1\r\n'),crlf=Buffer.from('\r\n');
 if(start<prefix.length||!original.subarray(0,prefix.length).equals(prefix)||
    !original.subarray(start-2,start).equals(crlf)||original.indexOf(line,start+line.length)!==-1)return false;
 return output.length===original.length-line.length&&
  output.subarray(0,start).equals(original.subarray(0,start))&&
  output.subarray(start).equals(original.subarray(start+line.length));
}
function safeEnvelope(req,old){
 if(old.trailers.length||!old.body.length||old.status!==200||req.method!=='GET')return false;
 const rs=new Map(),rq=new Map();
 for(const [rows,m] of [[old.headers,rs],[pairs(req.rawHeaders),rq]]){
  for(const [k,v] of rows){const n=k.toLowerCase();if(m.has(n)||unsafe.has(n)||/[\x00-\x1f\x7f]/.test(v))return false;m.set(n,v);}
 }
 return ![...rq.keys()].some(k=>k.startsWith('if-')||k==='range')&&
  (!rq.has('connection')||['close','keep-alive'].includes(rq.get('connection').toLowerCase()))&&
  (!rs.has('connection')||['close','keep-alive'].includes(rs.get('connection').toLowerCase()))&&
  !/private|no-transform/i.test(rs.get('cache-control')||'')&&
  !/private|no-transform/i.test(rq.get('cache-control')||'')&&
  (!rs.has('vary')||rs.get('vary').split(',').every(x=>/^[A-Za-z0-9-]+$/.test(x.trim())))&&
  !rs.has('transfer-encoding')&&!rs.has('content-encoding')&&rs.get('content-length')===String(old.body.length)&&
  rs.get('content-type')==='text/plain; charset=utf-8';
}
function wireSend(res,status,headers,body,trailers,signal){
 return new Promise(resolve=>{
  let done=false,token;
  function finish(){if(done)return;done=true;token?.[Symbol.dispose]();res.removeListener('finish',finish);res.removeListener('close',finish);resolve();}
  res.once('finish',finish);res.once('close',finish);
  if(signal)token=addAbortListener(signal,()=>{if(!res.writableFinished)res.destroy();});
  try{res.writeHead(status,headers.flat());if(trailers.length)res.addTrailers(Object.fromEntries(trailers));res.end(body);}
  catch{res.destroy();finish();}
 });
}
async function startWireLab({initialDigest=D1,worker=owner,traceCapacity=2048}={}){
 if(typeof worker!=='function')throw TypeError('fixture worker');
 const trace=makeTrace({capacity:traceCapacity});
 const outer=createBudget({maxActive:LIMITS.maxActive,maxQueued:LIMITS.maxQueued,maxBytes:LIMITS.wirePartition,timeoutMs:LIMITS.timeoutMs});
 const display=createDisplay({initialDigest,maxActive:LIMITS.maxActive,maxQueued:0,maxBytes:LIMITS.corePartition,timeoutMs:LIMITS.timeoutMs,historyCapacity:traceCapacity});
 let originState={generation:1,digest:initialDigest};
 const origin=await listen((req,res)=>{
  const mode=req.headers['x-c30-mode'],path=req.url;
  if(!modes.has(mode)||![PATH,UNKNOWN].includes(path)){res.writeHead(404);res.end();return;}
  let data=path===UNKNOWN?UNKNOWN_BODY:mode==='noop'?UNMOD:BODY;
  res.setHeader('Content-Type',path===UNKNOWN?'application/octet-stream':'text/plain; charset=utf-8');
  res.setHeader('Cache-Control','public, max-age=60');res.setHeader('Vary','Accept-Encoding');res.setHeader('ETag','"hours-v1"');
  res.setHeader('X-C30-Origin-Generation',String(mode==='stale'?0:originState.generation));
  res.setHeader('X-C30-Origin-Digest',originState.digest);
  if(req.headers['if-none-match']==='"hours-v1"'){res.statusCode=304;res.end();return;}
  if(req.headers.range){res.statusCode=206;res.setHeader('Content-Range','bytes 0-9/'+data.length);data=data.subarray(0,10);}
  if(mode==='redirect'){res.statusCode=302;res.setHeader('Location',PATH);data=Buffer.alloc(0);}
  res.setHeader('Content-Length',data.length);
  if(mode==='stall')return;
  if(mode==='truncated'){res.write(data.subarray(0,10));const t=setTimeout(()=>res.destroy(),12);res.once('close',()=>clearTimeout(t));return;}
  res.end(data);
 });
 const gateway=await listen(async(req,res)=>{
  const id=Number(req.headers['x-c30-ticket']),mode=req.headers['x-c30-mode'],p=req.url;
  if(!trace.read(id)||!modes.has(mode)||![PATH,UNKNOWN].includes(p)||!['GET','HEAD'].includes(req.method)){
   res.writeHead(404);res.end();return;
  }
  if(!trace.write(id,'ingress','arrived')){res.writeHead(409);res.end();return;}
  const c=new AbortController();let decision=false,admitted=false;
  const expiresGeneration=originState.generation;
  res.once('finish',()=>trace.write(id,'host','finished'));
  res.once('close',()=>{if(!res.writableFinished){trace.write(id,'host','closed');c.abort();}});
  const work=await outer.run(wireWeight,async (signal,mayPublish)=>{
   admitted=true;trace.write(id,'admission','admitted');
   const hdr={'X-C30-Mode':mode};
   if(req.headers['if-none-match']==='"hours-v1"')hdr['If-None-Match']='"hours-v1"';
   if(req.headers.range)hdr.Range='bytes=0-9';
   const old=await get(origin.port,p,{method:req.method,headers:hdr,maxBytes:LIMITS.wireMax,signal});
   trace.write(id,'upstream',old.ok?'complete':({truncated:'truncated',timeout:'timeout',cancelled:'cancelled'}[old.reason]||'transport-error'));
   if(!old.ok)return;
   const epoch=Number(geth(old.headers,'x-c30-origin-generation')), digest=geth(old.headers,'x-c30-origin-digest');
   const v=await display.submit({
    id:String(id),url:p===PATH?ROUTE:'https://makers.example/lab/unknown',method:req.method,status:old.status,complete:true,
    generation:epoch===expiresGeneration?epoch:0,manifestDigest:digest,body:old.body,
    writers:!safeEnvelope(req,old)?[]:mode==='collision'?['schedule-owner','picture-owner']:mode==='unknown-writer'?['unknown']:['schedule-owner']
   },ctx=>worker(Buffer.from(old.body),ctx),{signal});
   if(v.status==='unavailable'||res.destroyed||!mayPublish())return;
   let edited=v.status==='edited'&&wholeLineProof(old.body,v.body);
   if(edited&&originState.generation!==expiresGeneration)edited=false; // never publish stale after independent core boundary
   const tag=edited?'edited':'exact-pass',body=edited?v.body:old.body;
   const fields=old.headers.filter(([n])=>!hop.has(n.toLowerCase())&&(!edited||!stale.has(n.toLowerCase())));
   if(edited)fields.push(['Content-Length',String(body.length)],['Cache-Control','no-store']);
   fields.push(['X-C30-Outcome',tag]);
   if(res.destroyed||!mayPublish())return;
   decision=true;trace.write(id,'decision',tag);
   await wireSend(res,old.status,fields,body,edited?[]:old.trailers,signal);
  },{signal:c.signal});
  if(!admitted)trace.write(id,'admission',work.reason==='capacity'?'capacity-rejected':work.reason==='timeout'?'deadline-rejected':'cancelled');
  if(decision)return;
  if(res.destroyed){trace.write(id,'decision','not-published');return;}
  trace.write(id,'decision','unavailable');
  await wireSend(res,work.reason==='capacity'?503:502,
   [['Cache-Control','no-store'],['Content-Length','0'],['X-C30-Outcome','unavailable']],Buffer.alloc(0),[]);
 });
 function options(mode){return {path:mode==='unknown'?UNKNOWN:PATH,method:mode==='head'?'HEAD':'GET',
   headers:{'X-C30-Mode':mode,...mode==='conditional'?{'If-None-Match':'"hours-v1"'}:{},...mode==='partial'?{Range:'bytes=0-9'}:{}}};}
 async function peer(mode,{abortAfterMs,skipIngress=false}={}){
  const id=trace.issue();
  if(id===null)return {id,ok:false,reason:'trace-capacity'};
  if(skipIngress||!modes.has(mode)){trace.write(id,'peer','not-sent');return {id,ok:false,reason:'not-sent'};}
  const x=options(mode),c=new AbortController();
  const t=Number.isSafeInteger(abortAfterMs)&&abortAfterMs>0?setTimeout(()=>c.abort(),abortAfterMs):null;
  try{
   const r=await get(gateway.port,x.path,{...x,headers:{...x.headers,'X-C30-Ticket':String(id)},signal:c.signal});
   trace.write(id,'peer',r.ok?'complete':r.reason==='cancelled'?'aborted':r.reason==='timeout'?'timeout':'transport-error');
   return {id,...r};
  }finally{clearTimeout(t);}
 }
 function publish(expected,next){
  const out=display.publish(expected,next);
  if(out.ok)originState={generation:out.generation,digest:out.digest};
  return out;
 }
 return {peer,reference:mode=>{const x=options(mode);return modes.has(mode)?get(origin.port,x.path,x):Promise.resolve({ok:false,reason:'not-sent'});},
  inspect:trace.read,telemetry:trace.aggregate,publish,
  stats:()=>({wire:outer.stats(),display:display.stats(),sockets:{origin:origin.open(),gateway:gateway.open()}}),
  close:async()=>{outer.close();display.close();await Promise.all([gateway.close(),origin.close()]);await Promise.all([outer.drain(),display.drain()]);}};
}
module.exports={startWireLab,LIMITS,D1,D2,BODY,UNMOD};
