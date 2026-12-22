'use strict';
const T=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),z=require('node:zlib');
const [baseFile,pluginFile,navFile,sourceFile,r3File,originalNavFile]=process.argv.slice(2);
if([baseFile,pluginFile,navFile,sourceFile,r3File,originalNavFile].some(x=>!x))throw Error('node compat-independent.test.cjs BASE.plugin CAND.plugin NAV.js RECOMMEND.js PINNED-R3.js PINNED-NAV.js');
const load=f=>fs.readFileSync(f,'utf8');
function cfg(x){
 const out={};let section='meta';
 for(const l of x.split(/\r?\n/)){
  const s=l.match(/^\[(.+)\]$/);if(s){section=s[1].toLowerCase();if(out[section])throw Error('duplicate section '+section);continue;}
  if(l.trim()&&(!l.trim().startsWith('#')||section==='meta'))(out[section]??=[]).push(l);
 }
 return out;
}
const base=cfg(load(baseFile)),cand=cfg(load(pluginFile));
const additional=cand.argument.filter(l=>!base.argument.includes(l));
const flag=additional[0]?.match(/^(\w+)\s*=\s*switch,true(?:,|$)/)?.[1];
const mirror=base.script[0].replace('script-path=https://loon-sunsun.vercel.app/','script-path=https://hupu-compat-sunsun.vercel.app/');
const scripts=cand.script.filter(l=>l!==mirror), n=scripts[0];
const url='https://bbs.mobileapi.hupu.com/1/1.2/bbsallapi/recommend/v2/getRecommendList';
const nav='https://games.mobileapi.hupu.com/1/1.2/bpldeviceapi/device/v1/nav/detail?foo=7&topNavVersion=42&x=yes';
const body=Buffer.from(' {"result":{"ad_page_id":"bbs.recommend","data":[{"id":90071992547409931234,"n":1.23000,"title":"普通帖"}],"ad_flow":[{"position":"32","ad_type":"2000032","is_ad":1},{"position":"42","ad_type":"2000042","is_ad":1,"next":"保留"}],"cursor":"next","poster":{"asset":true},"inside_pop":{"unknown":true}}} ');
const navSource=load(navFile),recoSource=load(sourceFile);
function evaluate(s,req,res,arg){
 const calls=[], logs=[];
 const globals={$request:req,$response:res,$argument:arg,$done:v=>calls.push(v),Uint8Array,console:{log:x=>logs.push(x)}};
 vm.runInNewContext(s,globals,{timeout:3000});A.equal(calls.length,1);return {result:calls[0],logs};
}
function response({req={},heads={},b=body,status=200,arg={[flag]:true}}={}){
 return evaluate(recoSource,{url,method:'GET',...req},{status,body:new Uint8Array(b),headers:{'Content-Type':'application/json',...heads}},arg).result;
}
function extractRx(line){
 const a=line.match(/(?:\$\{url\}\s*~=\s*\/|^http-request\s+)(.+?)(?:(?<!\\)\/([ims]*)\s+(?:&&|then)|\s+script-path=)/);
 A.ok(a,'native line guard expected');
 return new RegExp(a[1],a[2]||'');
}
T('pinned base is exactly 40 ordered arguments, 49 rewrites, one request script, three MitM hosts',()=>{
 A.equal(base.argument.length,40);A.equal(base.rewrite.length,49);A.ok(base.rewrite.every(l=>l.startsWith('response if ')));
 A.equal(base.script.length,1);A.match(base.script[0],/^http-request /);
 A.equal(base.mitm.length,1);A.equal(base.mitm[0].split('=')[1].split(',').length,3);
});
T('compat exactly adds one default true flag and one response; original settings immutable',()=>{
 A.equal(additional.length,1);A.ok(flag);A.deepEqual(cand.argument.filter(l=>l!==additional[0]),base.argument);
 A.deepEqual(cand.rewrite,base.rewrite);A.deepEqual(cand.mitm,base.mitm);
 A.equal(scripts.length,1);A.deepEqual(cand.script.filter(l=>l!==n),[mirror]);
 A.deepEqual(Object.keys(cand).sort(),Object.keys(base).sort());
 A.equal(flag,'recommend_lab_r3');
 A.match(n,/^response if /);A.ok(n.includes('enable=${'+flag+'}'));A.ok(n.includes('{${'+flag+'}}'));
 for(const x of ['${request.method} == "GET"','${response.status} == 200',"Content-Type",'requires_body=true','binary_body_mode=true'])A.ok(n.includes(x),x);
 A.match(n,/script\("https:\/\/hupu-compat-sunsun\.vercel\.app\/[^"?#]+\.js\?v=[A-Za-z0-9._-]+"/);
});
T('all 50 original URL guards and both script directions on synthetic target and adjacent paths',()=>{
 const reco=extractRx(n), old=extractRx(base.script[0]);
 A.equal(reco.test(url+'?cursor=2'),true);A.equal(reco.test(nav),false);
 A.equal(old.test(nav),true);A.equal(old.test(url),false);
 for(const suffix of ['#','/','-other','\n'])A.equal(reco.test(url+suffix),false,suffix);
 for(const p of [url,url+'?cursor=2'])for(const rule of [...base.rewrite,...base.script])A.equal(extractRx(rule).test(p),false,'old URL guard overlaps');
 const result=evaluate(navSource,{url:nav});
 A.equal(result.result.url,nav.replace('Version=42','Version=0'));
});
T('both staged scripts are byte-identical to their pinned independent sources',()=>{
 A.deepEqual(fs.readFileSync(sourceFile),fs.readFileSync(r3File));
 A.deepEqual(fs.readFileSync(navFile),fs.readFileSync(originalNavFile));
});
T('positive native adapter simulation preserves old navigation and new body/protected byte lexemes',()=>{
 const result=response();A.deepEqual(Object.keys(result),['body']);
 const x=Buffer.from(result.body);
 for(const v of ['90071992547409931234','1.23000','普通帖','保留','"cursor":"next"','"poster":{"asset":true}','"inside_pop":{"unknown":true}'])A.ok(x.includes(v),v);
 A.equal(x.includes('2000032'),false);A.equal(JSON.parse(x).result.ad_flow.length,1);
 A.equal(Object.keys(response({req:{url:nav}})).length,0);
});
T('wrong envelope, OFF, conditional, stale cache and true compressed are exactly no-op',()=>{
 for(const p of [{arg:{[flag]:false}},{arg:{}},{arg:{[flag]:'true'}},{req:{headers:{If:'"x"','If-None-Match':'"etag"'}}},{req:{method:'POST'}},
 {status:206},{heads:{'Content-Encoding':'br'}},{heads:{'Content-Encoding':'gzip','Content-Length':String(body.length)}},
 {heads:{'Last-Modified':'Wed, 01 Jan 2031 00:00:00 GMT'}},{heads:{'Cache-Control':'no-transform'}},{heads:{'Set-Cookie':'x=synthetic'}},{b:z.gzipSync(body),heads:{'Content-Encoding':'gzip'}}]){
  A.equal(Object.keys(response(p)).length,0);
 }
 A.ok(response({heads:{'Content-Encoding':'gzip'}}).body);
});
T('HTTP condition and slot negatives do not blur other three research features into candidate',()=>{
 const score='https://games.mobileapi.hupu.com/1/1.2/bplbffapi/device/v1/nav/content?slot=1';
 const reward='https://bbs.mobileapi.hupu.com/1/1.2/reward/view';
 const topic='https://bbs.mobileapi.hupu.com/1/1.2/topics/177';
 for(const u of [score,reward,topic]){A.equal(extractRx(n).test(u),false);A.equal(Object.keys(response({req:{url:u}})).length,0);}
 const duplicate=Buffer.from(body.toString().replace('"cursor":"next"','"cursor":"next","cur\\u0073or":"wrong"'));
 A.equal(Object.keys(response({b:duplicate})).length,0);
});
