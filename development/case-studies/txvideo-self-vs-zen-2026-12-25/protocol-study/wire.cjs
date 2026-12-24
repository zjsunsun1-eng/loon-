'use strict';
// Offline structural reader. No application-specific filtering policy.
const z=require('node:zlib');
const MAX=32*1024*1024, DEPTH=48, COUNT=200000;
const fail=m=>{throw Error(m)};
const need=(b,p,n)=>{if(!Number.isSafeInteger(n)||n<0||p<0||p+n>b.length)fail('bounds')};
function varint(b,p){let v=0n;for(let i=0;i<10;i++){need(b,p,1);let c=b[p++];if(i===9&&c>1)fail('varint overflow');v|=BigInt(c&127)<<BigInt(7*i);if(!(c&128))return {v,p};}fail('varint overflow')}
function enc(n){n=BigInt(n);if(n<0n||n>0xffffffffffffffffn)fail('varint range');let a=[];do{a.push(Number(n&127n)|(n>=128n?128:0));n>>=7n;}while(n);return Buffer.from(a)}
function proto(b){if(b.length>MAX)fail('size');let p=0,a=[];while(p<b.length){if(a.length>=COUNT)fail('fields');let s=p,k=varint(b,p);p=k.p;let f=Number(k.v>>3n),w=Number(k.v&7n);if(!f||f>536870911)fail('field');let vs=p;if(w===0)p=varint(b,p).p;else if(w===1||w===5){let n=w===1?8:4;need(b,p,n);p+=n;}else if(w===2){let n=varint(b,p);p=n.p;vs=p;if(n.v>BigInt(MAX))fail('size');need(b,p,Number(n.v));p+=Number(n.v);}else fail('unsupported wire');a.push({f,w,raw:b.subarray(s,p),data:b.subarray(vs,p)});}return a;}
const ld=(f,b)=>Buffer.concat([enc(BigInt(f)*8n+2n),enc(b.length),b]);
function any(fs){let t=fs.filter(x=>x.f===1&&x.w===2),v=fs.filter(x=>x.f===2&&x.w===2);if(t.length!==1||v.length>1)return null;let url=t[0].data.toString('utf8');if(!/^type\.googleapis\.com\/[A-Za-z_][\w]*(?:\.[A-Za-z_][\w]*)*$/.test(url))return null;let payload=v[0]?.data??Buffer.alloc(0);proto(payload);return {type:url.slice(url.lastIndexOf('/')+1),payload};}
// Schema-free discovery only: LEN can be bytes, string, packed values or message.
// Paths are hypotheses until corroborated by schema and repeated observations.
function discover(b){let found=[],budget=COUNT;function walk(buf,path,depth){if(depth>DEPTH||--budget<0)fail('discovery budget');let fs;try{fs=proto(buf)}catch{return}let a;try{a=any(fs)}catch{}if(a){found.push({path:path.join('.'),type:a.type});}for(let x of fs)if(x.w===2&&x.data.length>1)walk(x.data,[...path,x.f],depth+1);}walk(b,[],0);return found;}
function gun(b){return z.gunzipSync(b,{maxOutputLength:MAX});}
function trpc(raw){let compressed=raw[0]===31&&raw[1]===139,b=compressed?gun(raw):raw;need(b,0,16);if(b.readUInt16BE(0)!==0x0930||b.readUInt32BE(4)!==b.length)fail('trpc frame');let h=16+b.readUInt16BE(8);need(b,0,h);let header=b.subarray(16,h),body=b.subarray(h);proto(header);proto(body);return {compressed,header,body,prefix:b.subarray(0,h)};}
function trpcBuild(f,body){proto(body);let b=Buffer.concat([f.prefix,body]);b.writeUInt32BE(b.length,4);let raw=f.compressed?z.gzipSync(b):b;trpc(raw);return raw;}
function jce(b){if(b.length>MAX)fail('size');let p=0,budget=COUNT;
 function head(){need(b,p,1);let s=p,x=b[p++],tag=x>>4,t=x&15;if(tag===15){need(b,p,1);tag=b[p++];}return {s,tag,t,vs:p};}
 function integer(x){if(x.t===12)return 0n;let n=[1,2,4,8][x.t];if(!n)fail('integer type');need(b,p,n);let v=b.readBigInt64BE? (n===8?b.readBigInt64BE(p):BigInt(b.readIntBE(p,n))):0n;p+=n;return v}
 function size(){let h=head();if(h.tag!==0)fail('count tag');let n=integer(h);if(n<0n||n>BigInt(MAX))fail('count');return Number(n)}
 function field(d){if(d>DEPTH||--budget<0)fail('jce budget');let h=head(),x=h.t;let item={...h};const take=n=>{need(b,p,n);p+=n};
  if(x<=3)item.value=integer(h);else if(x===4||x===5)take(x===4?4:8);else if(x===6||x===7){need(b,p,x===6?1:4);let n=x===6?b[p]:b.readUInt32BE(p);p+=x===6?1:4;item.data=b.subarray(p,p+n);take(n);}
  else if(x===8||x===9){let n=size();if(n>COUNT||n*(x===8?2:1)>budget)fail('list budget');item.count=n;item.children=[];for(let i=0;i<n*(x===8?2:1);i++){let c=field(d+1);if(c.t===11)fail('unexpected end');item.children.push(c);}}
  else if(x===10){item.children=[];for(;;){let c=field(d+1);if(c.t===11)break;item.children.push(c);}}
  else if(x===11||x===12){if(x===12)item.value=0n;}
  else if(x===13){let h=head();if(h.t!==0||h.tag!==0)fail('simple list type');let n=size();item.count=n;need(b,p,n);item.data=b.subarray(p,p+n);take(n);}else fail('jce type');
  item.raw=b.subarray(h.s,p);return item;}
 let out=[];while(p<b.length){let f=field(0);if(f.t===11)fail('unexpected top end');out.push(f);}return out;
}
function jh(tag,t){if(tag<0||tag>255)fail('tag');return Buffer.from(tag<15?[tag*16+t]:[240+t,tag])}
function jint(n){if(!Number.isSafeInteger(n)||n<0||n>0x7fffffff)fail('count');if(n===0)return jh(0,12);if(n<=127)return Buffer.from([0,n]);if(n<=32767){let b=Buffer.alloc(3);b[0]=1;b.writeInt16BE(n,1);return b;}let b=Buffer.alloc(5);b[0]=2;b.writeInt32BE(n,1);return b;}
function jlist(tag,children,map=false){if(map&&children.length%2)fail('map pairs');return Buffer.concat([jh(tag,map?8:9),jint(children.length/(map?2:1)),...children]);}
function jsimple(tag,data){return Buffer.concat([jh(tag,13),jh(0,0),jint(data.length),data]);}
// Tencent outer adapter is separate from generic JCE codec; unknown envelope is not guessed.
function txJce(raw){need(raw,0,18);if(raw[0]!==0x13||raw.readUInt32BE(1)!==raw.length||raw.at(-1)!==3)fail('outer frame');
 let candidates=[];for(let i=60;i<Math.min(140,raw.length-4);i++)if(raw[i]===31&&raw[i+1]===139&&raw[i+2]===8)candidates.push(i);if(candidates.length!==1)fail('gzip envelope unknown');let gz=candidates[0],inner=gun(raw.subarray(gz,-1));need(inner,0,18);if(raw.readUInt32BE(gz-4)!==inner.length||inner[0]!==38||inner.readUInt32BE(1)!==inner.length||inner.at(-1)!==40)fail('inner frame');
 let top=jce(inner.subarray(16,-1)),body=top.filter(x=>x.tag===1&&x.t===13);if(body.length!==1)fail('inner body');let fields=jce(body[0].data);return {cmd:raw.readUIntBE(8,3),prefix:raw.subarray(0,gz),innerHeader:inner.subarray(0,16),top,body:body[0],fields};}
function txJceBuild(f,fields){let data=Buffer.concat(fields);jce(data);let inner=Buffer.concat([f.innerHeader,...f.top.map(x=>x===f.body?jsimple(x.tag,data):x.raw),Buffer.from([40])]);inner.writeUInt32BE(inner.length,1);let prefix=Buffer.from(f.prefix);prefix.writeUInt32BE(inner.length,prefix.length-4);let out=Buffer.concat([prefix,z.gzipSync(inner),Buffer.from([3])]);out.writeUInt32BE(out.length,1);txJce(out);return out;}
function safe(original,transform,validate){try{let out=transform(original);validate(out);return out;}catch{return original}}
module.exports={proto,enc,ld,any,discover,trpc,trpcBuild,jce,jh,jint,jlist,jsimple,txJce,txJceBuild,safe};
