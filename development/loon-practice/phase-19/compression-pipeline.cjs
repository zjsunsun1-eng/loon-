'use strict';
// Isolated host inspection helper. No HTTP, file I/O, Loon APIs or header mutation.
const {gunzipSync,inflateSync,brotliDecompressSync}=require('node:zlib');
const CAPS=Object.freeze({maxInputBytes:256*1024,maxDecodedBytes:1024*1024,maxTotalDecodedBytes:2*1024*1024,maxLayers:3});
const decoders=Object.freeze(Object.assign(Object.create(null),{gzip:gunzipSync,deflate:inflateSync,br:brotliDecompressSync}));
function dataRecord(x){
 if(!x||typeof x!=='object')return null;
 const proto=Object.getPrototypeOf(x);
 if(proto!==Object.prototype&&proto!==null)return null;
 const out=Object.create(null);
 for(const k of Reflect.ownKeys(x)){
  if(typeof k!=='string')return null;
  const d=Object.getOwnPropertyDescriptor(x,k);
  if(!d||!Object.hasOwn(d,'value')||!d.enumerable)return null;
  out[k]=d.value;
 }
 return out;
}
function decodeObserved(input,evidence,limits={}){
 const pass=reason=>({status:'pass-through',body:input,reason});
 if(!Buffer.isBuffer(input))return pass('unsupported-input');
 try{
  const e=dataRecord(evidence);
  if(!e||Object.keys(e).length!==2||e.representation!=='wire'||
      typeof e.contentEncoding!=='string'||e.contentEncoding.length>80)
   return pass('unverified-evidence');
  const l=dataRecord(limits);
  if(!l)return pass('invalid-limits');
  const b={...CAPS};
  for(const key of Object.keys(l)){
   if(!Object.hasOwn(CAPS,key)||!Number.isSafeInteger(l[key])||l[key]<1||l[key]>CAPS[key])
    return pass('invalid-limits');
   b[key]=l[key];
  }
  if(input.length>b.maxInputBytes)return pass('input-limit');
  // Treat this as one explicitly observed Content-Encoding field, never infer from magic bytes.
  if(!/^[A-Za-z, \t]+$/.test(e.contentEncoding))return pass('unsupported-encoding');
  const enc=e.contentEncoding.split(',').map(x=>x.trim().toLowerCase());
  if(enc.length===1&&enc[0]==='identity')return pass('identity');
  if(enc.some(x=>!Object.hasOwn(decoders,x)))return pass('unsupported-encoding');
  if(enc.length>b.maxLayers)return pass('layer-limit');
  const layers=[];
  let current=input,total=0;
  for(let i=enc.length-1;i>=0;i--){
   const encoding=enc[i],max=Math.min(b.maxDecodedBytes,b.maxTotalDecodedBytes-total);
   if(max<=0)return pass('output-limit');
   let result;
   try{result=decoders[encoding](current,{maxOutputLength:max,info:true});}
   catch(err){return pass(err?.code==='ERR_BUFFER_TOO_LARGE'?'output-limit':'invalid-compressed-data');}
   // Fail closed when the host cannot confirm how much was actually consumed.
   const used=result?.engine?.bytesWritten, decoded=result?.buffer;
   if(used!==current.length||!Buffer.isBuffer(decoded))return pass('incomplete-consumption');
   if(decoded.length>max)return pass('output-limit');
   layers.push({encoding,inputBytes:current.length,outputBytes:decoded.length});
   total+=decoded.length;current=decoded;
  }
  return {status:'decoded',body:current,encodings:enc,layers};
 }catch{return pass('unverified-evidence');}
}
module.exports={CAPS,decodeObserved};
