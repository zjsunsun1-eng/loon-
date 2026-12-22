'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const z=require('node:zlib');
const {transformEnvelope,fixtureConfig}=require(resolve(process.argv[2]));
const REPORT=[];
const t=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const host='https://display.example/lab/feed';
const ad='{"kind":"demo-promo","placement":"lab-paid","pinned":false,"essential":false,"id":"only-in-lab"}';
const ordinary='{"kind":"story","placement":"lab-paid","id":9223372036854775807,"scale":-0,"payload":"读者🙂"}';
const safe='{"kind":"demo-promo","placement":"lab-paid","pinned":true,"essential":false,"saved":true}';
const other='{"kind":"demo-promo","placement":"lab-paid","pinned":false,"essential":"false","normal":true}';
const text=' \n {"before":1e400,"cards":['+ad+', '+ordinary+', '+safe+'],"side":{"cards":['+other+', '+ad+']},"foreign":{"cards":['+ad+']}} \n';
const B=s=>Buffer.from(s,'utf8');
const plain=B(text);
const lower=x=>x.toLowerCase();
const h=(a,k)=>a.filter(([n])=>lower(n)===k).map(([,v])=>v);
const http=(body=plain,options={})=>({
 url:host,method:'GET',status:200,requestHeaders:[],
 headers:[['Content-Type','application/json'],['Content-Length',String(body.length)]],
 body,complete:true,representation:'entity-coded',writer:'sole-verified',...options,
});
function contentHeaders(body,extras=[]){return [['Content-Type','application/json'],['Content-Length',String(body.length)],...extras];}
function run(x,c){return transformEnvelope(x,c??fixtureConfig());}
function same(x,c){
 const r=run(x,c);assert.equal(r.changed,false,r.reason);assert.equal(r.removed,0);assert.equal(r.body,x.body);assert.equal(r.headers,x.headers);
}
function changed(x,c){
 const prior=Buffer.from(x.body),headers=JSON.stringify(x.headers);
 const r=run(x,c);assert.equal(r.changed,true,r.reason);assert.equal(r.removed,2);assert.notEqual(r.body,x.body);
 assert.deepEqual(x.body,prior);assert.equal(JSON.stringify(x.headers),headers);
 assert.deepEqual(h(r.headers,'content-length'),[String(r.body.length)]);
 assert.deepEqual(h(r.headers,'cache-control'),['no-store']);
 for(const k of ['transfer-encoding','etag','last-modified','age','expires','warning','accept-ranges'])assert.deepEqual(h(r.headers,k),[],k);
 return r;
}
function content(body){
 const s=body.toString('utf8');assert(s.includes(ordinary)&&s.includes(safe)&&s.includes(other));
 assert(s.includes('"before":1e400'));assert(s.includes('"foreign":{"cards":['+ad+']}'));
 const doc=JSON.parse(s);assert.equal(doc.cards.length,2);assert.equal(doc.side.cards.length,1);
}
t('known complete response updates precise entity headers, preserves vary and exact protection lexemes',()=>{
 const x=http(plain,{headers:[
  ['content-TYPE','application/json; charset=utf-8'],['CoNTENT-Length',String(plain.length)],
  ['EtAg','"old-lab-tag"'],['Last-Modified','Sun, 06 Nov 1994 08:49:37 GMT'],['Cache-Control','public, max-age=90'],
  ['vArY','Accept-Encoding, Accept-Language'],['X-Lab-Metadata','kept'],
  ['Age','30'],['Expires','Sun, 06 Nov 1994 08:50:37 GMT'],['Warning','199 - "fixture"'],['Accept-Ranges','bytes'],
 ]});
 const r=changed(x);
 content(r.body);assert.deepEqual(h(r.headers,'vary'),['Accept-Encoding, Accept-Language']);
 assert.deepEqual(h(r.headers,'x-lab-metadata'),['kept']);
 same(http(r.body,{headers:r.headers}));
});
t('exact request/representation scope and statuses are untransformed with both refs preserved',()=>{
 for(const delta of [
  {method:'HEAD'},{method:'POST'},{status:204},{status:206},{status:304},{status:302},{status:307},{status:101},
  {url:host+'?x=1'},{url:host+'/neighbor'},{url:host.replace('display.example','other.example')},
  {complete:false},{representation:'decoded'},{representation:'unknown'},{writer:'multiple'},{writer:'unknown'},
 ])same(http(plain,delta));
});
t('all HTTP preconditions, Range and request cache no-transform preserve exact original envelope',()=>{
 for(const [n,v] of [
  ['iF-mAtCh','"fixture"'],['If-None-Match','"fictional"'],
  ['If-Modified-Since','Sun, 06 Nov 1994 08:49:37 GMT'],['If-Unmodified-Since','Sun, 06 Nov 1994 08:49:37 GMT'],
  ['Range','bytes=0-42'],['If-Range','"fictional"'],['Cache-Control','max-age=0, NO-TRANSFORM'],
  ['Authorization','synthetic-value'],['Proxy-Authorization','synthetic-value'],
 ])same(http(plain,{requestHeaders:[[n,v]]}));
});
t('unsafe response cache, integrity, transformation metadata, sensitive and malformed fields stay untouched',()=>{
 for(const [n,v] of [
  ['Cache-Control','private, No-Transform'],['Cache-Control','public, private'],['Content-Range','bytes 0-9/100'],['Set-Cookie','lab=one'],
  ['WWW-Authenticate','Lab realm="demo"'],['Proxy-Authenticate','Lab realm="demo"'],
  ['Digest','fixture-digest'],['Content-Digest','fixture-digest'],['Repr-Digest','fixture-digest'],
  ['Signature','fixture-sig'],['Signature-Input','fixture-parameters'],['Content-MD5','fixture-md5'],['Surrogate-Control','max-age=3600'],['CDN-Cache-Control','public, max-age=90'],
 ])same(http(plain,{headers:contentHeaders(plain,[[n,v]])}));
});
t('duplicate case-insensitive or contradictory representation fields and unsafe content language boundaries',()=>{
 for(const pairs of [
  [...contentHeaders(plain),['cOnTeNt-LeNgTh',String(plain.length)]],
  [...contentHeaders(plain),['Content-Length',String(plain.length+1)]],
  [...contentHeaders(plain),['content-type','text/html']],
  [...contentHeaders(plain),['Transfer-Encoding','chunked']],
  [['Content-Type','application/json'],['Content-Length',String(plain.length-1)]],
  [['Content-Type','application/json; charset=iso-8859-1'],['Content-Length',String(plain.length)]],
  [['Content-Type','application/problem+json'],['Content-Length',String(plain.length)]],
  [['Content-Type','text/plain'],['Content-Length',String(plain.length)]],
  [...contentHeaders(plain),['X-Lab','a'],['x-lab','b']],
  [...contentHeaders(plain),[' X-Lab','a']], [...contentHeaders(plain),['X-Lab','forbidden🙂value']],
 ])same(http(plain,{headers:pairs}));
 same(http(plain,{requestHeaders:[['X-Lab','first'],['x-lab','second']]}));
});
t('entity-coded gzip edits and rewrites length, malformed or contradictory bytes pass exactly',()=>{
 const wire=z.gzipSync(plain);
 const coded=http(wire,{headers:contentHeaders(wire,[['Content-Encoding','gzip'],['Vary','Accept-Encoding']])});
 const x=changed(coded);
 assert.deepEqual(h(x.headers,'content-encoding'),['gzip']);
 assert.deepEqual(h(x.headers,'vary'),['Accept-Encoding']);
 content(z.gunzipSync(x.body));
 const corrupt=Buffer.from(wire);corrupt[corrupt.length-8]^=1;
 for(const body of [corrupt,wire.subarray(0,wire.length-2),plain,Buffer.concat([wire,B('leftover')])]){
  same(http(body,{headers:contentHeaders(body,[['Content-Encoding','gzip']])}));
 }
 same(http(wire));
 same(http(wire,{headers:contentHeaders(wire,[['Content-Encoding','gzip'],['content-encoding','gzip']])}));
});
t('malformed or partly valid JSON, invalid UTF-8 and selected side all-removal roll back exact headers and bytes',()=>{
 const bad=[
  text+' true',
  text.replace('"before":1e400','"before":1e400,"b\\u0065fore":4'),
  text.replace('"foreign":','"__pr\\u006fto__":'),
  text.replace('"side":{"cards":['+other+', '+ad+']}','"side":{"cards":['+ad+']}'),
 ];
 for(const b of bad)same(http(B(b)));
 const malformed=Buffer.concat([B('{"cards":['+ad+','),Buffer.from([0xf0,0x80]),B('],"side":{"cards":[]}}')]);
 same(http(malformed));
});
t('host-dechunked complete entity is rewritten with new byte length; misleading hop/format markers preserve',()=>{
 const x=http(plain,{headers:[['Content-Type','application/json; CHARSET="UTF-8"'],['Transfer-Encoding','chunked']],trailers:[]});
 const r=changed(x);content(r.body);
 same(http(plain,{headers:x.headers}));
 same(http(plain,{headers:x.headers,trailers:[['X-Lab-Trailer','true']]}));
 for(const extra of [
  [['Location','/next']], [['Content-Location','/from-cache']], [['Trailer','X-Lab-Trailer']],
  [['Connection','X-Lab']], [['Transfer-Encoding','gzip, chunked']],
 ])same(http(plain,{headers:[...contentHeaders(plain),...extra]}));
 same(http(plain,{headers:[['Content-Type','application/json']]}));
});
t('mixed compression stack is rebuilt in declared order and no incorrect stack can modify',()=>{
 const wire=z.brotliCompressSync(z.gzipSync(plain));
 const good=http(wire,{headers:contentHeaders(wire,[['Content-Encoding','gzip, br']])});
 const x=changed(good);
 assert.deepEqual(h(x.headers,'content-encoding'),['gzip, br']);
 content(z.gunzipSync(z.brotliDecompressSync(x.body)));
 for(const unsupported of ['br, gzip','identity, gzip','gzip, gzip','gzip;level=1, br','gzip, br, deflate, gzip']){
  same(http(wire,{headers:contentHeaders(wire,[['Content-Encoding',unsupported]])}));
 }
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
