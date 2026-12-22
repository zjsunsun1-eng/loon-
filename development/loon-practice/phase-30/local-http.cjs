'use strict';
const http=require('node:http');
const {addAbortListener}=require('node:events');
const LOOP='127.0.0.1';
const pairs=raw=>{const out=[];for(let i=0;i<raw.length;i+=2)out.push([raw[i],raw[i+1]]);return out;};
async function listen(handler){
 const sockets=new Set();
 const server=http.createServer({maxHeaderSize:8192},(req,res)=>{Promise.resolve().then(()=>handler(req,res)).catch(()=>res.destroy());});
 server.on('connection',s=>{sockets.add(s);s.once('close',()=>sockets.delete(s));});
 await new Promise((ok,no)=>{server.once('error',no);server.listen(0,LOOP,()=>{server.removeListener('error',no);ok();});});
 return {port:server.address().port,open:()=>sockets.size,
   close:async()=>{const drains=[...sockets].map(s=>new Promise(ok=>s.once('close',ok)));await Promise.all([new Promise(ok=>{server.close(ok);for(const s of sockets)s.destroy();}),...drains]);}};
}
function get(port,path,{method='GET',headers={},maxBytes=65536,timeoutMs=1000,signal}={}){
 return new Promise(resolve=>{
  if(signal?.aborted){resolve({ok:false,reason:'cancelled'});return;}
  let done=false, request, problem, alarm, hook;
  const finish=v=>{if(done)return;done=true;clearTimeout(alarm);hook?.[Symbol.dispose]();resolve(v);};
  const fail=reason=>{if(done||problem)return;problem=reason;request.destroy();};
  request=http.request({host:LOOP,port,method,path,headers,agent:false,maxHeaderSize:8192},response=>{
   let size=0;const chunks=[];
   response.on('data',b=>{if(done||problem)return;size+=b.length;if(size>maxBytes)fail('body-limit');else chunks.push(b);});
   response.once('aborted',()=>fail('truncated'));response.once('error',()=>fail('truncated'));
   response.once('end',()=>response.complete&&!problem?finish({ok:true,status:response.statusCode,
     headers:pairs(response.rawHeaders),trailers:pairs(response.rawTrailers),body:Buffer.concat(chunks,size)}):fail('truncated'));
  });
  request.once('error',()=>fail('transport-error'));
  request.once('close',()=>finish({ok:false,reason:problem||'transport-error'}));
  alarm=setTimeout(()=>fail('timeout'),timeoutMs);
  if(signal)hook=addAbortListener(signal,()=>fail('cancelled'));
  request.end();
 });
}
module.exports={listen,get,pairs};
