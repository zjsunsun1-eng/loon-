'use strict';
// Own localhost host for P30 B; no network peers outside IPv4 loopback.
const http=require('node:http');
const {transform,CAPS}=require('./archive-catalogue.cjs');
const SAFE_PATH=/^\/lab\/[a-z0-9-]{1,50}$/;
const HOP=new Set(['connection','keep-alive','proxy-authenticate','proxy-authorization','proxy-connection','te','trailer','transfer-encoding','upgrade']);
const CONDITIONAL=/^(?:accept(?:-encoding)?|range|if-(?:match|none-match|modified-since|unmodified-since|range))$/;
function pairs(raw){const arr=[];for(let i=0;i<raw.length;i+=2)arr.push([raw[i],raw[i+1]]);return arr}
function outgoing(headers){
 const group=Array.isArray(headers)?headers:Object.entries(headers??{});
 const conn=group.filter(([k])=>k.toLowerCase()==='connection').flatMap(([,v])=>v.toLowerCase().split(',').map(x=>x.trim()));
 return group.filter(([k])=>!HOP.has(k.toLowerCase())&&!conn.includes(k.toLowerCase())).flat();
}
function startArchiveGateway({originPort,configFor,deadlineMs=800,maxActive=8}){
 if(!Number.isSafeInteger(originPort)||originPort<1||originPort>65535||typeof configFor!=='function'||!Number.isSafeInteger(deadlineMs)||deadlineMs<50||deadlineMs>3000||!Number.isSafeInteger(maxActive)||maxActive<1||maxActive>16)throw Error('host options');
 let live=0,high=0,edited=0,held=0,unobserved=0,admitted=0,overload=0;
 const clients=new Set(),parents=new Set();
 const info=()=>({live,high,edited,held,unobserved,admitted,overload,inboundSockets:clients.size,upstreamRequests:parents.size});
 const server=http.createServer((req,res)=>{
  const path=req.url;
  function endStatus(n){if(!res.headersSent&&!res.destroyed){res.writeHead(n,{'content-length':'0','cache-control':'no-store','connection':'close'});res.end()}}
  if(typeof path!=='string'||!SAFE_PATH.test(path)||!['GET','HEAD'].includes(req.method)){endStatus(404);return}
  if(live>=maxActive){overload++;endStatus(503);return}
  live++;admitted++;high=Math.max(high,live);
  let handed=false,closed=false,bodyEnded=false,upstream=null,deadline=null,parts=[],size=0;
  function release(){if(!closed||!bodyEnded)return;live--;parts=[]}
  function doneBody(){if(bodyEnded)return;bodyEnded=true;release()}
  let cfg;
  try{cfg=configFor(path)}catch{cfg=undefined}
  const h=['Host','127.0.0.1:'+originPort,...pairs(req.rawHeaders).filter(([k])=>CONDITIONAL.test(k.toLowerCase())).flat()];
  function unavailable(){if(handed)return;handed=true;unobserved++;clearTimeout(deadline);upstream?.destroy();endStatus(502)}
  res.once('close',()=>{closed=true;release();if(!handed)unavailable()});
  try{
   upstream=http.request({hostname:'127.0.0.1',port:originPort,path,method:req.method,headers:h,agent:false},original=>{
    original.on('aborted',unavailable);
    original.on('error',unavailable);
    original.on('data',chunk=>{
     if(handed)return;
     size+=chunk.length;
     if(size>CAPS.wire)unavailable();else parts.push(chunk)
    });
    original.on('end',()=>{
     if(handed)return;
     if(!original.complete){unavailable();return}
     try{
      const raw=pairs(original.rawHeaders),body=Buffer.concat(parts,size);
      parts=[];
      if(original.rawTrailers.length){
       // A captured trailer is not proof our new hop can relay all trailer semantics.
       unavailable();return
      }
      const proposal=transform({
       url:'https://audioarchive.example'+path,method:req.method,status:original.statusCode,
       mimeType:original.headers['content-type'],encoding:original.headers['content-encoding']??'identity',
       body,complete:true,headers:raw,requestHeaders:pairs(req.rawHeaders)
      },cfg);
      if(proposal?.changed)edited++;else held++;
      const responseHeaders=outgoing(proposal?.changed?proposal.headers:raw);
      responseHeaders.push('connection','close');
      res.writeHead(original.statusCode,responseHeaders);
      handed=true;clearTimeout(deadline);
      res.end(proposal?.changed?proposal.body:body)
     }catch{unavailable()}
    });
   });
   parents.add(upstream);
   upstream.once('close',()=>{parents.delete(upstream);if(!handed)unavailable();doneBody()});
   upstream.once('error',unavailable);
   deadline=setTimeout(unavailable,deadlineMs);upstream.end()
  }catch{unavailable();doneBody()}
 });
 server.on('connection',s=>{clients.add(s);s.once('close',()=>clients.delete(s))});
 return new Promise((resolve,reject)=>{
  server.once('error',reject);
  server.listen(0,'127.0.0.1',()=>resolve({port:server.address().port,stats:info,stop:async()=>{await new Promise((ok,no)=>server.close(e=>e?no(e):ok()));}}));
 });
}
module.exports={startArchiveGateway};
