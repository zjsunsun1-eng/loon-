'use strict';
const http=require('node:http'),z=require('node:zlib');
const {addAbortListener}=require('node:events');
const {createBudget}=require('../phase-28/resource-budget.cjs');
const {decodeObserved}=require('../phase-19/compression-pipeline.cjs');
const {createTelemetry}=require('./peer-telemetry.cjs');
const {verify}=require('./community-proof.cjs');
const paths=new Set(['/lab/events-v1','/lab/events-v2','/lab/events-v9']);
const scenarios=new Set(['normal','truncate','stall','redirect','private','bad-coding','duplicate','wrong-mime']);
const pairs=raw=>{const a=[];for(let i=0;i<raw.length;i+=2)a.push([raw[i],raw[i+1]]);return a;};
const val=(a,k)=>a.find(([n])=>n.toLowerCase()===k)?.[1];
const cap=262144;
const partner=id=>({id,kind:'partner-offer',placement:'partner-rail',campaign:{disclosure:'paid-placement',source:'community-board'},safety:{official:false,emergency:false},navigation:null,images:[],comments:null});
const normal=(id)=>({id,kind:'notice',navigation:{href:'/lab/read'},images:[{src:'/lab/picture'}],comments:{href:'/lab/comments'},unknown:{raw:1}});
const rawNormal=id=>JSON.stringify(normal(id)).replace('"raw":1','"raw":9007199254740993134');
const V1=Buffer.from(' { "events": [ '+JSON.stringify(partner('ad-event'))+', '+rawNormal('story')+' ], "archives": [ '+rawNormal('archive')+', '+JSON.stringify(partner('ad-archive'))+' ], "footer": { "stable":1.2000 } } ');
const V2TEXT=Buffer.from(JSON.stringify({stream:'events',record:partner('ad-event')})+'\r\n\r\n'+
 '{"stream":"events","record":'+rawNormal('story')+'}\n'+
 '{"type":"control","keep":1.5000}\n'+
 '{"stream":"archives","record":'+rawNormal('archive')+'}\n'+
 JSON.stringify({stream:'archives',record:partner('ad-archive')})+'\n');
