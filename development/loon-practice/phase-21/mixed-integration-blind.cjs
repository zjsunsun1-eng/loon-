'use strict';
const A=require('node:assert/strict'),Z=require('node:zlib');
const {processComplete}=require(process.argv.at(-1));
const B=x=>Buffer.from(x), cat=(...x)=>Buffer.concat(x);
const P='{"kind":"demo.promo","scope":"synthetic-display"}';
const N=' {"id":7339172511831818123,"meta":"\\u4e2d","kind":"ordinary","label":"周末路径🌷"} ';
const q=B(' {"kind":"demo.promo","scope":"not-this-schema","badge":"椿🌿"} '), n=B(N);
const enc={identity:x=>x,gzip:x=>Z.gzipSync(x),br:x=>Z.brotliCompressSync(x),deflate:x=>Z.deflateSync(x)};
const dec={identity:x=>x,gzip:x=>Z.gunzipSync(x),br:x=>Z.brotliDecompressSync(x),deflate:x=>Z.inflateSync(x)};
function wire(x,list,dict){return list.reduce((v,k)=>dict[k](v),x)}
function E(kind,encs){return {representation:'base64-wire',complete:true,kind,schema:'phase21-demo-'+kind+'-v1',contentEncoding:encs.join(', ')}}
let count=0,fail=[];
async function t(label,fn){count++;try{await fn()}catch(e){fail.push({label,msg:e.message})}}
async function move(src,want,kind,order,step){const req=wire(src,order,enc).toString('base64'),res=await processComplete(req,E(kind,order),step);A.equal(res.changed,true);const b=wire(B(Buffer.from(res.body,'base64')),order.slice().reverse(),dec);A.deepEqual(b,want);}
async function stay(src,meta,step=1){const raw=typeof src==='string'?src:src.toString('base64'),res=await processComplete(raw,meta,step);A.equal(res.changed,false);A.equal(res.body,raw);}
const normalLines=cat(n,B('\r\n'),q,B('\n'));
const mixed=cat(n,B('\r\n'+P+'\n'),q,B('\n'));
const SE='demo.promo';
const sseBefore=B(': preface文\r\nevent: demo.notice\r\ndata: {"text":"旅程🌙"}\r\n\r\n');
const ssePromo=B('event: '+SE+'\r\ndata: '+P+'\r\n\r\n');
const sseTail=B('event: demo.notice\rdata: {"text":"桥"}\r\r');
const sseAll=cat(sseBefore,ssePromo,sseTail);
function gf(payload,flag=0){const h=Buffer.alloc(5);h[0]=flag;h.writeUInt32BE(payload.length,1);return cat(h,B(payload))}
const ordinaryFrame=gf([0x5a,0x03,0xff,0x00,0x08,0x22,0x02,0x08,0x00]);
const adFrame=gf([0x32,0x01,0x55,0x22,0x02,0x08,0x01]);
const afterAd=gf([0x32,0x01,0x55]);
async function main(){
await t('NDJSON tiny boundaries preserves larger than JS int lexeme and CRLF',()=>move(mixed,normalLines,'ndjson',['gzip','br'],1));
await t('NDJSON reverse transport stack different offset',()=>move(mixed,normalLines,'ndjson',['br','gzip'],7));
await t('NDJSON late malformed record rolls back earlier candidate',()=>stay(wire(cat(mixed,B('{"trunc":')), ['deflate'],enc),E('ndjson',['deflate']),3));
await t('NDJSON unchanged compressed envelope not re-encoded',()=>stay(wire(normalLines,['gzip','deflate'],enc),E('ndjson',['gzip','deflate']),2));
await t('SSE split CR/LF and UTF8 keep opaque events',()=>move(sseAll,cat(sseBefore,sseTail),'sse',['identity'],1));
await t('SSE unfinished target after otherwise removable event rolls back',()=>stay(cat(sseAll,B('event: '+SE+'\ndata: '+P+'\n')),E('sse',['identity']),5));
await t('SSE target semantic text under wrong event remains',()=>stay(B('event: demo.notice\ndata: '+P+'\n\n'),E('sse',['identity']),1));
await t('gRPC actual transport chunks unrelated to frame length',()=>move(cat(ordinaryFrame,adFrame,ordinaryFrame),cat(ordinaryFrame,afterAd,ordinaryFrame),'grpc',['br'],1));
await t('gRPC later broken header/declared length undo initial edit',()=>stay(cat(ordinaryFrame,adFrame,Buffer.from([0,0,0,0,15,8])),E('grpc',['identity']),3));
await t('gRPC unknown per-message compression stops whole response',()=>stay(cat(adFrame,gf([1,2],1)),E('grpc',['identity']),2));
await t('evidence explicitly denies complete; wrong schema/encoding too',async()=>{const e=E('ndjson',['identity']);await stay(mixed,{...e,complete:false});await stay(mixed,{...e,schema:'phase21-demo-sse-v1'});await stay(wire(mixed,['br','gzip'],enc),{...e,contentEncoding:'gzip, br'})});
await t('invalid base64 exact textual passthrough, not normalized',()=>stay(mixed.toString('base64')+'\n',E('ndjson',['identity'])));
console.log(JSON.stringify({node:process.version,suite:'phase21-mixed-independent',count,passed:count-fail.length,fail}));if(fail.length)process.exitCode=1;
}
main().catch(e=>{process.stderr.write(String(e));process.exitCode=1});
