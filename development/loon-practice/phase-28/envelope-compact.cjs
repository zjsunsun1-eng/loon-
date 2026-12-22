'use strict';
// Isolated HTTP message-envelope model. No sockets, no proxy, no live Loon APIs.
// Input body is host transfer-decoded but still content-coded; completeness is provenance supplied by the local harness.
const Z=require('../phase-19/compression-pipeline.cjs');
const S=require('../phase-26/system-lab.cjs'),O=require('../phase-27/system-lab-optimized.cjs'),K=require('./system-lab-compact.cjs');
const {gzipSync,deflateSync,brotliCompressSync}=require('node:zlib');
const CAP=262144;
const token=/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
const safeEncode={gzip:gzipSync,deflate:deflateSync,br:brotliCompressSync};
const sensitiveResponse=new Set(['set-cookie','set-cookie2','www-authenticate','proxy-authenticate','authentication-info','proxy-authentication-info','digest','content-digest','repr-digest','content-md5','signature','signature-input','content-range','trailer','location','content-location','content-disposition','upgrade','proxy-connection','surrogate-control','cdn-cache-control','cloudflare-cdn-cache-control']);
const sensitiveRequest=new Set(['authorization','proxy-authorization','cookie','cookie2','range','if-range','if-match','if-none-match','if-modified-since','if-unmodified-since','upgrade','trailer']);
const stale=new Set(['content-length','transfer-encoding','cache-control','etag','last-modified','expires','age','warning','accept-ranges','connection','keep-alive','te']);
function pairMap(a){
 if(!Array.isArray(a)||a.length>64)return null;
 const out=new Map();
 for(const pair of a){
  if(!Array.isArray(pair)||pair.length!==2||typeof pair[0]!=='string'||typeof pair[1]!=='string'||pair[0].length>128||pair[1].length>4096||!token.test(pair[0])||/[\x00-\x20\x7f-\uffff]/.test(pair[0])||/[\x00-\x08\x0a-\x1f\x7f\u0100-\uffff]/.test(pair[1]))return null;
  const k=pair[0].toLowerCase();if(out.has(k))return null;out.set(k,pair[1].replace(/^[ \t]+|[ \t]+$/g,''));
 }return out;
}
function forbiddenDirective(value){if(value===undefined)return false;if(/["\\]/.test(value))return true;return value.split(',').some(x=>/^(?:private|no-transform)(?:\s*=|\s*$)/i.test(x.trim()));}
function connectionOK(value){return value===undefined||value.split(',').every(x=>['close','keep-alive'].includes(x.trim().toLowerCase()));}
function mimeOK(value){return typeof value==='string'&&/^application\/json(?:[ \t]*;[ \t]*charset[ \t]*=[ \t]*(?:utf-8|"utf-8"))?$/i.test(value);}
function codings(header){
 if(header===undefined)return [];
 if(header.length>80)return null;
 const c=header.split(',').map(s=>s.trim().toLowerCase());
 if(c.length===1&&c[0]==='identity')return [];
 if(c.length<1||c.length>3||c.some(x=>!Object.hasOwn(safeEncode,x)))return null;
 return c;
}
function decode(body,c){
 if(!c.length)return body.length<=CAP?body:null;
 const r=Z.decodeObserved(body,{representation:'wire',contentEncoding:c.join(',')},{maxInputBytes:CAP,maxDecodedBytes:CAP,maxTotalDecodedBytes:CAP*3});
 return r.status==='decoded'?r.body:null;
}
function encode(body,c){
 let b=body;
 for(const k of c){b=safeEncode[k](b);if(b.length>CAP)return null;}
 return b;
}
function fixtureConfig(overrides={}){
 const engine=overrides.engine??'baseline';
 return {snapshot:'{"version":2,"remoteRevision":0,"local":{},"remote":{}}',generation:1,expectedGeneration:1,manifestDigest:(engine==='compact'?K:engine==='optimized'?O:S).expectedManifestDigest(),bodyRewrite:false,engine,...overrides};
}
function transformEnvelope(input,config){
 const original=input?.body,headers=input?.headers;
 const pass=reason=>({changed:false,body:original,headers,reason,removed:0});
 try{
  if(!input||input.url!==S.ROUTE||input.method!=='GET'||input.status!==200||input.writer!=='sole-verified')return pass('scope');
  if(input.complete!==true||input.representation!=='entity-coded'||!Buffer.isBuffer(original)||original.length===0||original.length>CAP)return pass('body-evidence');
  if(input.trailers!==undefined&&(!Array.isArray(input.trailers)||input.trailers.length))return pass('trailers');
  const rq=pairMap(input.requestHeaders),rs=pairMap(headers);if(!rq||!rs)return pass('headers');
  if([...rq.keys()].some(k=>sensitiveRequest.has(k)||k.startsWith('if-'))||[...rs.keys()].some(k=>sensitiveResponse.has(k)))return pass('sensitive-or-conditional');
  if(forbiddenDirective(rq.get('cache-control'))||forbiddenDirective(rs.get('cache-control')))return pass('cache-directive');
  if(!connectionOK(rq.get('connection'))||!connectionOK(rs.get('connection')))return pass('connection-options');
  const vary=rs.get('vary');
  if(vary!==undefined&&(vary.split(',').some(x=>!token.test(x.trim())||!x.trim()||x.trim()==='*')))return pass('vary-unknown');
  if(!mimeOK(rs.get('content-type')))return pass('mime');
  const cl=rs.get('content-length'),te=rs.get('transfer-encoding');
  if(cl!==undefined&&te!==undefined||cl===undefined&&te===undefined)return pass('ambiguous-framing');
  if(cl!==undefined&&(!/^(?:0|[1-9]\d{0,8})$/.test(cl)||Number(cl)!==original.length))return pass('length');
  if(te!==undefined&&(te.toLowerCase()!=='chunked'||!Array.isArray(input.trailers)||input.trailers.length))return pass('transfer-coding');
  const c=codings(rs.get('content-encoding'));if(c===null)return pass('content-coding');
  const decoded=decode(original,c);if(!decoded)return pass('decode');
  if(config?.engine!==undefined&&!['baseline','optimized','compact'].includes(config.engine))return pass('engine');
  const system=config?.engine==='compact'?K:config?.engine==='optimized'?O:S;
  const out=system.apply({url:input.url,method:input.method,status:input.status,mediaType:'application/json',encoding:'identity',bytes:decoded,writer:input.writer},config);
  if(!out.changed)return pass(out.reason||'unchanged');
  if(!Buffer.isBuffer(out.bytes)||out.bytes.length>CAP||!Number.isSafeInteger(out.removed)||out.removed<1)return pass('transform-contract');
  const body=encode(out.bytes,c);if(!body)return pass('encode-budget');
  const cross=decode(body,c);if(!cross||!cross.equals(out.bytes))return pass('encoding-inconsistent');
  const newHeaders=headers.filter(([name])=>!stale.has(name.toLowerCase())).map(([k,v])=>[k,v]);
  newHeaders.push(['Content-Length',String(body.length)],['Cache-Control','no-store']);
  return {changed:true,body,headers:newHeaders,reason:'verified-envelope-model',removed:out.removed};
 }catch{return pass('envelope-rollback')}
}
module.exports={transformEnvelope,fixtureConfig,CAP};