const V2=z.gzipSync(V2TEXT),UNKNOWN=Buffer.from([0,255,35,10]);
function listen(handler){
 const sockets=new Set();
 const h=http.createServer({maxHeaderSize:8192},handler);
 h.on('connection',s=>{sockets.add(s);s.once('close',()=>sockets.delete(s));});
 return new Promise((resolve,reject)=>{h.once('error',reject);h.listen(0,'127.0.0.1',()=>resolve({
  port:h.address().port,live:()=>sockets.size,
  close:async()=>{const drains=[...sockets].map(s=>new Promise(ok=>s.once('close',ok)));
   await Promise.all([new Promise(ok=>{h.close(()=>ok());for(const s of sockets)s.destroy();}),...drains]);}
 }));});
}
function originHandler(req,res){
 const path=req.url,mode=req.headers['x-p29-scenario']||'normal';
 if(!paths.has(path)||!scenarios.has(mode)){res.writeHead(404);res.end();return;}
 let data=path.endsWith('v1')?V1:path.endsWith('v2')?V2:UNKNOWN;
 res.setHeader('Content-Type',mode==='wrong-mime'?'text/plain':path.endsWith('v1')?'application/json; charset=utf-8':
  path.endsWith('v2')?'application/x-ndjson; charset=utf-8':'application/octet-stream');
 if(path.endsWith('v2'))res.setHeader('Content-Encoding',mode==='duplicate'?['gzip','gzip']:'gzip');
 if(mode==='bad-coding')data=V2TEXT;
 res.setHeader('Cache-Control',mode==='private'?'private':'public,max-age=60');
 res.setHeader('Vary','Accept-Encoding');res.setHeader('ETag','"community-lab"');
 res.setHeader('Last-Modified','Thu, 01 Jan 1970 00:00:01 GMT');
 if(req.headers['if-none-match']==='"community-lab"'){res.statusCode=304;res.end();return;}
 if(mode==='redirect'){res.statusCode=302;res.setHeader('Location','/lab/events-v1');data=Buffer.alloc(0);}
 if(req.headers.range){
  res.statusCode=206;res.setHeader('Content-Range','bytes 0-7/'+data.length);data=data.subarray(0,8);
 }
 res.setHeader('Content-Length',data.length);
 if(mode==='stall')return;
 if(mode==='truncate'){
  res.write(data.subarray(0,Math.min(8,data.length-1)));
  const t=setTimeout(()=>res.destroy(),12);res.once('close',()=>clearTimeout(t));return;
 }
 res.end(data);
}
function transport(port,path,{method='GET',scenario='normal',conditional=false,range=false,signal,id,timeout=1000}={}){
 const headers={'X-P29-Scenario':scenario};
 if(conditional)headers['If-None-Match']='"community-lab"';
 if(range)headers.Range='bytes=0-7';
 if(id)headers['X-P29-Id']=String(id);
 return new Promise(resolve=>{
  if(signal?.aborted){resolve({ok:false,reason:'disconnect'});return;}
  let done=false,failure=null,listener,timer,req;
  const finish=x=>{if(done)return;done=true;clearTimeout(timer);listener?.[Symbol.dispose]();resolve(x);};
  const fail=r=>{if(done||failure)return;failure=r;req?.destroy();};
  req=http.request({host:'127.0.0.1',port,path,method,headers,agent:false,maxHeaderSize:8192},res=>{
   const tmp=[];let n=0;
   res.on('data',b=>{if(done)return;n+=b.length;if(n>cap)fail('body-limit');else tmp.push(b);});
   res.once('error',()=>fail('incomplete'));res.once('aborted',()=>fail('incomplete'));
   res.once('end',()=>{if(!res.complete){fail('incomplete');return;}
    if(!failure)finish({ok:true,status:res.statusCode,headers:pairs(res.rawHeaders),trailers:pairs(res.rawTrailers),body:Buffer.concat(tmp,n)});
   });
  });
  req.once('error',()=>fail('protocol-error'));
  req.once('close',()=>{if(!done)finish({ok:false,reason:failure||'incomplete'});});
  if(signal)listener=addAbortListener(signal,()=>fail('disconnect'));
  timer=setTimeout(()=>fail('timeout'),timeout);req.end();
 });
}
const blocked=new Set(['authorization','proxy-authorization','cookie','set-cookie','content-range','content-digest','repr-digest','digest','content-md5','signature','signature-input','trailer','www-authenticate','proxy-authenticate','authentication-info','cdn-cache-control','surrogate-control']);
const stale=new Set(['etag','last-modified','expires','age','warning','accept-ranges','cache-control','content-length','transfer-encoding']);
const headerToken=/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
function pairMap(rows){
 if(!Array.isArray(rows)||rows.length>80)return null;
 const m=new Map();
 for(const row of rows){
  if(!Array.isArray(row)||row.length!==2)return null;
  const [k,v]=row;
  if(typeof k!=='string'||k.length>80||!headerToken.test(k)||/[^\x21-\x7e]/.test(k)||
     typeof v!=='string'||v.length>4096||/[\x00-\x08\x0a-\x1f\x7f]/.test(v))return null;
  const n=k.toLowerCase();if(m.has(n))return null;m.set(n,v);
 }
 return m;
}
const safeConnection=v=>v===undefined||['close','keep-alive'].includes(v.trim().toLowerCase());
const safeVary=v=>v===undefined||v.split(',').every(k=>headerToken.test(k.trim())&&k.trim()!=='*');
function project(path,method,rq,old,snap,api,state){
 if(!old||old.ok!==true||!Buffer.isBuffer(old.body)||!Array.isArray(old.headers))return {status:'unavailable'};
 const pass=()=>({status:'exact-pass',body:old.body,headers:old.headers});
 const version=path==='/lab/events-v1'?1:path==='/lab/events-v2'?2:null;
 if(!version||method!=='GET'||old.status!==200||
   !old.body.length||old.body.length>cap||
   !Array.isArray(old.trailers)||old.trailers.length||
   !snap||snap.version!==version||!Number.isSafeInteger(snap.generation)||snap.generation<1||
   typeof snap.manifestDigest!=='string'||!/^[a-f0-9]{64}$/.test(snap.manifestDigest)||
   typeof snap.flags?.events!=='boolean'||typeof snap.flags?.archives!=='boolean')return pass();
 try{if(!state.isCurrent(snap))return pass();}catch{return pass();}
 const rows=pairMap(old.headers),requests=pairMap(rq);
 if(!rows||!requests||[...rows.keys()].some(k=>blocked.has(k))||
  [...requests.keys()].some(k=>blocked.has(k)||k.startsWith('if-')||k==='range')||
  !safeConnection(requests.get('connection'))||!safeConnection(rows.get('connection'))||
  !safeVary(rows.get('vary'))||/no-transform|private/i.test(requests.get('cache-control')||'')||
  /no-transform|private/i.test(rows.get('cache-control')||'')||rows.has('transfer-encoding')||
  rows.get('content-length')!==String(old.body.length))return pass();
 const needed=version===1?'application/json':'application/x-ndjson';
 const media=rows.get('content-type')?.toLowerCase(),encoding=rows.get('content-encoding')?.toLowerCase();
 if(media!==needed&&media!==needed+'; charset=utf-8')return pass();
 if(version===1&&encoding!==undefined&&encoding!=='identity'||version===2&&encoding!=='gzip')return pass();
 let raw=old.body;
 if(version===2){
  const d=decodeObserved(raw,{representation:'wire',contentEncoding:'gzip'},{maxDecodedBytes:cap,maxTotalDecodedBytes:cap,maxLayers:1});
  if(d.status!=='decoded')return pass();raw=d.body;
 }
 let text;
 try{text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(raw);}
 catch{return pass();}
 try{
  const options={version,events:snap.flags.events,archives:snap.flags.archives};
  const next=api(text,options);
  if(!next?.ok||!next.changed||typeof next.body!=='string'||!verify(text,next,options)||!state.isCurrent(snap))return pass();
  const bytes=Buffer.from(next.body);if(!bytes.length||bytes.length>cap||bytes.toString('utf8')!==next.body)return pass();
  const body=version===2?z.gzipSync(bytes):bytes;
  if(body.length>cap)return pass();
  if(version===2){
   const d=decodeObserved(body,{representation:'wire',contentEncoding:'gzip'},{maxDecodedBytes:cap,maxTotalDecodedBytes:cap,maxLayers:1});
   if(d.status!=='decoded'||!d.body.equals(bytes))return pass();
  }
  const headers=old.headers.filter(([k])=>!stale.has(k.toLowerCase())).concat([['Content-Length',String(body.length)],['Cache-Control','no-store']]);
  return {status:'changed',body,headers};
 }catch{return pass();}
}
async function startCommunityLab({state,edit=require('./community-content.js').edit,budget={},telemetryCapacity=1024,writer='sole-verified',onCaptured}={}){
 if(!state||typeof state.read!=='function'||typeof state.isCurrent!=='function'||typeof edit!=='function'||
    (onCaptured!==undefined&&typeof onCaptured!=='function'))throw TypeError('lab context');
 const metrics=createTelemetry({capacity:telemetryCapacity});
 const pool=createBudget({maxActive:4,maxQueued:8,maxBytes:1048576,timeoutMs:300,...budget});
 const origin=await listen(originHandler);
 function send(res,status,head,body,trailers,signal){
  return new Promise(resolve=>{
   let complete=false,listener;
   function done(){if(complete)return;complete=true;listener?.[Symbol.dispose]();
    res.removeListener('finish',done);res.removeListener('close',done);resolve();}
   res.once('finish',done);res.once('close',done);
   if(signal)listener=addAbortListener(signal,()=>{if(!res.writableFinished)res.destroy();});
   try{res.writeHead(status,head.flat());if(trailers.length)res.addTrailers(Object.fromEntries(trailers));res.end(body);}
   catch{res.destroy();done();}
  });
 }
 const unavailableHead=[['Cache-Control','no-store'],['Content-Length','0'],['X-Lab-Outcome','unavailable']];
 async function handle(req,res){
  const id=Number(req.headers['x-p29-id']),mode=req.headers['x-p29-scenario']||'normal',path=req.url,method=req.method;
  if(!Number.isSafeInteger(id)||!metrics.inspect(id)||
      !paths.has(path)||!scenarios.has(mode)||!['GET','HEAD'].includes(method)){
   res.writeHead(404);res.end();return;
  }
  if(!metrics.mark(id,'ingress','accepted')){res.writeHead(409);res.end();return;}
  const ctrl=new AbortController();
  let outcome='';
  res.once('finish',()=>metrics.mark(id,'delivery','finished'));
  res.once('close',()=>{if(!res.writableFinished){metrics.mark(id,'delivery','closed');ctrl.abort();}});
  const rq=pairs(req.rawHeaders).filter(([n])=>!n.toLowerCase().startsWith('x-p29-'));
  let snap;try{snap=state.read();}catch{}
  const w=await pool.run(262144,async (signal,mayPublish)=>{
   const old=await transport(origin.port,path,{method,scenario:mode,conditional:val(rq,'if-none-match')==='"community-lab"',range:val(rq,'range')!==undefined,signal});
   if(!old.ok){
    metrics.mark(id,'source',old.reason==='incomplete'?'incomplete':old.reason==='timeout'?'timeout':'failure');
    return {seen:false};
   }
   metrics.mark(id,'source','complete');
   let out;
   try{
    onCaptured?.({path,scenario:mode});
    if(writer==='sole-verified')out=project(path,method,rq,old,snap,edit,state);
    if(out?.status==='changed'&&!state.isCurrent(snap))out=null;
   }catch{out=null;}
   if(!out)out={status:'exact-pass',body:old.body,headers:old.headers};
   if(res.destroyed||!mayPublish())return {seen:true};
   outcome=out.status;metrics.mark(id,'decision',outcome);
   const headers=out.headers.filter(([n])=>!['connection','keep-alive','proxy-connection'].includes(n.toLowerCase()));
   headers.push(['X-Lab-Outcome',outcome]);
   await send(res,old.status,headers,out.body,outcome==='exact-pass'?old.trailers:[],signal);
   return {seen:true};
  },{signal:ctrl.signal});
  if(outcome)return;
  if(res.destroyed){metrics.mark(id,'decision','not-attempted');return;}
  metrics.mark(id,'decision','unavailable');
  await send(res,w.reason==='capacity'?503:502,unavailableHead,Buffer.alloc(0),[]);
 }
 let gateway;
 try{gateway=await listen((req,res)=>{handle(req,res).catch(()=>res.destroy());});}
 catch(e){await origin.close();throw e;}
 const allowed=(path,o)=>paths.has(path)&&scenarios.has(o.scenario??'normal')&&['GET','HEAD'].includes(o.method??'GET')&&
   (o.abortAfterMs===undefined||(Number.isInteger(o.abortAfterMs)&&o.abortAfterMs>0&&o.abortAfterMs<=30000));
 async function request(path,o={}){
  const id=metrics.issue();
  if(id===null)return {id,ok:false,reason:'telemetry-capacity'};
  if(!allowed(path,o)){metrics.mark(id,'peer','protocol-error');return {id,ok:false,reason:'invalid-options'};}
  const c=new AbortController();
  const t=o.abortAfterMs&&setTimeout(()=>c.abort(),o.abortAfterMs);
  try{
   const r=await transport(gateway.port,path,{...o,signal:c.signal,id});
   metrics.mark(id,'peer',r.ok?'complete':r.reason==='timeout'?'timeout':r.reason==='disconnect'?'disconnect':'protocol-error');
   return {id,...r};
  }finally{clearTimeout(t);}
 }
 return {request,originRequest:(p,o={})=>allowed(p,o)?transport(origin.port,p,o):Promise.resolve({ok:false,reason:'invalid-options'}),
  telemetry:metrics.aggregate,inspect:metrics.inspect,
  stats:()=>({pool:pool.stats(),sockets:{origin:origin.live(),gateway:gateway.live()}}),
  close:async()=>{pool.close();await Promise.all([gateway.close(),origin.close()]);await pool.drain();}};
}
module.exports={startCommunityLab,project};
