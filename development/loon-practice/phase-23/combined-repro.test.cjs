'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{performance}=require('node:perf_hooks');
const {minimizeAndVerify}=require('./repro-lab.cjs'),{createAuditLedger,serializeAuditFixture}=require('./audit-ledger.cjs');
const base=process.env.PREVIOUS_PHASES||path.resolve(__dirname,'..');
const T=require(path.join(base,'phase-19','binary-text.js')),P=require(path.join(base,'phase-19','wire-proto.js')),F=require(path.join(base,'phase-21','stream-framer.js')),L=require(path.join(base,'phase-20','async-lifecycle.js'));
const {diagnose}=require(path.join(base,'phase-22','diagnose.cjs'));
function side(body){const url='https://demo.test/lab/feed';return {har:JSON.stringify({log:{entries:[{request:{url,method:'GET'},response:{status:200}}]}}),routeOptions:{routes:[{id:'main',host:'demo.test',path:'/lab/feed',method:'GET',kind:'script',enabled:true}],expected:'main'},shape:{samples:[body],meta:{route:'feed',version:'demo-v1'}},status:200};}
function fixture(){
 const data={items:[{id:'n1',kind:'ordinary'},{id:'n2',kind:'ordinary'}],cursor:'fixture'};
 const bytes=T.decodeBase64(T.encodeBase64(T.encodeUTF8(JSON.stringify(data)+'\r\n')));
 const f=F.create('ndjson');for(let i=0;i<bytes.length;i++)assert(f.push(i,bytes.subarray(i,i+1)));
 const q=f.finish(bytes);assert(q.ok&&!q.changed&&q.bytes===bytes);
 return JSON.parse(T.decodeUTF8(q.bytes));
}
test('synthetic two-component interaction, prior wire/text/framing and differential normal evidence',()=>{
 const body=fixture(),ledger=createAuditLedger({capacity:16});
 const chosen=['plug-a','plug-b','plug-c','plug-d','plug-e'];
 const oracle=(items)=>{
  const start=performance.now();const binary=new Uint8Array([0x22,0x02,0x08,0x02]);const v=P.inspect(binary);assert(v.ok);
  const bad=items.includes('plug-b')&&items.includes('plug-e');
  const after=bad?{...body,items:body.items.slice(1)}:body;
  const d=diagnose({old:side(body),new:side(after),protection:{before:body,after,path:['items'],idKey:'id',normalIds:['n1','n2']}});
  ledger.append({label:'demo-01',stage:'inspect',outcome:d.ok?'ok':'invalid',count:1,elapsedMs:Math.floor(performance.now()-start)});
  return !d.ok?'unknown':d.protection.ok?'pass':'fail';
 };
 const x=minimizeAndVerify(chosen,oracle,{reducerOptions:{maxCalls:512,repeats:2,maxFaults:3}});
 assert.equal(x.status,'verified-in-model');assert.deepEqual(x.fixture[0].orderedItems,['plug-b','plug-e']);assert.equal(x.fixture[0].oneMinimal,true);assert.equal(x.evidence.causal[0].kind,'combination');
 assert.equal(body.items.length,2);assert(ledger.stats().size<=16);assert(!JSON.stringify(ledger.snapshot()).includes('n1'));
});
test('uncertain or masked oracle does not create fixture',()=>{
 const x=minimizeAndVerify(['a','b'],()=> 'unknown');assert.equal(x.status,'inconclusive');assert(!x.fixture);
 const y=minimizeAndVerify(['a','b'],xs=>xs.length===1?'fail':'pass');assert.equal(y.status,'not-reproduced');
});
test('budget exhaustion at additional reversal controls excludes output fixture',()=>{
 const x=minimizeAndVerify(['a','b','c'],xs=>xs.includes('b')?'fail':'pass',{maxExtraCalls:3});assert.equal(x.status,'inconclusive');assert.deepEqual(x.fixture,[]);
});
test('privacy guard does not retain raw request/body even on malformed event',()=>{
 const x=serializeAuditFixture([{label:'demo-01',stage:'ingest',outcome:'ok',count:1,elapsedMs:7,body:'synthetic secret'}]);assert.equal(x.status,'rejected');assert(!JSON.stringify(x).includes('synthetic secret'));
});
test('prior lifecycle prevents stale diagnostic result during generation change',async()=>{
 let gen=1,reply;const original={status:'untouched'};
 const scheduler={now:()=>performance.now(),set:(ms,fn)=>setTimeout(fn,Math.ceil(ms)+2),clear:clearTimeout};
 const p=new Promise(resolve=>L.start({original,generation:gen,readGeneration:()=>gen,deadlineMs:100,scheduler,transport(a,cb){reply=cb;},complete:resolve}));
 const r=minimizeAndVerify(['a','b'],xs=>xs.includes('a')?'fail':'pass');gen=2;reply(null,{kind:'replace',value:r});const out=await p;assert.equal(out.kind,'original');assert.equal(out.value,original);
});
