'use strict';
const http=require('node:http'),z=require('node:zlib');
const target=id=>({id,kind:'demo-promo',placement:'lab-paid',pinned:false,essential:false});
const control=id=>({id,kind:'news',title:'normal',other:{unknown:true}});
const BODY=Buffer.from(JSON.stringify({cards:[target(1),control(2)],side:{cards:[control(3),target(4)]},footer:{token:'display-fixture'}}));
const variants=Object.freeze(['plain','chunked','gzip','deflate','br','multi','duplicate','bad','charset','type','etag','empty','range','redirect','truncated','stall','trailer']);
const getVariants=new Set(variants);
const gzip=z.gzipSync(BODY), deflate=z.deflateSync(BODY), br=z.brotliCompressSync(BODY), multi=z.brotliCompressSync(gzip);
const pairs=list=>{const out=[];for(let i=0;i<list.length;i+=2)out.push([list[i],list[i+1]]);return out;};
async function startLab(){
 const counts={requests:0,connections:0,openSockets:0};const listeners=new Set();
 const server=http.createServer({maxHeaderSize:8192},(req,res)=>{
  counts.requests++;
  const k=req.url.slice(1);let body=BODY;
  if(!getVariants.has(k)){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type','application/json; charset=utf-8');
  if(k==='type')res.setHeader('Content-Type','text/plain');
  if(k==='charset')res.setHeader('Content-Type','application/json; charset=iso-8859-1');
  if(k==='etag'){
   res.setHeader('ETag','"demo-v1"');res.setHeader('Last-Modified','Thu, 01 Jan 1970 00:00:01 GMT');
   res.setHeader('Vary','Accept-Encoding');res.setHeader('Cache-Control','public, max-age=60');
   if(req.headers['if-none-match']==='"demo-v1"'){res.statusCode=304;res.end();return;}
  }
  if(k==='empty'){res.statusCode=204;res.end();return;}
  if(k==='range'){res.statusCode=206;res.setHeader('Content-Range','bytes 0-11/'+BODY.length);body=BODY.subarray(0,12);}
  if(k==='redirect'){res.statusCode=302;res.setHeader('Location','/plain');res.end();return;}
  if(k==='gzip'||k==='duplicate'){res.setHeader('Content-Encoding',k==='duplicate'?['gzip','gzip']:'gzip');body=gzip;}
  if(k==='deflate'){res.setHeader('Content-Encoding','deflate');body=deflate;}
  if(k==='br'){res.setHeader('Content-Encoding','br');body=br;}
  if(k==='multi'){res.setHeader('Content-Encoding','gzip, br');body=multi;}
  if(k==='bad'){res.setHeader('Content-Encoding','gzip');body=BODY;}
  if(k==='trailer')res.setHeader('Trailer','X-Lab-End');
  if(k==='chunked'||k==='trailer'){
   res.write(body.subarray(0,8));if(k==='trailer')res.addTrailers({'X-Lab-End':'yes'});
   res.end(body.subarray(8));return;
  }
  res.setHeader('Content-Length',body.length);
  if(k==='stall')return;
  if(k==='truncated'){res.write(body.subarray(0,12));const timer=setTimeout(()=>res.destroy(),15);res.once('close',()=>clearTimeout(timer));return;}
  res.end(body);
 });
 server.on('connection',s=>{counts.connections++;counts.openSockets++;listeners.add(s);s.once('close',()=>{counts.openSockets--;listeners.delete(s);});});
 await new Promise((ok,bad)=>{server.once('error',bad);server.listen(0,'127.0.0.1',()=>{server.removeListener('error',bad);ok();});});
 return {port:server.address().port,counts:()=>({...counts}),
 close:()=>new Promise((ok,bad)=>{server.close(e=>e?bad(e):ok());for(const s of listeners)s.destroy();})};
}
function collectLab(port,kind,{method='GET',timeoutMs=1000,maxBytes=65536,conditional=false,abortAfterMs}={}){
 if(!Number.isInteger(port)||port<1||port>65535||!getVariants.has(kind)||!['GET','HEAD'].includes(method)||
  !Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>30000||!Number.isInteger(maxBytes)||maxBytes<1||maxBytes>1048576||
  typeof conditional!=='boolean'||(abortAfterMs!==undefined&&(!Number.isInteger(abortAfterMs)||abortAfterMs<1||abortAfterMs>30000)))
  return Promise.resolve({status:'unavailable',reason:'invalid-options'});
 const requestHeaders=conditional?[['If-None-Match','"demo-v1"']]:[];
 return new Promise(resolve=>{
  let req,stop,abort,done=false;
  function finish(r){if(done)return;done=true;clearTimeout(stop);clearTimeout(abort);resolve(r);}
  function fail(reason){finish({status:'unavailable',reason});req?.destroy();}
  req=http.request({host:'127.0.0.1',port,method,path:'/'+kind,headers:Object.fromEntries(requestHeaders),agent:false,maxHeaderSize:8192},res=>{
   let bytes=0;const chunks=[];
   res.on('data',c=>{if(done)return;if(bytes+c.length>maxBytes){fail('body-limit');return;}bytes+=c.length;chunks.push(c);});
   res.once('aborted',()=>fail('incomplete'));
   res.once('error',()=>fail('incomplete'));
   res.once('close',()=>{if(!res.complete)fail('incomplete');});
   res.once('end',()=>{
    if(!res.complete){fail('incomplete');return;}
    const trailers=pairs(res.rawTrailers);
    finish({status:'observed',trailers,input:{url:'https://display.example/lab/feed',method,status:res.statusCode,
     requestHeaders,headers:pairs(res.rawHeaders),trailers,body:Buffer.concat(chunks,bytes),complete:true,
     representation:'entity-coded',writer:'sole-verified'}});
   });
  });
  req.once('error',()=>fail('transport-error'));
  stop=setTimeout(()=>fail('timeout'),timeoutMs);
  if(abortAfterMs!==undefined)abort=setTimeout(()=>fail('aborted'),abortAfterMs);
  req.end();
 });
}
module.exports={startLab,collectLab,variants,BODY};
