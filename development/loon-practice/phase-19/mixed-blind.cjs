'use strict';
const A=require('node:assert/strict'),Z=require('node:zlib');
const target=process.argv.at(-1);
const {processDemo}=require(target);
const C={identity:x=>x,gzip:x=>Z.gzipSync(x),deflate:x=>Z.deflateSync(x),br:x=>Z.brotliCompressSync(x)};
const D={identity:x=>x,gzip:x=>Z.gunzipSync(x),deflate:x=>Z.inflateSync(x),br:x=>Z.brotliDecompressSync(x)};
const B=(...x)=>Buffer.from(x), cat=(...x)=>Buffer.concat(x), enc=(x,order)=>order.reduce((a,c)=>C[c](a),x), dec=(x,order)=>order.slice().reverse().reduce((a,c)=>D[c](a),x);
const vi=n=>{const o=[];while(n>127){o.push((n%128)|128);n=Math.floor(n/128)}o.push(n);return B(...o)};
const len=(f,x)=>cat(vi(f*8+2),vi(x.length),x), vint=(f,v)=>cat(vi(f*8),vi(v));
const promo=len(4,cat(len(9,B(31,139,0,255,8,1)),vint(1,1),vint(12,70131)));
const regular=len(4,cat(vint(1,0),len(8,B(8,1,10,0))));
const noKind=len(4,len(7,B(8,1)));
const ordinaryHead=len(16,B(34,2,8,1,254,255,0,4));
const stillOpaque=len(16,B(0,0,0,255,1,13,128));
const singletonSimple=len(4,vint(1,1));
const input=cat(ordinaryHead,promo,regular,noKind,singletonSimple,stillOpaque), expected=cat(ordinaryHead,regular,noKind,stillOpaque);
const handle=r=>{A.equal(typeof r.changed,'boolean');A.equal(typeof r.body,'string');return r.body};
const E=(c)=>({schema:'phase19-demo-display-v1',representation:'base64-wire',contentEncoding:c});
const b64=x=>x.toString('base64');
let n=0;const errors=[];
function t(name,fn){n++;try{fn()}catch(e){errors.push({name,message:e.message})}}
function changed(raw,order,result,pred){
 const before=b64(enc(raw,order));const after=handle(processDemo(before,E(order.join(', '))));A.notEqual(before,after);A.deepEqual(dec(Buffer.from(after,'base64'),order),pred);
}
function same(wire, ev){const s=typeof wire==='string'?wire:b64(wire);A.equal(handle(processDemo(s,ev)),s)}
for(const o of [['identity'],['gzip'],['deflate'],['br'],['gzip','br'],['br','gzip'],['deflate','gzip'],['gzip','deflate'],['br','deflate','gzip']])
 t(o.join('+')+' preserves inner opaque/normal bytes',()=>changed(input,o,null,expected));
t('multi-byte protobuf field length preserved',()=>{const media=len(55,Buffer.alloc(143,97));changed(cat(media,promo,regular),['gzip'],null,cat(media,regular))});
t('compressed unchanged stays same outer octets',()=>{for(const o of [['gzip'],['br'],['deflate'],['gzip','br']])same(enc(expected,o),E(o.join(',')))});
t('second pass exact output byte identity',()=>{const o=['br','gzip'],e=E(o.join(','));const first=handle(processDemo(b64(enc(input,o)),e));same(first,e)});
t('unknown schema rejects',()=>same(enc(input,['gzip']),{...E('gzip'),schema:'phase19-demo-display-v2'}));
t('representation mismatch rejects',()=>same(input,{...E('identity'),representation:'base64-har-decoded'}));
t('missing manifest',()=>same(input,{}));
t('unsupported encoding',()=>same(input,E('zstd')));
t('encoding order mismatch',()=>same(enc(input,['gzip','br']),E('br,gzip')));
t('declared coding absent from body',()=>same(input,E('gzip')));
t('corrupt gzip trailer',()=>{const g=enc(input,['gzip']);g[g.length-5]^=1;same(g,E('gzip'))});
t('truncated br',()=>{const g=enc(input,['br']);same(g.subarray(0,-3),E('br'))});
t('truncated second protobuf field stops partial edit',()=>same(cat(promo,B(34,127,8,1)),E('identity')));
t('repeated kind in candidate card is not exact single',()=>{const a=len(4,cat(vint(1,1),vint(1,1)));same(cat(a,regular),E('identity'))});
t('wrong wire for kind is not candidate',()=>same(cat(len(4,len(1,B(1))),ordinaryHead),E('identity')));
t('overlong kind varint is not canonical',()=>same(cat(len(4,B(8,129,0)),ordinaryHead),E('identity')));
t('weird body Base64 must preserve bytes-as-text exactly',()=>{const x=b64(input);for(const s of [' '+x,x+'\n',x+'=',x.replace(/[+]/,'-')+'?'])same(s,E('identity'))});
t('comma empty token is ambiguity',()=>same(enc(input,['gzip']),E('gzip,,br')));
t('hidden invalid adjacent card leaves envelope untouched',()=>same(cat(singletonSimple,len(4,B(8,128)),regular),E('identity')));
t('wrong protobuf root occurrence does not match wrapped card',()=>same(cat(len(3,singletonSimple),regular),E('identity')));
console.log(JSON.stringify({node:process.version,suite:'phase19-independent-mixed',cases:n,passed:n-errors.length,errors}));
if(errors.length) process.exitCode=1;
