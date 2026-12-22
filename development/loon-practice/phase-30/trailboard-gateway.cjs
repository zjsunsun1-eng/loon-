'use strict';
// Loopback-only synthetic TrailBoard transport. No external DNS/URL following or traffic interception.
const http=require('node:http'),Core=require('./trailboard.js'),Proof=require('./trailboard-proof.cjs');
const PATH='/lab/conditions',HOST_CAP=1024*1024,ACTIVE_CAP=8;
const requestHints=['if-match','if-none-match','if-modified-since','if-unmodified-since','if-range','range','cache-control'];
const unknownSecurity=['set-cookie','authorization','authentication-info','proxy-authenticate','www-authenticate','content-md5','digest','content-digest','repr-digest','signature','signature-input','surrogate-control','cdn-cache-control'];
const HOP=['connection','keep-alive','proxy-authenticate','proxy-authorization','te','trailer','transfer-encoding','upgrade','proxy-connection'];
const token=/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
const STALE=['content-length','etag','last-modified','age','expires','warning','accept-ranges','cache-control'];
function pairs(raw){const out=[];for(let i=0;i<raw.length;i+=2)out.push([raw[i],raw[i+1]]);return out;}
const get=(headers,name)=>headers.filter(([k])=>k.toLowerCase()===name).map(([,v])=>v);
function wellFormed(headers){
 if(!Array.isArray(headers)||headers.length>128)return false;
 const seen=new Set();
 for(const h of headers){
  if(!Array.isArray(h)||h.length!==2||typeof h[0]!=='string'||typeof h[1]!=='string'||
     !token.test(h[0])||/[\x00-\x1f\x7f]/.test(h[1]))return false;
  const k=h[0].toLowerCase();if(seen.has(k))return false;seen.add(k);
 }
 return true;
}
function connectionOK(headers){
 const v=get(headers,'connection');
 return !v.length||(v.length===1&&['close','keep-alive'].includes(v[0].trim().toLowerCase()));
}
function varyOK(headers){
 const v=get(headers,'vary');if(!v.length)return true;
 const names=v[0].split(',').map(n=>n.trim().toLowerCase());
 return names.length<=32&&new Set(names).size===names.length&&names.every(n=>n!=='*'&&token.test(n)&&
   !HOP.includes(n)&&!['authorization','cookie','range','if-range','if-match','if-none-match','if-modified-since','if-unmodified-since'].includes(n));
}
function envelope(headers){
 const hop=new Set(HOP);
 for(const c of get(headers,'connection'))for(const token of c.split(','))hop.add(token.trim().toLowerCase());
 return headers.filter(([k])=>!hop.has(k.toLowerCase()));
}
function transform(x,options){
 const before=x.bytes;
 const bypass=reason=>({changed:false,bytes:before,headers:x.headers,reason,removed:0});
 try{
  if(!Buffer.isBuffer(before)||!x.complete||x.trailers.length||x.requestGuarded||x.method!=='GET'||x.status!==200||x.url!==Core.ROUTE)return bypass('scope');
  const h=x.headers;
  if(!wellFormed(h)||!connectionOK(h)||!varyOK(h))return bypass('envelope');
  const c=get(h,'content-type'), l=get(h,'content-length'), e=get(h,'content-encoding');
  if(c.length!==1||l.length!==1||!/^(?:0|[1-9]\d*)$/.test(l[0])||Number(l[0])!==before.length||
     (e.length&&!(e.length===1&&e[0].toLowerCase()==='identity'))||
     get(h,'transfer-encoding').length||get(h,'trailer').length||get(h,'content-range').length||
     unknownSecurity.some(n=>get(h,n).length)||get(h,'cache-control').some(v=>/(?:^|,)\s*(?:no-transform|private)(?:\s*[,=]|$)/i.test(v)))return bypass('envelope');
  if(before.length>256*1024)return bypass('budget');
  const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(before);
  const out=Core.edit({url:x.url,method:x.method,status:x.status,body:text,complete:true,mimeType:c[0]},options);
  if(!out.ok||!out.changed)return bypass(out.reason);
  if(!Proof.verify(text,out,options))return bypass('receipt');
  const bytes=Buffer.from(out.body,'utf8');
  const headers=envelope(h).filter(([k])=>!STALE.includes(k.toLowerCase()));
  headers.push(['Content-Length',String(bytes.length)],['Cache-Control','no-store']);
  return {changed:true,bytes,headers,removed:out.removed,reason:out.reason};
 }catch{return bypass('decode-or-invalid');}
}
function createLoopbackGateway(originPort,options={}){
 if(!Number.isSafeInteger(originPort)||originPort<1||originPort>65535||
    !options||Object.getPrototypeOf(options)!==Object.prototype)throw Error('local lab config');
 const mask={events:false,rail:false};
 for(const k of Reflect.ownKeys(options)){
  const d=Object.getOwnPropertyDescriptor(options,k);
  if(!Object.hasOwn(mask,k)||!d||!Object.hasOwn(d,'value')||typeof d.value!=='boolean')throw Error('local lab flags');
  mask[k]=d.value;
 }
 Object.freeze(mask);
 const sockets=new Set(), upstream=new Set(), waiters=new Set();
 let closing;
 let active=0,high=0,accepted=0,limited=0,changed=0,unobservable=0,aborted=0;
 const stats=()=>Object.freeze({active,high,accepted,limited,changed,unobservable,aborted,sockets:sockets.size,upstreamSockets:upstream.size});
 function empty(res,code){if(res.destroyed)return;res.writeHead(code,{'Content-Length':0,'Cache-Control':'no-store'});res.end();}
 function fetch(req,client){
  if(client.destroyed)return Promise.resolve({observed:false,reason:'client-aborted'});
  return new Promise(resolve=>{
   let released=false,received=null,total=0,chunks=[],timer,source,socket=null,closed=false,outcome=null;
   function release(){
    if(released||!closed||!outcome)return;
    released=true;clearTimeout(timer);client.removeListener('close',disconnect);resolve(outcome);
   }
   function finish(value){if(!outcome){outcome=value;chunks=[];}release();}
   function stop(reason){
    if(!outcome){outcome={observed:false,reason};chunks=[];}
    if(source&&!closed)source.destroy();
    release();
   }
   function disconnect(){if(!client.writableFinished)stop('client-aborted');}
   const forwards=Object.create(null);
   const incoming=pairs(req.rawHeaders);
   const ambiguous=!wellFormed(incoming)||!connectionOK(incoming);
   requestHints.forEach(k=>{if(req.headers[k]!==undefined)forwards[k]=req.headers[k];});
   source=http.request({hostname:'127.0.0.1',port:originPort,method:req.method,path:req.url,headers:forwards,agent:false},res=>{
     received=res;
     res.on('data',b=>{
      if(outcome)return;
      total+=b.length;
      if(total>HOST_CAP){stop('host-budget');return;}
      chunks.push(b);
     });
     res.once('aborted',()=>stop('origin-aborted'));
     res.once('error',()=>stop('origin-error'));
     res.once('close',()=>{if(!res.complete)stop('origin-incomplete');});
     res.once('end',()=>{
      if(outcome)return;
      if(!res.complete){stop('origin-incomplete');return;}
      const bytes=Buffer.concat(chunks,total);
      finish({observed:true,bytes,headers:pairs(res.rawHeaders),trailers:pairs(res.rawTrailers),complete:true,
        url:Core.ROUTE,method:req.method,status:res.statusCode,requestGuarded:ambiguous||Object.keys(forwards).length>0});
     });
   });
   source.once('socket',connection=>{
    socket=connection;upstream.add(connection);
    connection.once('close',()=>{
     upstream.delete(connection);closed=true;signal();
     if(!outcome)finish({observed:false,reason:'origin-incomplete'});
     else release();
    });
   });
   source.once('error',()=>stop('origin-error'));
   source.once('close',()=>{
    if(!socket){closed=true;if(!outcome)finish({observed:false,reason:'origin-incomplete'});else release();}
    else if(!received&&!outcome)stop('origin-incomplete');
   });
   timer=setTimeout(()=>stop('origin-timeout'),2500);
   client.once('close',disconnect);
   source.end();
  });
 }
 const server=http.createServer(async(req,res)=>{
  if(req.url!==PATH||!['GET','HEAD'].includes(req.method)){empty(res,404);return;}
  if(active>=ACTIVE_CAP){limited++;empty(res,503);return;}
  if(req.headers.authorization||req.headers.cookie||req.headers['proxy-authorization']){empty(res,400);return;}
  active++;high=Math.max(high,active);accepted++;
  const downstream=new Promise(resolve=>{
   function settled(){
    res.removeListener('finish',settled);res.removeListener('close',settled);
    resolve(res.writableFinished);
   }
   if(res.destroyed||res.writableFinished)settled();
   else{res.once('finish',settled);res.once('close',settled);}
  });
  let abortCounted=false;
  function markAbort(){if(!abortCounted){abortCounted=true;aborted++;}}
  try{
   const x=await fetch(req,res);
   if(!x.observed){
    if(x.reason==='client-aborted')markAbort();else unobservable++;
    empty(res,502);return;
   }
   if(res.destroyed)return;
   const out=transform(x,mask);
   if(out.changed)changed++;
   const headers=envelope(out.headers);
   res.writeHead(x.status,headers.flat());
   res.end(req.method==='HEAD'?undefined:out.bytes);
  }catch{unobservable++;if(!res.headersSent)empty(res,502);else res.destroy();}
  finally{if(!await downstream)markAbort();active--;signal();}
 });
 server.on('connection',s=>{sockets.add(s);s.once('close',()=>{sockets.delete(s);signal();});});
 function signal(){waiters.forEach(fn=>fn());}
 // Resolves only on observed zero resources; its timer can only fail, never declare a drained state.
 function drain(){
  const idle=()=>active===0&&sockets.size===0&&upstream.size===0;
  if(idle())return Promise.resolve(stats());
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{waiters.delete(check);reject(Error('physical drain timeout'));},5000);
   function check(){if(idle()){clearTimeout(timer);waiters.delete(check);resolve(stats());}}
   waiters.add(check);check();
  });
 }
 function close(){
  if(!closing)closing=new Promise((resolve,reject)=>server.close(e=>{
   if(e&&e.code!=='ERR_SERVER_NOT_RUNNING')reject(e);else resolve();
  })).then(drain);
  return closing;
 }
 return Object.freeze({server,stats,close,drain});
}
module.exports=Object.freeze({createLoopbackGateway,transform});
