'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {scanJSON}=require('./scanner/data-policy.cjs');
const [rawDir,jsPath,pluginPath]=process.argv.slice(2);
const source=fs.readFileSync(jsPath,'utf8'),plugin=fs.readFileSync(pluginPath,'utf8');
const key='recommend_lab_r3';assert.match(plugin,/^recommend_lab_r3\s*=\s*switch,true,/m);
const rule=plugin.split('\n').find(x=>x.startsWith('response if ')&&x.includes('then script(')&&x.includes('recommend_lab_r3'));assert.ok(rule);
const routeLiteral=rule.match(/\$\{url\}\s*~=\s*\/((?:\\.|[^/])+)\/([a-z]*)/);assert.ok(routeLiteral);
const urlMatch=new RegExp(routeLiteral[1],routeLiteral[2]);
const cType=/^application\/json(?:[ \t]*;[ \t]*charset[ \t]*=[ \t]*(?:utf-8|"utf-8"))?$/i;
const caps={capturedRequests:0,hupu:0,matchedOn:0,matchedOff:0,modified:0,removed:0,postsPreserved:0,wholeOutsideAdFlowExact:0,offExact:0,repeatExact:0,wetExact:0,invalidPass:0,scriptDoneExactlyOnce:0,decodedGzipNoCL:0};
const times={on:[],off:[]};const cpu={on:0,off:0};
const compiled=new vm.Script(source,{filename:path.basename(jsPath)});
const files=[['1306_1797239088276.har','2026-12-14 17:07:13'],['1308_1797239518208.har','2026-12-14 17:15:10'],['1322_1797311272795.har','2026-12-15 13:09:13']];
function hdr(x){let h=Object.create(null),keys=new Set;for(const v of x.response.headers||[]){const k=v.name.toLowerCase();if(keys.has(k))throw Error('duplicate header');keys.add(k);h[v.name]=v.value;}return h;}
function val(h,k){const p=Object.keys(h).find(x=>x.toLowerCase()===k);return p===undefined?undefined:h[p];}
function body(x){const c=x.response.content;const b=c.encoding==='base64'?Buffer.from(c.text,'base64'):Buffer.from(c.text);assert.equal(b.length,c.size);assert.ok(Buffer.from(b.toString('utf8')).equals(b));return b;}
function run(request,response,enabled){
 const calls=[];const a={[key]:enabled};const context={Uint8Array,$request:request,$response:response,$argument:a,$done:x=>calls.push(x),console:{log:()=>{}}};
 compiled.runInNewContext(context,{timeout:3000});
 assert.equal(calls.length,1);caps.scriptDoneExactlyOnce++;
 const r=calls[0];assert.ok(r&&typeof r==='object');
 if(Object.hasOwn(r,'body')){assert.equal(Object.keys(r).length,1);assert.ok(r.body instanceof Uint8Array);return Buffer.from(r.body);}
 assert.equal(Object.keys(r).length,0);return null;
}
function redact(s){const root=scanJSON(s);const n=root.fields.get('result').fields.get('ad_flow');return s.slice(0,n.start)+'[]'+s.slice(n.end);}
const results=[];
for(const [filename,upload] of files){
 let f=JSON.parse(fs.readFileSync(path.join(rawDir,filename),'utf8'));const stats={har:filename.split('_')[0],upload,requests:f.log.entries.length,matched:0,modified:0,removed:0,posts:0,wet:0};caps.capturedRequests+=stats.requests;
 for(const x of f.log.entries){
  let u;try{u=new URL(x.request.url)}catch{continue}
  if(u.hostname.endsWith('.hupu.com')||u.hostname==='hupu.com')caps.hupu++;
  const isTarget=urlMatch.test(x.request.url)&&x.request.method==='GET'&&x.response.status===200&&cType.test((x.response.headers||[]).find(h=>h.name.toLowerCase()==='content-type')?.value||'');
  const isWet=u.hostname==='bbs.mobileapi.hupu.com'&&u.pathname.endsWith('/topics/getTopicThreads')&&u.searchParams.getAll('topic_id').join(',')==='177';
  if(!isTarget&&!isWet)continue;
  const h=hdr(x),b=body(x),req={url:x.request.url,method:x.request.method,headers:Object.fromEntries((x.request.headers||[]).filter(y=>/^(range|if-|cache-control)/i.test(y.name)).map(y=>[y.name,y.value]))},res={status:x.response.status,headers:h,body:new Uint8Array(b),h2_trailers:{}};
  if(isWet){stats.wet++;caps.wetExact++;assert.equal(run(req,res,true),null);continue;}
  caps.matchedOn++;stats.matched++; // config flag OFF means no native invocation; direct script guard checked in addition.
  assert.equal(run(req,res,false),null);caps.offExact++;
  if(val(h,'content-encoding')?.toLowerCase()==='gzip'&&val(h,'content-length')===undefined){assert.ok(!(b[0]===31&&b[1]===139));caps.decodedGzipNoCL++;}
  const after=run(req,res,true);
  if(!after)continue;
  caps.modified++;stats.modified++;
  const before=b.toString('utf8'),s=after.toString('utf8'),x1=JSON.parse(before),x2=JSON.parse(s);
  assert.equal(redact(before),redact(s),'outside ad_flow must be byte-exact');
  caps.wholeOutsideAdFlowExact++;
  const count=x1.result.ad_flow.length-x2.result.ad_flow.length;caps.removed+=count;stats.removed+=count;assert.ok(count>0);
  assert.deepEqual(x1.result.data,x2.result.data);stats.posts+=x1.result.data.length;caps.postsPreserved+=x1.result.data.length;
  assert.deepEqual(x1.result.ad_poster,x2.result.ad_poster);assert.deepEqual(x1.result.ad_inside_pop,x2.result.ad_inside_pop);
  assert.equal(run(req,{...res,body:new Uint8Array(after)},true),null);caps.repeatExact++;
  for(const modified of [{...res,status:500},{...res,body:new Uint8Array(Buffer.from(before.slice(0,-1)))},{...res,headers:{...h,'Content-Digest':'invalid'}}]){
    assert.equal(run(req,modified,true),null);caps.invalidPass++;
  }
  for(let i=0;i<35;i++){
   const start=process.hrtime.bigint(),cpu0=process.cpuUsage();const on=run(req,res,true),du=process.cpuUsage(cpu0),elapsed=Number(process.hrtime.bigint()-start)/1e6;
   assert.ok(on&&on.equals(after));if(i>=5){times.on.push(elapsed);cpu.on+=du.user+du.system;}
   const startOff=process.hrtime.bigint(),cpu1=process.cpuUsage();assert.equal(run(req,res,false),null);const df=process.cpuUsage(cpu1),elapsedOff=Number(process.hrtime.bigint()-startOff)/1e6;
   if(i>=5){times.off.push(elapsedOff);cpu.off+=df.user+df.system;}
  }
 }
 results.push(stats);
}
function quantile(a){a.sort((x,y)=>x-y);let at=p=>a[Math.ceil(a.length*p)-1];return {n:a.length,p50:at(.5),p95:at(.95),p99:at(.99)}}
console.log(JSON.stringify({scope:'actual historical decoded HAR body with actual target header metadata; offline VM of candidate Loon globals / ECMAScript regex; NOT actual Loon script engine or actual HTTP transport, no raw logged',files:results,counts:caps,timingMs:{on:quantile(times.on),off:quantile(times.off)},cpuMs:{on:cpu.on/1000,off:cpu.off/1000},processMaxRSSKiB:process.resourceUsage().maxRSS,node:process.version,script:path.basename(jsPath),plugin:path.basename(pluginPath)},null,2));
