'use strict';
const {performance}=require('node:perf_hooks'),assert=require('node:assert/strict');
const proto=require('./wire-proto.js'),text=require('./binary-text.js');
const out=[];
function measure(name,n,fn){let times=[],fail=0;for(let i=0;i<5;i++)fn();for(let i=0;i<n;i++){let t=performance.now();try{fn();}catch{fail++;}times.push(performance.now()-t);}times.sort((a,b)=>a-b);let q=p=>+times[Math.ceil(times.length*p)-1].toFixed(3);out.push({name,n,fail,p50ms:q(.5),p95ms:q(.95),p99ms:q(.99),processPeakRSSKiB:process.resourceUsage().maxRSS});}
function vari(n){var a=[];do{let x=n%128;n=Math.floor(n/128);a.push(x+(n?128:0));}while(n);return Buffer.from(a);}
function ld(no,body){return Buffer.concat([vari(no*8+2),vari(body.length),body]);}
const opaque=ld(40,Buffer.alloc(150000,0x5a));
const normal=ld(4,Buffer.from([8,2,24,7])),promo=ld(4,Buffer.from([8,1,24,8]));
const parts=[opaque],expected=[opaque];for(let i=0;i<500;i++){let b=i%7===0?promo:normal;parts.push(b);if(b===normal)expected.push(b);}
const wire=Buffer.concat(parts),want=Buffer.concat(expected),input=new Uint8Array(wire);
const chars='文A😀'.repeat(131000),textBytes=Buffer.from(chars),b64=textBytes.toString('base64');
assert(textBytes.length<=1048576);
measure('proto known synthetic display '+wire.length+' B',200,()=>{const r=proto.removeDemoPromo(input);assert(r.ok&&r.changed);assert.deepEqual(Buffer.from(r.bytes),want);});
measure('invalid oversized proto exact passthrough',200,()=>{const r=proto.removeDemoPromo(new Uint8Array(262145));assert(!r.ok&&!r.changed&&r.bytes.length===262145);});
measure('UTF8 encode/decode '+textBytes.length+' B',40,()=>{assert.deepEqual(Buffer.from(text.encodeUTF8(chars)),textBytes);assert.equal(text.decodeUTF8(textBytes),chars);});
measure('Base64 encode/decode '+textBytes.length+' B',40,()=>{assert.equal(text.encodeBase64(textBytes),b64);assert.deepEqual(Buffer.from(text.decodeBase64(b64)),textBytes);});
console.log(JSON.stringify({node:process.version,v8:process.versions.v8,arch:process.arch,platform:process.platform,synthetic:true,results:out},null,2));
