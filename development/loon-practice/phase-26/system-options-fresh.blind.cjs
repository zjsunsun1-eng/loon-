'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {applyAsync,expectedManifestDigest}=require(resolve(process.argv[2]));
const REPORT=[];
const x={url:'https://display.example/lab/feed',method:'GET',status:200,mediaType:'application/json',encoding:'identity',writer:'sole-verified',bytes:Buffer.from('{"cards":[{"kind":"demo-promo","placement":"lab-paid","pinned":false,"essential":false},1],"side":{"cards":[]}}')};
const c={snapshot:'{"version":2,"remoteRevision":0,"local":{},"remote":{}}',generation:5,expectedGeneration:5,manifestDigest:expectedManifestDigest(),bodyRewrite:false};
const preserve=r=>{assert.equal(r.changed,false,r.reason);assert.equal(r.bytes,x.bytes);assert.equal(r.removed,0);};
async function test(name,f){try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
(async()=>{
 await test('noninteger, out-of-range and coercible delays cannot reach Node timer normalization',async()=>{
  for(const delayMs of [-1,Infinity,NaN,2.1,60001,Number.MAX_SAFE_INTEGER,'3',false,null])
   preserve(await applyAsync(x,c,{delayMs}));
  preserve(await applyAsync(x,c,{delayMs:0,deadlineMs:0}));
  const good=await applyAsync(x,c,{delayMs:0,deadlineMs:60000});
  assert.equal(good.changed,true,good.reason);assert.equal(good.removed,1);
 });
 await test('closed own-option record rejects unknown and inherited data, and never evaluates getters',async()=>{
  let getters=0;
  const protectedOption=(key)=>Object.defineProperty({},key,{enumerable:true,get(){getters++;return 0;}});
  for(const o of [{typo:5},{[Symbol('foreign')]:1},Object.create({delayMs:0}),new Date(0),protectedOption('delayMs'),protectedOption('readGeneration'),{readGeneration:null}]){
   preserve(await applyAsync(x,c,o));
  }
  assert.equal(getters,0);
 });
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
