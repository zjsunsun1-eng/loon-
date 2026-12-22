'use strict';
const assert=require('node:assert/strict');
const z=require('node:zlib');
const {resolve}=require('node:path');
const {apply,expectedManifestDigest}=require(resolve(process.argv[2]));
const REPORT=[];
const t=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const URL='https://display.example/lab/feed';
const SNAP=(local={},version=2)=>JSON.stringify({version,remoteRevision:0,local,remote:{}});
const conf=(over={})=>({snapshot:SNAP(),generation:17,expectedGeneration:17,manifestDigest:expectedManifestDigest(),bodyRewrite:false,...over});
const req=(bytes,over={})=>({url:URL,method:'GET',status:200,mediaType:'application/json',encoding:'identity',bytes,writer:'sole-verified',...over});
const ad='{"kind":"demo-promo","placement":"lab-paid","pinned":false,"essential":false,"id":"remove"}';
const old='{"kind":"story","id":9223372036854775807,"n":-0,"ratio":3.00,"u":"\\u263A","unknown":[1e400,4,0]}';
const locked='{"kind":"demo-promo","placement":"lab-paid","pinned":false,"essential":true,"id":"keep"}';
const look='{"kind":"demo-promo","placement":"lab-paid","pinned":"false","essential":false,"id":"string-protect"}';
const ordinary='{"kind":"story","placement":"lab-paid","pinned":false,"essential":false,"id":"keep-lookalike"}';
const rootLead=' \n {"above":{"exact":4.1000e+12},"cards":[ ';
const rootMiddle=' ],"side":{"list":[0,"🙂"],"cards": [ ';
const rootTail=' ],"edge":{"u":"\\u263A","safe":true}},"bottom":{"cards":['+ad+']}} \n ';
const doc=(feed=[ad,old,locked,look],side=[ordinary,ad])=>rootLead+feed.join(', \n ')+rootMiddle+side.join(', \n ')+rootTail;
function same(input,config){const x=apply(input,config);assert.equal(x.changed,false,x.reason);assert.equal(x.bytes,input.bytes);assert.equal(x.removed,0);return x;}
function yes(input,config,removed){const before=Buffer.from(input.bytes);const x=apply(input,config);assert.equal(x.changed,true,x.reason);assert.notEqual(x.bytes,input.bytes);assert.equal(x.removed,removed);assert.deepEqual(input.bytes,before);return x.bytes;}
t('default settings remove both scopes atomically and preserve protected exact field bytes',()=>{
 const text=doc(),input=req(Buffer.from(text)),out=yes(input,conf(),2).toString('utf8');
 assert(out.startsWith(rootLead));assert(out.includes(rootMiddle));assert(out.endsWith(rootTail));
 assert(out.includes(old));assert(out.includes(locked));assert(out.includes(look));
 assert.deepEqual(JSON.parse(out).cards,[old,locked,look].map(x=>JSON.parse(x)));
 assert.deepEqual(JSON.parse(out).side.cards,[ordinary].map(x=>JSON.parse(x)));
 same(req(Buffer.from(out)),conf());
});
t('independent explicit false overrides defaults; absent malformed disabled target not required',()=>{
 const input=req(Buffer.from(doc()));
 const chFeed=yes(input,conf({snapshot:SNAP({'display.side':false})}),1).toString();
 const chSide=yes(input,conf({snapshot:SNAP({'display.feed':false})}),1).toString();
 assert(JSON.parse(chFeed).side.cards.some(x=>x.id==='remove'));assert(!JSON.parse(chFeed).cards.some(x=>x.id==='remove'));
 assert(JSON.parse(chSide).cards.some(x=>x.id==='remove'));assert(!JSON.parse(chSide).side.cards.some(x=>x.id==='remove'));
 same(input,conf({snapshot:SNAP({'display.side':false,'display.feed':false})}));
 const missing=req(Buffer.from('{"cards":['+ad+','+old+'],"side":{"cards":{}}}'));
 same(missing,conf());
 assert.deepEqual(JSON.parse(yes(missing,conf({snapshot:SNAP({'display.side':false})}),1).toString()).side.cards,{});
});
t('later all-removal aborts earlier valid change; no-hit or disabled later target allows commit',()=>{
 const input=req(Buffer.from(doc([ad,old],[ad,ad])));
 same(input,conf());
 const out=yes(input,conf({snapshot:SNAP({'display.side':false})}),1);
 assert.deepEqual(JSON.parse(out.toString()).side.cards,[JSON.parse(ad),JSON.parse(ad)]);
 const empty=req(Buffer.from(doc([ad,old],[])));
 const ch=yes(empty,conf(),1);assert.deepEqual(JSON.parse(ch.toString()).side.cards,[]);
});
t('near paths and foreign methods/status/writers/rewrite/manifest/generation fail open',()=>{
 const buf=Buffer.from(doc());
 for(const input of [
  req(buf,{url:URL+'/other'}),req(buf,{url:URL+'?x=1'}),req(buf,{url:URL+'-neighbor'}),
  req(buf,{url:URL.replace('display.example','not-display.example')}),
  req(buf,{method:'POST'}),req(buf,{status:201}),req(buf,{mediaType:'text/html'}),
  req(buf,{writer:'multiple'}),req(buf,{writer:'unknown'}),req(buf,{encoding:'br'}),
 ])same(input,conf());
 for(const c of [
  conf({bodyRewrite:true}),conf({manifestDigest:'0'.repeat(64)}),
  conf({generation:16}),conf({expectedGeneration:18}),conf({snapshot:'broken'}),
  conf({snapshot:SNAP({'display.feed':'false'})}),
 ])same(req(buf),c);
});
t('gzip round-trip and exact wire fallback for corrupt/unsupported or unchanged',()=>{
 const wire=z.gzipSync(Buffer.from(doc()));const payload=req(wire,{encoding:'gzip'});
 const output=yes(payload,conf(),2);
 const dec=z.gunzipSync(output).toString('utf8');
 assert(dec.includes(old));assert.deepEqual(JSON.parse(dec).side.cards,[JSON.parse(ordinary)]);
 const corrupt=Buffer.from(wire);corrupt[corrupt.length-8]^=1;
 same(req(corrupt,{encoding:'gzip'}),conf());
 same(req(wire.subarray(0,-1),{encoding:'gzip'}),conf());
 same(payload,conf({snapshot:SNAP({'display.feed':false,'display.side':false})}));
 same(req(wire),conf());
 same(req(Buffer.from(doc()),{encoding:'gzip'}),conf());
});
t('unsafe duplicate/forbidden/malformed text returns same bytes rather than partial write',()=>{
 const base=doc();
 for(const text of [
  base.replace('"safe":true','"safe":true,"s\\u0061fe":false'),
  base.replace('"safe":true','"__pr\\u006fto__":{}'),
  base+' {}',base.slice(0,-5),
 ])same(req(Buffer.from(text)),conf());
 const broken=Buffer.concat([Buffer.from('{"cards":['+ad+','),Buffer.from([0xed,0xa0,0x80]),Buffer.from('],"side":{"cards":[]}}')]);
 same(req(broken),conf());
});
t('legacy settings migration retains explicit false with new-side enabled',()=>{
 const input=req(Buffer.from(doc()));
 const migration='{"version":1,"flags":{"feed":false,"side":true}}';
 const out=yes(input,conf({snapshot:migration}),1).toString();
 assert(JSON.parse(out).cards.some(x=>x.id==='remove'));
 assert(!JSON.parse(out).side.cards.some(x=>x.id==='remove'));
 const malformed='{"version":1,"flags":{"feed":"false","side":true}}';
 same(input,conf({snapshot:malformed}));
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
