'use strict';
const {performance}=require('node:perf_hooks');
const caps={maxBytes:1048576,maxChunks:4096,maxFrames:1024,maxFrameBytes:262144};
function parse(body,kind,maxFrames,maxFrameBytes){
  let p=0;
  const frames=[];
  const no=(reason)=>({status:'unchanged',reason});
  while (p<body.length) {
    let n;
    if (kind==='grpc'){
      if(body.length-p<5)return no('truncated');
      const flag=body[p];
      if(flag!==0)return no(flag===1?'compression-unsupported':'invalid-flag');
      n=body.readUInt32BE(p+1);p+=5;
    }else{
      n=0;
      let digits=0;
      for(;;){
        if(p>=body.length)return no('truncated');
        const c=body[p++];
        if(c===13){
          if(!digits)return no('invalid-size');
          if(p>=body.length)return no('truncated');
          if(body[p++]!==10)return no('invalid-size');
          break;
        }
        let v=c>=48&&c<=57?c-48:c>=65&&c<=70?c-55:c>=97&&c<=102?c-87:-1;
        if(v<0||++digits>8)return no('unsupported-size-line');
        n=n*16+v;
      }
      if(!n){
        if(body.length-p<2)return no('truncated');
        if(body[p++]!==13||body[p++]!==10||p!==body.length)return no('unsupported-trailer-or-tail');
        return {status:'ok',frames};
      }
    }
    if(n>maxFrameBytes||frames.length>=maxFrames)return no('frame-limit');
    if(n>body.length-p)return no('truncated');
    frames.push(body.subarray(p,p+n));p+=n;
    if(kind==='chunked'){
      if(body.length-p<2)return no('truncated');
      if(body[p++]!==13||body[p++]!==10)return no('invalid-data-crlf');
    }
  }
  return kind==='grpc'?{status:'ok',frames}:no('missing-terminal-chunk');
}
// Offline diagnostics only. The caller independently retains the original transaction.
// A cap failure cannot replay a partially read stream; never place inline on live traffic.
async function collectFrames(source,options){
  const bad=(reason)=>({status:'unavailable',reason});
  if(!options||!['chunked','grpc'].includes(options.kind))return bad('invalid-options');
  const {kind,expectedBytes,timeoutMs=5000}=options;
  if(!Number.isSafeInteger(timeoutMs)||timeoutMs<1||timeoutMs>30000)return bad('invalid-options');
  const lim={};
  for(const [k,cap] of Object.entries(caps)){
    const v=options[k]===undefined?cap:options[k];
    if(!Number.isSafeInteger(v)||v<1||v>cap)return bad('invalid-options');
    lim[k]=v;
  }
  if(!Number.isSafeInteger(expectedBytes)||expectedBytes<0||expectedBytes>lim.maxBytes)return bad('preflight-size');
  const chunks=[];
  let size=0,it,ended=false,timeout,abortPull;
  const expired=Symbol('logical-deadline');
  const deadline=performance.now()+timeoutMs;
  const next=()=>new Promise((resolve,reject)=>{
    abortPull=reject;
    Promise.resolve().then(()=>it.next()).then(resolve,reject);
  });
  try{
    it=source[Symbol.asyncIterator]();
    timeout=setTimeout(()=>abortPull?.(expired),timeoutMs);
    for(;;){
      if(performance.now()>=deadline)return bad('timeout');
      const item=await next();
      abortPull=undefined;
      if(performance.now()>=deadline)return bad('timeout');
      if(item.done){ended=true;break;}
      const chunk=item.value;
      if(!Buffer.isBuffer(chunk))return bad('invalid-chunk');
      if(chunks.length>=lim.maxChunks||chunk.length>expectedBytes-size)return bad('raw-limit');
      // Own a byte-sized snapshot, not a view pinning an arbitrarily sized source backing buffer.
      const copy=Buffer.allocUnsafeSlow(chunk.length);
      chunk.copy(copy);
      chunks.push(copy);size+=copy.length;
    }
  }catch(e){return bad(e===expired?'timeout':'source-error');}
  finally{
    clearTimeout(timeout);
    abortPull=undefined;
    if(it&&!ended){
      try{Promise.resolve(it.return?.()).catch(()=>{});}catch{}
    }
  }
  if(size!==expectedBytes)return bad('length-mismatch');
  const result=parse(Buffer.concat(chunks,size),kind,lim.maxFrames,lim.maxFrameBytes);
  if(result.status==='unchanged')result.original=chunks;
  return result;
}
module.exports={collectFrames};
