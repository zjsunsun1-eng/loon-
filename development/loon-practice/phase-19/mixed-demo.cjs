'use strict';
// Offline synthetic transport only. No network, headers, or Loon API changes.
const z=require('node:zlib');
const text=require('./binary-text.js');
const proto=require('./wire-proto.js');
const {decodeObserved}=require('./compression-pipeline.cjs');
const encoders={gzip:z.gzipSync,deflate:z.deflateSync,br:z.brotliCompressSync};
function processDemo(input,evidence){
 const original=(reason)=>({changed:false,body:input,reason});
 try{
  // An explicit, independently supplied schema label is required for this lab.
  if(typeof input!=='string'||!evidence||evidence.schema!=='phase19-demo-display-v1'||evidence.representation!=='base64-wire')return original('scope');
  const wire=Buffer.from(text.decodeBase64(input));
  if(wire.length>262144)return original('wire-limit');
  const out=decodeObserved(wire,{representation:'wire',contentEncoding:evidence.contentEncoding},{maxInputBytes:262144,maxDecodedBytes:262144,maxTotalDecodedBytes:524288,maxLayers:3});
  let plain,codings;
  if(out.status==='decoded'){plain=out.body;codings=out.encodings;}
  else if(evidence.contentEncoding==='identity'&&out.body===wire&&out.reason==='identity'){plain=wire;codings=[];}
  else return original('decode-unconfirmed');
  const edit=proto.removeDemoPromo(new Uint8Array(plain));
  if(!edit.ok||!edit.changed)return original(edit.ok?'no-target':'protocol-unconfirmed');
  let result=Buffer.from(edit.bytes);
  for(const coding of codings){
   if(!Object.hasOwn(encoders,coding))return original('coding');
   result=encoders[coding](result);
   if(result.length>262144)return original('output-limit');
  }
  // Only replace the explicitly modeled application Base64 field.
  return {changed:true,body:text.encodeBase64(result),removed:edit.removed};
 }catch{return original('exception');}
}
module.exports={processDemo};
