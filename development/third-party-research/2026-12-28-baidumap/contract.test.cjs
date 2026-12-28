'use strict';
const assert=require('node:assert/strict'),z=require('node:zlib'),crypto=require('node:crypto');
// Original invented frame format, never the upstream wire format, no target/network data.
let n=0;function test(name,f){f();console.log('PASS '+name);n++}
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
function pack(parts){let offset=0;const list=parts.map(p=>{let d={name:p.name,offset,length:p.bytes.length};offset+=p.bytes.length;return d});let payload=Buffer.concat(parts.map(p=>p.bytes));let head=Buffer.from(JSON.stringify({list,checksum:digest(payload)}));let prefix=Buffer.alloc(4);prefix.writeUInt32BE(head.length);return Buffer.concat([prefix,head,payload]);}
function unpack(b){if(b.length<4)throw Error('short');let size=b.readUInt32BE(0);if(size>4096||4+size>b.length)throw Error('header size');let h=JSON.parse(b.subarray(4,4+size));let data=b.subarray(4+size);if(h.checksum!==digest(data))throw Error('checksum');if(!Array.isArray(h.list))throw Error('list');let pos=0,seen=new Set();let parts=h.list.map(d=>{if(seen.has(d.name)||!Number.isSafeInteger(d.offset)||!Number.isSafeInteger(d.length)||d.offset!==pos||d.length<0||d.offset+d.length>data.length)throw Error('bounds');seen.add(d.name);pos+=d.length;return {name:d.name,bytes:data.subarray(d.offset,pos)}});if(pos!==data.length)throw Error('trailer');return parts}
function parseSwitch(x,fallback=true){if(typeof x==='boolean')return x;if(x===undefined||x===null||x==='')return fallback;if(typeof x==='object'&&'enabled'in x)return parseSwitch(x.enabled,fallback);if(typeof x==='string'){let s=x.trim().toLowerCase();if(['1','true','on'].includes(s))return true;if(['0','false','off'].includes(s))return false;}return fallback}
function modify(inbuf,opts={}){try{if(!parseSwitch(opts.hide))return inbuf;let gzip=inbuf[0]===31&&inbuf[1]===139;const plain=gzip?z.gunzipSync(inbuf,{maxOutputLength:512*1024}):inbuf;let parts=unpack(plain),changed=false;
 for(let p of parts){if(p.name!=='synthetic-display')continue;let obj=JSON.parse(p.bytes);if(!Array.isArray(obj.entries))return inbuf;let kept=obj.entries.filter(e=>e?.kind!=='confirmed-promo');if(kept.length!==obj.entries.length){obj.entries=kept;p.bytes=Buffer.from(JSON.stringify(obj));changed=true}}
 if(!changed)return inbuf;let out=pack(parts);unpack(out);return gzip?z.gzipSync(out):out
 }catch{return inbuf}}
const cards=Buffer.from(JSON.stringify({entries:[{kind:'confirmed-promo',label:'sale'},{kind:'route',m:1},{kind:'unknown',label:'sale'}],future:7}));
const route=Buffer.from([0xff,0,2,0x81,0x80]);const other=Buffer.from('opaque');const frame=pack([{name:'synthetic-display',bytes:cards},{name:'navigation',bytes:route},{name:'extra',bytes:other}]);let cleaned=modify(frame);
test('exact confirmed promo only',()=>assert.deepEqual(JSON.parse(unpack(cleaned)[0].bytes),{entries:[{kind:'route',m:1},{kind:'unknown',label:'sale'}],future:7}));
test('navigation bytes unchanged',()=>assert.deepEqual(unpack(cleaned)[1].bytes,route));
test('unknown section bytes unchanged',()=>assert.deepEqual(unpack(cleaned)[2].bytes,other));
test('offset and checksum accepted after length change',()=>assert.equal(unpack(cleaned).length,3));
test('removed module affects frame size',()=>assert.ok(cleaned.length<frame.length));
test('second pass exact idempotence',()=>assert.equal(modify(cleaned),cleaned));
test('boolean off restores untouched input',()=>assert.equal(modify(frame,{hide:false}),frame));
test('string false restores untouched input',()=>assert.equal(modify(frame,{hide:'false'}),frame));
test('object false restores untouched input',()=>assert.equal(modify(frame,{hide:{enabled:false}}),frame));
test('missing switch defaults on',()=>assert.deepEqual(modify(frame,{}),cleaned));
test('invalid placeholder keeps fallback',()=>assert.equal(parseSwitch('{{{x}}}',true),true));
test('gzip remains gzip and reads back',()=>{let a=modify(z.gzipSync(frame));assert.equal(a[0],31);assert.deepEqual(z.gunzipSync(a),cleaned)});
test('bad checksum unchanged',()=>{let a=Buffer.from(frame);a[a.length-1]^=1;assert.equal(modify(a),a)});
test('truncated frame unchanged',()=>{let a=frame.subarray(0,frame.length-2);assert.equal(modify(a),a)});
test('malformed gzip unchanged',()=>{let a=Buffer.from([31,139,8,0,1]);assert.equal(modify(a),a)});
test('invalid known section JSON unchanged',()=>{let a=pack([{name:'synthetic-display',bytes:Buffer.from('{')}]);assert.equal(modify(a),a)});
test('unrecognized section exact passthrough',()=>{let a=pack([{name:'different',bytes:cards}]);assert.equal(modify(a),a)});
test('duplicate name invalid, exact passthrough',()=>{let a=pack([{name:'synthetic-display',bytes:cards},{name:'synthetic-display',bytes:cards}]);assert.equal(modify(a),a)});
console.log(n+'/18 passed');
