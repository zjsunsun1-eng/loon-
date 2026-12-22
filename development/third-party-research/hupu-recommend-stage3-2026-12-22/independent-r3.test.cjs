'use strict';
const T=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),z=require('node:zlib'),path=require('node:path');
const source=fs.readFileSync(process.env.HUPU_SOURCE||path.join(__dirname,'hupu-recommend-lab-r3.js'),'utf8');
const base='https://bbs.mobileapi.hupu.com/1/1.2/bbsallapi/recommend/v2/getRecommendList';
const slot=(p='32')=>({is_ad:1,position:p,ad_type:'20000'+p});
const fixture=(arr=[slot()])=>Buffer.from(' {"result":{"ad_page_id":"bbs.recommend","data":[{"id":90071992547409931234,"n":1.2300,"name":"\\u0041","emoji":"😀"}],"ad_flow":'+JSON.stringify(arr)+',"inside_pop":{"k":true},"cursor":"q"}} ');
function run(bytes=fixture(), {req={},res={},heads={},arg={recommend_lab_r3:true}}={}){
 const calls=[],logs=[], b=Buffer.from(bytes);
 const request=Object.defineProperties({url:base,method:'GET'},Object.getOwnPropertyDescriptors(req));
 const response=Object.defineProperties({status:200,body:new Uint8Array(b),headers:{'Content-Type':'application/json',...heads}},Object.getOwnPropertyDescriptors(res));
 const v={$request:request,$response:response,$argument:arg,
  Uint8Array,$done:x=>calls.push(x),console:{log:x=>logs.push(x)}};
 vm.runInNewContext(source,v,{timeout:3000});
 A.equal(calls.length,1);
 const o=calls[0];A.ok(Object.keys(o).every(k=>k==='body'));
 return {body:o.body?Buffer.from(o.body):null,logs};
}
function off(a={}){A.equal(run(undefined,a).body===null,true);}
T('positive identity-without-length, gzip-metadata/no-length same text bytes',()=>{
 const i=run().body,g=run(undefined,{heads:{'Content-Encoding':'gzip'}}).body;
 A.ok(i); A.deepEqual(g,i); A.match(i.toString(),/90071992547409931234/);
 for(const t of ['1.2300','\\u0041','😀','"inside_pop":{"k":true}','"cursor":"q"'])A.ok(i.includes(t));
 A.deepEqual(JSON.parse(i).result.ad_flow,[]);
});
T('actual compressed and conflicting length are opaque',()=>{
 A.equal(run(z.gzipSync(fixture()),{heads:{'Content-Encoding':'gzip'}}).body,null);
 off({heads:{'Content-Encoding':'gzip','Content-Length':String(fixture().length)}});
 off({heads:{'Content-Length':'16'}});off({heads:{'Content-Encoding':'gzip, br'}});
 off({heads:{'Content-Encoding':'br'}});off({heads:{'Content-Length':'0001'}});
});
T('strict aliases and controls; accepted fresh pagination query',()=>{
 A.ok(run(undefined,{req:{url:base+'?page=2&cursor=abc%3D'}}).body);
 for(const url of [base+'#',base+'/',base+'-alt',base+'\t',base.replace('/1.2/','/../1.2/'),
  base.replace('https:', 'http:'),base.replace('.com/','.com:443/'),base.replace('/1.2/','/1..2/'),base.replace('bbs.mobileapi','games.mobileapi')])off({req:{url}});
 off({req:{method:'POST'}});off({res:{status:206}});
});
T('strict flags and probe non-writing',()=>{
 for(const arg of [{},{recommend_lab_r3:false},{recommend_lab_r3:'true'},Object.create({recommend_lab_r3:true}),null])off({arg});
 const p=run(undefined,{arg:{recommend_lab_r3:true,recommend_probe_r3:true}});
 A.equal(p.body,null);A.equal(p.logs.length,1);A.match(p.logs[0],/valid-json/);
});
T('mixed unknown, unique positive placements and lexical survivor protections',()=>{
 const unknown=[null,{'is_ad':1,ad_type:'2000052',position:'52',future:'保留'},['keep'],{...slot('62'),is_ad:true},{...slot('72'),position:'82'}];
 const out=run(fixture([slot(),...unknown,slot('42')])).body;
 A.ok(out);A.deepEqual(JSON.parse(out).result.ad_flow,unknown);
 A.ok(out.includes('"保留"')); A.ok(out.includes('90071992547409931234'));
});
T('invalid UTF8, duplicate decoded keys, malformed input, boundary protect complete original',()=>{
 const raw=fixture().toString();
 for(const b of [Buffer.from(raw.slice(0,-3)), Buffer.from(raw.replace('"cursor":"q"','"cursor":"q","cur\\u0073or":"other"')),
  Buffer.from(raw.replace('"data":[{','"data":[null,{')),Buffer.from(raw+' '.repeat(262144)),
  Buffer.from(raw.replace('😀','REPLACE')).map((v,i,a)=>a[i]===82&&a[i+1]===69?192:v)])A.equal(run(b).body,null);
});
T('abnormal response headers, Range and trailers bypass',()=>{
 for(const heads of [{'content-type':'application/json'},{'Content-Type':'text/html'},{ETag:'"x"'},{Connection:'x-internal'},
 {'Content-Digest':'sha-256=:fake:'},{Vary:'*'},{'Content-Type':'application/json\r\nX-Fake:1'},{Trailer:'x-lab'},{'Content-Range':'bytes 0-1/2'}])off({heads});
 off({req:{headers:{RaNgE:'bytes=0-511'}}});off({res:{h2_trailers:{'X-Tag':'1'}}});
});
T('response no-transform is fail-open',()=>off({heads:{'Cache-Control':'public, no-transform'}}));
T('request no-transform and duplicate cache-control are fail-open',()=>{
 off({req:{headers:{'cAcHe-Control':'No-Transform'}}});
 off({req:{headers:{'Cache-Control':'max-age=1','cache-control':'max-age=2'}}});
});
T('request conditional is fail-open',()=>off({req:{headers:{'If-None-Match':'"x"'}}}));
T('body-only edit must not leave a stale Last-Modified validator',()=>off({heads:{'Last-Modified':'Thu, 01 Jan 1970 00:00:01 GMT'}}));
T('throwing getters fail closed and still call done once',()=>{
 off({res:{get body(){throw Error('synthetic');}}});off({req:{get url(){throw Error('synthetic');}}});
 off({arg:{get recommend_lab_r3(){throw Error('synthetic');}}});
});
T('Set-Cookie on response prevents edit; unused request Cookie accessor not inspected',()=>{
 off({heads:{'Set-Cookie':'lab=fixture'}});
 let n=0; const headers={get Cookie(){n++;throw Error('synthetic');}};
 A.ok(run(undefined,{req:{headers}}).body); A.equal(n,0);
});
T('repeat confirmed position or unknown extension in same position rescinds all edits',()=>{
 A.equal(run(fixture([slot(),slot('42'),slot()])).body,null);
 A.equal(run(fixture([slot(),{...slot(),unfamiliar:true},slot('42')])).body,null);
});
