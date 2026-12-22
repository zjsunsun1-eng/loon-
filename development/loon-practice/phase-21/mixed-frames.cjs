'use strict';
// Diagnostic whole-body lab only. The input string is independently retained by caller.
// No live streams, URLs, requests, headers, trailers or private traffic.
const path=require('node:path'),{Readable}=require('node:stream'),z=require('node:zlib');
const base=process.env.PREVIOUS_PHASES||path.resolve(__dirname,'..');
const text=require(path.join(base,'phase-19','binary-text.js'));
const proto=require(path.join(base,'phase-19','wire-proto.js'));
const {decodeObserved}=require(path.join(base,'phase-19','compression-pipeline.cjs'));
const lifecycle=require(path.join(base,'phase-20','async-lifecycle.js'));
const framer=require('./stream-framer.js'),{collectFrames}=require('./frame-stream.cjs');
const encoders={gzip:z.gzipSync,deflate:z.deflateSync,br:z.brotliCompressSync};
const LIMIT=262144;
function slices(v,step){let a=[];for(let i=0;i<v.length;i+=step)a.push(v.subarray(i,Math.min(v.length,i+step)));return a;}
function grpc(payload){const h=Buffer.alloc(5);h.writeUInt32BE(payload.length,1);return Buffer.concat([h,payload]);}
async function processComplete(input,evidence,step=256){
 const no=reason=>({changed:false,body:input,reason});
 try{
  if(typeof input!=='string'||!evidence||evidence.representation!=='base64-wire'||evidence.complete!==true||!['sse','ndjson','grpc'].includes(evidence.kind)||evidence.schema!=='phase21-demo-'+evidence.kind+'-v1'||!Number.isInteger(step)||step<1||step>65536)return no('scope');
  const wire=Buffer.from(text.decodeBase64(input));
  if(wire.length>LIMIT)return no('wire-limit');
  const d=decodeObserved(wire,{representation:'wire',contentEncoding:evidence.contentEncoding},{maxInputBytes:LIMIT,maxDecodedBytes:LIMIT,maxTotalDecodedBytes:2*LIMIT,maxLayers:3});
  let plain,codings;
  if(d.status==='decoded'){plain=d.body;codings=d.encodings;}
  else if(d.body===wire&&d.reason==='identity'&&evidence.contentEncoding==='identity'){plain=wire;codings=[];}
  else return no('encoding-unconfirmed');
  const pieces=slices(plain,step);if(pieces.length>2048)return no('chunk-limit');
  let edited,removed=0;
  if(evidence.kind==='grpc'){
   const r=await collectFrames(Readable.from(pieces),{kind:'grpc',expectedBytes:plain.length,maxBytes:LIMIT,maxChunks:2048,maxFrames:1024,maxFrameBytes:LIMIT});
   if(r.status!=='ok')return no('framing-unconfirmed');
   const out=[];
   for(const payload of r.frames){
    const x=proto.removeDemoPromo(new Uint8Array(payload));
    if(!x.ok)return no('schema-unconfirmed');
    removed+=x.removed||0;out.push(grpc(Buffer.from(x.bytes)));
   }
   if(!removed)return no('no-target');edited=Buffer.concat(out);
  }else{
   const f=framer.create(evidence.kind);
   for(let i=0;i<pieces.length;i++)if(!f.push(i,pieces[i]))return no('framing-unconfirmed');
   const x=f.finish(plain);if(!x.ok||!x.changed)return no(x.ok?'no-target':'framing-unconfirmed');
   removed=x.removed;edited=Buffer.from(x.bytes);
  }
  for(const coding of codings){
   if(!Object.hasOwn(encoders,coding))return no('encoding-unconfirmed');
   edited=encoders[coding](edited);if(edited.length>LIMIT)return no('output-limit');
  }
  return {changed:true,body:text.encodeBase64(edited),removed};
 }catch{return no('exception');}
}
function guarded(input,evidence,options){
 return new Promise(resolve=>{
  // Scheduler injected by test; original body only delivered as semantic fallback.
  lifecycle.start({original:input,generation:options.generation,readGeneration:options.readGeneration,deadlineMs:options.deadlineMs,
   scheduler:options.scheduler,maxAttempts:1,
   transport(attempt,reply){let discarded=false;
    processComplete(input,evidence,options.step).then(r=>{if(!discarded)reply(null,r.changed?{kind:'replace',value:r.body}:{kind:'noop'});},e=>{if(!discarded)reply(e);});
    return ()=>{discarded=true;};
   },complete:resolve});
 });
}
module.exports={processComplete,guarded};
