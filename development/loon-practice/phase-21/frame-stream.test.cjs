'use strict';
const T=require('node:test'), A=require('node:assert/strict'),{Readable}=require('node:stream');
const {collectFrames}=require('./frame-stream.cjs');
const b=Buffer.from.bind(Buffer);
const grpc=(payload,flag=0)=>{const h=Buffer.alloc(5);h[0]=flag;h.writeUInt32BE(payload.length,1);return Buffer.concat([h,payload]);};
async function *gen(parts){ yield*parts; }
function read(parts,kind,o={}){return collectFrames(gen(parts),{kind,expectedBytes:parts.reduce((s,v)=>s+v.length,0),...o});}
T('all two-way splits of minimal chunked example',async()=>{
 const body=b('3\r\ncat\r\n2\r\nHi\r\n00\r\n\r\n');
 for(let i=0;i<=body.length;i++)A.deepEqual(await read([body.subarray(0,i),body.subarray(i)],'chunked'),{status:'ok',frames:[b('cat'),b('Hi')]});
});
T('one-byte gRPC split via real Node Readable, empty message included',async()=>{
 const wire=Buffer.concat([grpc(b('abc')),grpc(b('')),grpc(b([0,255]))]);
 const source=Readable.from([...wire].map(x=>b([x])),{highWaterMark:2});
 A.deepEqual(await collectFrames(source,{kind:'grpc',expectedBytes:wire.length}),{status:'ok',frames:[b('abc'),b(''),b([0,255])]});
});
T('incomplete or unsupported chunked emits full copies only', async()=>{
 for(const raw of ['1\r\na\r\n','1\r\na\r','1\r\na!\n0\r\n\r\n','1;x=y\r\na\r\n0\r\n\r\n','0\r\nx: y\r\n\r\n','0\r\n\r\njunk','g\r\n','']){
  const wire=b(raw), parts=[wire.subarray(0,2),wire.subarray(2)];
  const r=await read(parts,'chunked');
  A.equal(r.status,'unchanged');A.deepEqual(r.original,parts);A.notEqual(r.original[0],parts[0]);A.equal('frames' in r,false);
 }
});
T('gRPC unsupported flag, short frames and huge declared frame return all original',async()=>{
 for(const tail of [grpc(b('unproved'),1),grpc(b('reserved'),128),b([0]),b([0,255,255,255,255]),b([0,0,0,0,1])]){
  const parts=[grpc(b('success-prefix')),tail];
  const r=await read(parts,'grpc');
  A.equal(r.status,'unchanged');A.deepEqual(r.original,parts);A.equal('frames' in r,false);
 }
});
T('empty gRPC is a zero-message diagnostic result',async()=>A.deepEqual(await read([],'grpc'),{status:'ok',frames:[]}));
T('no preflight, excessive preflight, invalid cap consume nothing',async()=>{
 let visits=0;
 const source={async *[Symbol.asyncIterator](){visits++;yield b('x');}};
 for(const opts of [{},{expectedBytes:2,maxBytes:1},{expectedBytes:0,maxChunks:0}]){
  A.equal((await collectFrames(source,{kind:'grpc',...opts})).status,'unavailable');
 }
 A.equal(visits,0);
});
T('actual length/chunk overflow has no partial output and closes',async()=>{
 let finallyCount=0;
 async function *source(){try{yield grpc(b(''));yield b('more');}finally{finallyCount++;}}
 A.deepEqual(await collectFrames(source(),{kind:'grpc',expectedBytes:5}),{status:'unavailable',reason:'raw-limit'});
 A.deepEqual(await collectFrames(source(),{kind:'grpc',expectedBytes:9,maxChunks:1}),{status:'unavailable',reason:'raw-limit'});
 A.equal(finallyCount,2);
 A.deepEqual(await read([b([0])],'grpc',{expectedBytes:2}),{status:'unavailable',reason:'length-mismatch'});
});
T('source rejects after yielding valid frame: no partial result',async()=>{
 const source={async *[Symbol.asyncIterator](){yield grpc(b(''));throw Error('do not expose');}};
 A.deepEqual(await collectFrames(source,{kind:'grpc',expectedBytes:5}),{status:'unavailable',reason:'source-error'});
});
T('raw Buffer reused by source cannot corrupt earlier chunks',async()=>{
 const buff=b([0]);const source=async function *(){for(let i=0;i<6;i++){buff[0]=i===4?1:i===5?91:0;yield buff;}};
 A.deepEqual(await collectFrames(source(),{kind:'grpc',expectedBytes:6}),{status:'ok',frames:[b([91])]});
});
T('frame count and payload caps return bounded exact original',async()=>{
 const parts=[grpc(b('a')),grpc(b('b'))];
 for(const [p,opts] of [[parts,{maxFrames:1}],[[grpc(b('ab'))],{maxFrameBytes:1}]]){
  A.deepEqual(await read(p,'grpc',opts),{status:'unchanged',reason:'frame-limit',original:p});
 }
});
T('one pending pull; collector produces nothing before source EOF',async()=>{
 let pending=0, max=0, release, last;
 const wire=grpc(b('ok'));
 const source={ [Symbol.asyncIterator](){return this;}, async next(){
  max=Math.max(max,++pending);
  try{if(!last){last=true;return {done:false,value:wire};}
   await new Promise(r=>{release=r;});return {done:true};}
  finally{pending--;}
 }};
 let done=false;
 const task=collectFrames(source,{kind:'grpc',expectedBytes:wire.length}).then(r=>{done=true;return r;});
 await new Promise(setImmediate);
 A.equal(max,1);A.equal(done,false);release();
 A.deepEqual(await task,{status:'ok',frames:[b('ok')]});A.equal(pending,0);
});
T('on over-cap, non-settling source cleanup does not hang collector',async()=>{
 let closed=0;
 const source={[Symbol.asyncIterator](){return this;},async next(){return {value:b('abc')};},return(){closed++;return new Promise(()=>{});}};
 A.deepEqual(await collectFrames(source,{kind:'grpc',expectedBytes:1}),{status:'unavailable',reason:'raw-limit'});
 A.equal(closed,1);
});
T('collection deadline abandons stalled pull and requests one asynchronous close',async()=>{
 let pulled=0,closed=0;
 const source={[Symbol.asyncIterator](){return this;},next(){pulled++;return new Promise(()=>{});},return(){closed++;return new Promise(()=>{});}};
 const r=await collectFrames(source,{kind:'grpc',expectedBytes:0,timeoutMs:15});
 A.deepEqual(r,{status:'unavailable',reason:'timeout'});A.equal(pulled,1);A.equal(closed,1);
});
