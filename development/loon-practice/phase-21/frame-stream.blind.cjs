'use strict';
const assert=require('node:assert/strict');
const {Readable}=require('node:stream');
const {resolve}=require('node:path');
const {collectFrames}=require(resolve(process.argv[2]));
const REPORT=[];
function result(p){return Promise.resolve(p);}
function raw(...args){return Buffer.concat(args.map(x=>Buffer.isBuffer(x)?x:Buffer.from(x)));}
function each(a){return Array.from(a,b=>Buffer.from([b]));}
function segment(payload){return raw(payload.length.toString(16)+'\r\n',payload,'\r\n');}
function chunked(...frames){return raw(...frames.map(segment),'0\r\n\r\n');}
function gframe(payload,flag=0){const h=Buffer.alloc(5);h[0]=flag;h.writeUInt32BE(payload.length,1);return raw(h,payload);}
const block=()=>{let resolve;const p=new Promise(r=>{resolve=r;});return {p,resolve};};
async function flush(){for(let i=0;i<12;i++)await Promise.resolve();}
function byteLength(parts){return parts.reduce((a,x)=>a+x.length,0);}
function packets(parts){return {async *[Symbol.asyncIterator](){for(const part of parts)yield part;}};}
async function ok(kind,parts,expect,limits){
 const got=await result(collectFrames(packets(parts),{kind,expectedBytes:byteLength(parts),...limits}));
 assert.equal(got.status,'ok',JSON.stringify({kind,reason:got.reason}));
 assert.deepEqual(got.frames,expect);return got;
}
async function unchanged(kind,parts,limits){
 const got=await result(collectFrames(packets(parts),{kind,expectedBytes:byteLength(parts),...limits}));
 assert.equal(got.status,'unchanged',JSON.stringify({kind,reason:got.reason}));
 assert.deepEqual(got.original,parts);assert(!Object.hasOwn(got,'frames'));return got;
}
function unavailable(got){assert.equal(got.status,'unavailable');assert(!Object.hasOwn(got,'frames'));assert(!Object.hasOwn(got,'original'));}
async function test(name,f){try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
const data=Buffer.from('🙂中\t\0\r\n','utf8'),binary=Buffer.from([255,128,0,13,10,0,1]),empty=Buffer.alloc(0);
const watchdog=setTimeout(()=>{console.error('blind suite unresolved');process.exit(1);},5000);
(async()=>{
 await test('strict chunked any single cut and byte increments: payload CRLF/UTF8 opaque',async()=>{
  const body=chunked(data,binary);
  await ok('chunked',each(body),[data,binary]);
  for(let i=1;i<body.length;i++)await ok('chunked',[body.subarray(0,i),body.subarray(i)],[data,binary]);
  await ok('chunked',[Buffer.from('0\r\n\r\n')],[]);
 });
 await test('gRPC 5-byte header cuts, zero-size frame, and opaque binary',async()=>{
  const body=raw(gframe(empty),gframe(data),gframe(binary));
  await ok('grpc',each(body),[empty,data,binary]);
  for(let i=1;i<body.length;i++)await ok('grpc',[body.subarray(0,i),body.subarray(i)],[empty,data,binary]);
 });
 await test('interrupted/unsupported chunk framing original including boundaries; no partial earlier frame',async()=>{
  const valid=chunked(data);
  for(let i=0;i<valid.length;i++)await unchanged('chunked',each(valid.subarray(0,i)));
  for(const suffix of ['1\r\nA\n0\r\n\r\n','1\r\nA\r\n0\r\n\n','2\r\nA\r\n','G\r\nA\r\n0\r\n\r\n','1;lab=x\r\nA\r\n0\r\n\r\n','0\r\ntrace: demo\r\n\r\n','0\r\n\r\nextra']){
   const orig=[segment(data),Buffer.from(suffix)];await unchanged('chunked',orig);
  }
 });
 await test('incomplete/unknown gRPC frame with valid earlier frame neither drops nor publishes earlier frame',async()=>{
  const expectedPrefix=gframe(data), second=gframe(binary);
  for(let n=1;n<second.length;n++)await unchanged('grpc',[expectedPrefix,...each(second.subarray(0,n))]);
  for(const f of [1,2,128,255])await unchanged('grpc',[expectedPrefix,gframe(binary,f)]);
 });
 await test('exact equal/tighter byte, chunk, frame-count and frame-payload bounds',async()=>{
  for(const kind of ['chunked','grpc']){
   const body=kind==='chunked'?chunked(data,binary):raw(gframe(data),gframe(binary));
   const parts=[body.subarray(0,3),body.subarray(3)];
   const max=Math.max(data.length,binary.length);
   const equal={maxBytes:body.length,maxChunks:2,maxFrames:2,maxFrameBytes:max};
   await ok(kind,parts,[data,binary],equal);
   await unchanged(kind,parts,{...equal,maxFrames:1});
   await unchanged(kind,parts,{...equal,maxFrameBytes:max-1});
   unavailable(await collectFrames(packets(parts),{kind,expectedBytes:body.length,...equal,maxBytes:body.length-1}));
   unavailable(await collectFrames(packets(parts),{kind,expectedBytes:body.length,...equal,maxChunks:1}));
  }
 });
 await test('no early completion and never multiple outstanding next() pulls',async()=>{
  const gate=block(),body=chunked(data),state={pulls:0,active:0,peak:0};
  const source={
   [Symbol.asyncIterator](){return this;},
   async next(){
    state.active++;state.peak=Math.max(state.peak,state.active);
    try{const step=state.pulls++;if(!step)return {done:false,value:body};await gate.p;return {done:true};}
    finally{state.active--;}
   },
  };
  let published=false;const p=collectFrames(source,{kind:'chunked',expectedBytes:body.length}).then(x=>{published=true;return x;});
  await flush();assert.equal(published,false);assert.equal(state.pulls,2);assert.equal(state.peak,1);
  gate.resolve();const final=await p;assert.equal(final.status,'ok');assert.deepEqual(final.frames,[data]);
 });
 await test('raw over-cap closes source without later pull; source errors never return partial replay',async()=>{
  let pulls=0,returned=0;const body=gframe(data);
  const unbounded={
   [Symbol.asyncIterator](){return this;},
   async next(){pulls++;return pulls>4?{done:true}:{done:false,value:body};},
   async return(){returned++;return {done:true};},
  };
  unavailable(await collectFrames(unbounded,{kind:'grpc',expectedBytes:body.length*4,maxChunks:2}));
  assert.equal(pulls,3);assert.equal(returned,1);
  const broken={async *[Symbol.asyncIterator](){yield body;throw new Error('fixture aborted');}};
  unavailable(await collectFrames(broken,{kind:'grpc',expectedBytes:body.length}));
 });
 await test('Node Readable success and abort cleanup on raw budget',async()=>{
  const body=gframe(data);const good=Readable.from(each(body));
  const a=await collectFrames(good,{kind:'grpc',expectedBytes:body.length});assert.equal(a.status,'ok');assert.deepEqual(a.frames,[data]);
  let finalized=false;
  const tooLarge=Readable.from((function*(){try{for(let i=0;i<4;i++)yield body;}finally{finalized=true;}})(),{highWaterMark:1});
  unavailable(await collectFrames(tooLarge,{kind:'grpc',expectedBytes:body.length-1,maxBytes:body.length-1}));
  assert(tooLarge.destroyed);await flush();assert(finalized);
 });
 await test('preflight evidence required; short or unexpected EOF cannot replay an incomplete original',async()=>{
  let pulls=0;
  const body=gframe(data);
  const counter={async *[Symbol.asyncIterator](){pulls++;yield body;}};
  unavailable(await collectFrames(counter,{kind:'grpc'}));
  unavailable(await collectFrames(counter,{kind:'grpc',expectedBytes:body.length,maxBytes:body.length-1}));
  assert.equal(pulls,0);
  unavailable(await collectFrames(counter,{kind:'grpc',expectedBytes:body.length+1}));assert.equal(pulls,1);
  await ok('grpc',[],[]);
  await ok('chunked',[Buffer.from('00\r\n\r\n')],[]);
 });
 await test('raw cap cancellation settles without waiting for stalled return',async()=>{
  const gate=block(),body=gframe(data);let returned=0,pulls=0;
  const source={
   [Symbol.asyncIterator](){return this;},
   async next(){pulls++;return {done:false,value:body};},
   async return(){returned++;await gate.p;return {done:true};},
  };
  try{
   const outcome=await Promise.race([
    collectFrames(source,{kind:'grpc',expectedBytes:body.length,maxChunks:1}),
    new Promise(resolve=>setTimeout(resolve,150,{status:'incorrectly-waiting'})),
   ]);
   unavailable(outcome);assert(returned===1);assert(pulls<=2);
  }finally{gate.resolve();}
 });
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>clearTimeout(watchdog));
