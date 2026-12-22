'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const z=require('node:zlib');
const {transformEnvelope,fixtureConfig}=require(resolve(process.argv[2]));
const REPORT=[];
const t=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const ad='{"kind":"demo-promo","placement":"lab-paid","pinned":false,"essential":false}';
const story='{"kind":"news","long":123456789012345678901234567890,"pow":1e400,"minus":-0,"opaque":"\\u263A"}';
const candidate='{"kind":"demo-promo","placement":"lab-paid","pinned":false,"essential":true,"notes":"retain"}';
const b=fixtureConfig(),o=fixtureConfig({engine:'optimized'});
function body(main=[ad,story],side=[candidate,ad]){
 return Buffer.from(' \n {"meta":{"numeric":3.400},"cards":['+main.join(', \n')+'],"side":{"cards":['+side.join(' , ')+']},"other":{"cards":['+ad+']}} \n','utf8');
}
function input(wire,coding=null){
 const headers=[['Content-Type','application/json'],['Content-Length',String(wire.length)],['Vary','Accept-Encoding']];
 if(coding)headers.push(['Content-Encoding',coding]);
 return {url:'https://display.example/lab/feed',method:'GET',status:200,requestHeaders:[],headers,body:wire,complete:true,representation:'entity-coded',writer:'sole-verified'};
}
function same(r,x){assert.equal(r.changed,false,r.reason);assert.equal(r.removed,0);assert.equal(r.body,x.body);assert.equal(r.headers,x.headers);}
function proof(x,expected){
 const baseline=transformEnvelope(x,b),optimized=transformEnvelope(x,o);
 assert.equal(baseline.changed,expected,baseline.reason);
 assert.equal(optimized.changed,expected,optimized.reason);
 assert.equal(optimized.removed,baseline.removed);
 assert.deepEqual(optimized.body,baseline.body);assert.deepEqual(optimized.headers,baseline.headers);
 if(!expected){same(baseline,x);same(optimized,x);}
 else{assert.notEqual(baseline.body,x.body);assert.notEqual(optimized.body,x.body);}
 return optimized;
}
t('baseline and optimized yield same precise envelope for varying retained lexemes and stacked coding',()=>{
 const source=body([ad,story,ad,candidate], [candidate,ad,story]);
 const out=proof(input(source),true);
 for(const lexeme of ['123456789012345678901234567890','1e400','-0','\\u263A','"meta":{"numeric":3.400}'])
  assert(out.body.toString().includes(lexeme));
 assert.equal(out.removed,3);
 const zipped=z.deflateSync(z.brotliCompressSync(source));
 const compressed=proof(input(zipped,'br, deflate'),true);
 assert.deepEqual(z.brotliDecompressSync(z.inflateSync(compressed.body)),out.body);
});
t('matching engine-specific manifest is necessary; swapped or unknown engine fails open',()=>{
 assert.equal(typeof o.manifestDigest,'string');assert.equal(typeof b.manifestDigest,'string');assert.notEqual(o.manifestDigest,b.manifestDigest);
 const x=input(body());
 proof(x,true);
 for(const c of [
  {...o,manifestDigest:b.manifestDigest},{...b,manifestDigest:o.manifestDigest},{...o,engine:'unknown-release-channel'},
  {...o,manifestDigest:'f'.repeat(64)},
 ])same(transformEnvelope(x,c),x);
});
t('whole-transaction invalid side and raw no-hit give identical fallback reference preservation',()=>{
 for(const raw of [
  body([ad,story],[ad]),
  body([story],[candidate]),
  Buffer.from(body().toString().replace('"numeric":3.400','"numeric":3.400,"n\\u0075meric":1')),
 ])proof(input(raw),false);
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
