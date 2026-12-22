'use strict';
const assert=require('node:assert/strict');
const {setTimeout:sleep}=require('node:timers/promises');
const {resolve}=require('node:path');
const {applyAsync,expectedManifestDigest}=require(resolve(process.argv[2]));
const REPORT=[];
async function test(name,f){try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
const ad={kind:'demo-promo',placement:'lab-paid',pinned:false,essential:false,id:'promoted'};
const approved={kind:'story',placement:'lab-paid',pinned:false,essential:false,id:'reader'};
const raw=Buffer.from(JSON.stringify({cards:[ad,approved],side:{cards:[approved]},unknown:{x:'保留🙂'}}));
function input(over={}){return {url:'https://display.example/lab/feed',method:'GET',status:200,mediaType:'application/json',encoding:'identity',bytes:raw,writer:'sole-verified',...over};}
function config(over={}){return {snapshot:'{"version":2,"remoteRevision":0,"local":{},"remote":{}}',generation:8,expectedGeneration:8,manifestDigest:expectedManifestDigest(),bodyRewrite:false,...over};}
function preserved(x,orig=raw){assert.equal(x.changed,false,x.reason);assert.equal(x.removed,0);assert.equal(x.bytes,orig);}
(async()=>{
 await test('timeout settles with exact wire, late callback cannot turn it into a write',async()=>{
  const frozenSource=Buffer.from(raw);
  const x=await applyAsync(input(),config(),{delayMs:65,deadlineMs:7});
  preserved(x);await sleep(85);
  preserved(x);assert.deepEqual(raw,frozenSource);
 });
 await test('generation changes while transport pending; concurrent same-wire valid job unaffected',async()=>{
  let live=8,reads=0;
  const stale=applyAsync(input(),config(),{delayMs:65,deadlineMs:500,readGeneration(){reads++;return live;}});
  const clean=applyAsync(input(),config(),{delayMs:2,deadlineMs:500,readGeneration(){return 8;}});
  await sleep(10);live=9;
  const [x,g]=await Promise.all([stale,clean]);preserved(x);assert(reads>0);
  assert.equal(g.changed,true,g.reason);assert.equal(g.removed,1);
  assert.deepEqual(JSON.parse(g.bytes.toString()).cards,[approved]);
  assert.deepEqual(JSON.parse(raw.toString()).cards,[ad,approved]);
 });
 await test('invalid config generation/options and failed live dependency never produce rejected promises',async()=>{
  for(const c of [config({generation:-1}),config({generation:'8'}),config({expectedGeneration:9})])preserved(await applyAsync(input(),c));
  for(const options of [{deadlineMs:-1},{delayMs:'zero'},{readGeneration:'invalid'},null]){
   preserved(await applyAsync(input(),config(),options));
  }
  preserved(await applyAsync(input(),config(),{delayMs:0,readGeneration(){throw Error('fixture dependency');}}));
 });
 await test('valid asynchronous result is accepted once, stable after duplicate callback opportunity',async()=>{
  let observed=0;
  const p=applyAsync(input(),config(),{delayMs:3,deadlineMs:500}).then(x=>{observed++;return x;});
  const x=await p;assert.equal(x.changed,true,x.reason);assert.equal(x.removed,1);
  const initial=Buffer.from(x.bytes);await sleep(24);
  assert.equal(observed,1);assert.deepEqual(x.bytes,initial);assert.deepEqual(JSON.parse(x.bytes.toString()).cards,[approved]);
 });
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
