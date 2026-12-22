'use strict';
// Domain B: own synthetic, manifest-bound ARC catalogue only. No native Loon or disk/network here.
const {createHash}=require('node:crypto');
const {types:{isProxy}}=require('node:util');
const {gzipSync,brotliCompressSync}=require('node:zlib');
const {decodeObserved}=require('../phase-19/compression-pipeline.cjs');
const CAPS=Object.freeze({wire:256*1024,decoded:256*1024,frames:1024,frameBytes:64*1024,headers:64,headerChars:8192});
const LIMITS=Object.freeze({maxInputBytes:CAPS.wire,maxDecodedBytes:CAPS.decoded,maxTotalDecodedBytes:CAPS.decoded*2,maxLayers:2});
const M='application/octet-stream', allKeys=['url','method','status','mimeType','encoding','body','complete','headers','requestHeaders'];
const sha=b=>createHash('sha256').update(b).digest('hex');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const td=Object.getPrototypeOf(Uint8Array.prototype), typed=k=>Object.getOwnPropertyDescriptor(td,k).get;
const take=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&own(d,'value')?d.value:undefined};
function bad(code){const e=Error(code);e.code=code;throw e}
function record(o,keys,required=keys){
 if(!o||typeof o!=='object'||isProxy(o)||![Object.prototype,null].includes(Object.getPrototypeOf(o)))bad('record');
 const t=Object.create(null), names=Reflect.ownKeys(o);if(names.length>keys.length)bad('record');
 for(const k of names){const d=Object.getOwnPropertyDescriptor(o,k);if(typeof k!=='string'||!keys.includes(k)||!d||!own(d,'value'))bad('record');t[k]=d.value}
 if(!required.every(k=>own(t,k)))bad('record');return t
}
function spec(version){
 if(version!==1&&version!==2)bad('version');
 return {version,url:'https://audioarchive.example/lab/catalogue-v'+version,mimeType:M,encoding:version===1?'identity':'gzip, br',magic:'ARC'+version,frame:'u8+u32be+data',record:'u8+u16be+data',veto:'preserve-unknown-and-protected',schema:'archive-exhibit-2026-lab'};
}
function fixtureConfig(version,generation=1){
 if(!Number.isSafeInteger(generation)||generation<1)bad('generation');
 const manifest=spec(version);
 return {enabled:true,activeVersion:version,generation,expectedGeneration:generation,manifestDigest:sha(Buffer.from(JSON.stringify(manifest)))}
}
function dataArray(o,max,min=0){
 if(isProxy(o)||!Array.isArray(o)||o.length>max||o.length<min||Reflect.ownKeys(o).length!==o.length+1)bad('headers');
 const a=[];for(let i=0;i<o.length;i++){const d=Object.getOwnPropertyDescriptor(o,String(i));if(!d||!own(d,'value'))bad('headers');a.push(d.value)}return a
}
function fields(headers){
 if(headers===undefined)return [];
 if(!headers||typeof headers!=='object'||isProxy(headers))bad('headers');
 let rows=[];
 if(Array.isArray(headers))rows=dataArray(headers,CAPS.headers).map(x=>dataArray(x,2,2));
 else{
  if(![Object.prototype,null].includes(Object.getPrototypeOf(headers)))bad('headers');
  const ks=Reflect.ownKeys(headers);if(ks.length>CAPS.headers)bad('headers');
  rows=ks.map(k=>{const d=Object.getOwnPropertyDescriptor(headers,k);if(!d||!own(d,'value'))bad('headers');return [k,d.value]})
 }
 const seen=new Set();let bytes=0;
 return rows.map(([n,v])=>{
  if(typeof n!=='string'||n.length>64||!/^[-!#$%&'*+.\x5e_\x60|~0-9A-Za-z]+$/.test(n)||typeof v!=='string'||v.length>2048||/[^\t\x20-\x7e]/.test(v))bad('headers');
  bytes+=n.length+v.length;if(bytes>CAPS.headerChars)bad('headers');
  const k=n.toLowerCase();if(seen.has(k))bad('duplicate-header');seen.add(k);return [k,v]
 })
}
function canonicalCoding(s){
 if(typeof s!=='string'||s.length>24||!/^[A-Za-z, \t]+$/.test(s))bad('coding');
 return s.toLowerCase().split(',').map(x=>x.trim()).join(', ')
}
function gateHeaders(i,s,bytes){
 const req=new Map(fields(i.requestHeaders)),rows=fields(i.headers),r=new Map(rows);
 for(const k of req.keys())if(k==='range'||k==='authorization'||k==='proxy-authorization'||k==='cookie'||k.startsWith('if-'))bad('request-veto');
 for(const cc of [req.get('cache-control'),r.get('cache-control')])if(cc&&/\bno-transform\b/i.test(cc))bad('no-transform');
 if((r.get('cache-control')??'').split(',').some(x=>/^\s*private(?:\s*(?:=|$))/i.test(x)))bad('protected');
 for(const k of ['set-cookie','trailer','content-range','content-md5','digest','content-digest','repr-digest','signature','signature-input','location','content-location','cdn-cache-control','vercel-cdn-cache-control','surrogate-control'])if(r.has(k))bad('protected');
 if(r.has('connection')&&!/^\s*(?:close|keep-alive)\s*$/i.test(r.get('connection')))bad('connection');
 if(r.has('content-type')&&r.get('content-type').trim().toLowerCase()!==M)bad('mime');
 if(r.has('content-encoding')&&canonicalCoding(r.get('content-encoding'))!==s.encoding)bad('coding');
 if(r.has('transfer-encoding')&&(!/^\s*chunked\s*$/i.test(r.get('transfer-encoding'))||r.has('content-length')))bad('framing');
 if(r.has('content-length')&&(!/^\d{1,7}$/.test(r.get('content-length'))||Number(r.get('content-length'))!==bytes))bad('length');
 return rows
}
function fileBytes(body){
 if(isProxy(body)||!Buffer.isBuffer(body))bad('body');
 const len=typed('byteLength').call(body),backing=typed('buffer').call(body),offset=typed('byteOffset').call(body);
 if(len>CAPS.wire||!(backing instanceof ArrayBuffer))bad('body-limit');
 return Buffer.from(new Uint8Array(backing,offset,len))
}
function decode(bytes,encoding){
 if(encoding==='identity')return bytes;
 const r=decodeObserved(bytes,{representation:'wire',contentEncoding:encoding},LIMITS);
 if(r.status!=='decoded')bad('invalid-coding');
 return r.body
}
function classify(b,a,end){
 const values=new Map(); let p=a;
 while(p<end){
  if(end-p<3)bad('malformed-tlv');
  const tag=b[p],n=b.readUInt16BE(p+1);p+=3;
  if(n>end-p||values.has(tag))bad('malformed-tlv');
  values.set(tag,n===1?b[p]:-1);p+=n;
 }
 return values.size===4&&values.get(1)===0x31&&values.get(2)===0xA7&&values.get(3)===0&&values.get(4)===0
}
function plan(data,magic){
 if(data.length<9||data.length>CAPS.decoded||!data.subarray(0,4).equals(Buffer.from(magic)))bad('magic');
 let p=4,n=0,keep=0,dropped=[],terminal=false;
 while(p<data.length){
  if(++n>CAPS.frames||data.length-p<5)bad('frame-budget');
  const typ=data[p],len=data.readUInt32BE(p+1),to=p+5+len;
  if(len>CAPS.frameBytes||to>data.length)bad('malformed-frame');
  if(typ===255){
   if(len!==0||to!==data.length)bad('terminal');
   terminal=true;break;
  }
  if(typ===65&&classify(data,p+5,to))dropped.push([p,to]);else keep++;
  p=to;
 }
 if(!terminal)bad('terminal');
 return {dropped,keep}
}
function trim(b,spans){
 let last=0,n=b.length;const chunks=[];
 for(const [a,z] of spans){chunks.push(b.subarray(last,a));n-=z-a;last=z}
 chunks.push(b.subarray(last));
 return Buffer.concat(chunks,n)
}
function prove(before,after,spans,magic){
 if(!after.subarray(0,4).equals(before.subarray(0,4)))bad('proof');
 let p=4,q=4,k=0;
 while(p<before.length){
  const end=p+5+before.readUInt32BE(p+1),cut=spans[k];
  if(cut&&cut[0]===p){if(cut[1]!==end||before[p]!==65)bad('proof');k++}
  else{
   const n=end-p;if(n>after.length-q||!before.subarray(p,end).equals(after.subarray(q,q+n)))bad('proof');q+=n
  }
  p=end;
 }
 if(k!==spans.length||q!==after.length||plan(after,magic).dropped.length)bad('proof')
}
function outputHeaders(original,rows,s,length){
 const skip=new Set(['accept-ranges','age','cache-control','connection','content-length','content-type','content-encoding','etag','expires','keep-alive','last-modified','pragma','proxy-connection','te','transfer-encoding','upgrade','warning']);
 const now=rows.filter(([k])=>!skip.has(k));
 now.push(['cache-control','no-store'],['content-length',String(length)],['content-type',M]);
 if(s.encoding!=='identity'||rows.some(([k])=>k==='content-encoding'))now.push(['content-encoding',s.encoding]);
 return Array.isArray(original)?now:Object.fromEntries(now)
}
function transform(input,cfg){
 let body,headers;
 const fallback=reason=>({changed:false,body,headers,removed:0,reason});
 try{
  if(input&&typeof input==='object'&&!isProxy(input)){body=take(input,'body');headers=take(input,'headers')}
  const i=record(input,allKeys,allKeys.slice(0,7));
  const c=record(cfg,['enabled','activeVersion','generation','expectedGeneration','manifestDigest']);
  if(c.enabled!==true)return fallback('disabled');
  if(!Number.isSafeInteger(c.generation)||c.generation<=0||c.generation!==c.expectedGeneration)return fallback('stale-generation');
  const s=spec(c.activeVersion), expected=fixtureConfig(c.activeVersion,c.generation);
  if(c.manifestDigest!==expected.manifestDigest||i.url!==s.url||i.complete!==true||i.method!=='GET'||i.status!==200||typeof i.mimeType!=='string'||i.mimeType.trim().toLowerCase()!==M||canonicalCoding(i.encoding)!==s.encoding)return fallback('ineligible');
  const b=fileBytes(body),rows=gateHeaders(i,s,b.length),plain=decode(b,s.encoding),{dropped,keep}=plan(plain,s.magic);
  if(!dropped.length||!keep)return fallback(keep?'no-target':'empty-protection');
  const edited=trim(plain,dropped);
  prove(plain,edited,dropped,s.magic);
  let result=edited;
  if(s.encoding==='gzip, br'){
   const first=gzipSync(edited);if(first.length>CAPS.wire)return fallback('encode-limit');
   result=brotliCompressSync(first,{params:{[require('node:zlib').constants.BROTLI_PARAM_QUALITY]:4}});
   if(result.length>CAPS.wire||!decode(result,s.encoding).equals(edited))return fallback('encode-proof');
  }
  return {changed:true,body:result,headers:outputHeaders(headers,rows,s,result.length),removed:dropped.length}
 }catch(e){return fallback(e?.code&&typeof e.code==='string'&&/^[a-z-]{1,31}$/.test(e.code)?e.code:'unsupported')}
}
module.exports=Object.freeze({transform,fixtureConfig,CAPS});
