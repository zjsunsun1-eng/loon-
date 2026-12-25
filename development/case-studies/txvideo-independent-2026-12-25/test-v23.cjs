'use strict';
const fs=require('fs'),vm=require('vm'),z=require('zlib'),assert=require('assert/strict');
const old=fs.readFileSync('tx1216/txvideo-independent-v2.1.js','utf8'),next=fs.readFileSync('tx1230/txvideo-independent-v2.3.js','utf8');
const all={detail:true,feed:true,video:true,splash:true,feedcache:true,videocache:true,splashquic:true,diagnostic:true};
const store=new Map(), notices=[];
function run(code,e,b,args,s=store,notification=notices,fail=false){
 let done,calls=0,logs=[];
 vm.runInNewContext(code,{$request:{url:e.request.url,method:e.request.method,headers:{Cookie:'PRIVATE_TOKEN_MARKER'}},$response:{body:new Uint8Array(b),status:e.response.status},$argument:args,Uint8Array,DataView,$utils:{gzip:x=>new Uint8Array(z.gzipSync(x)),ungzip:x=>new Uint8Array(z.gunzipSync(x,{maxOutputLength:16*1024*1024}))},$persistentStore:{read:k=>s.get(k),write:(v,k)=>{if(fail)throw Error('blocked');s.set(k,v);return true}},$notification:{post:(...v)=>notification.push(v)},console:{log:l=>logs.push(l)},$done:o=>{done=o;calls++}},{timeout:3000});
 assert.equal(calls,1);return{b:done.body?Buffer.from(done.body):b,logs};
}
let count=0,modified=0,eligible=0;
for(let f of ['tx1445/1445_1798166400085.har','tx1448/1448_1798167930230.har','tx1451/1451_1798168862545.har'])for(let e of JSON.parse(fs.readFileSync(f)).log.entries){
 let b=Buffer.from(e.response.content?.text||'',e.response.content?.encoding==='base64'?'base64':'utf8');
 if(!/^https?:\/\/(i\.video|iacc)\.qq\.com\//i.test(e.request.url))continue;
 const a=run(old,e,b,all),c=run(next,e,b,all);
 assert.ok(a.b.equals(c.b)); assert.equal(c.logs.length,1);
 assert.ok(!c.logs[0].includes('PRIVATE_TOKEN_MARKER'));
 const d=JSON.parse(c.logs[0].slice(7));if(d.changed)modified++;
 let no=[],disabled=run(next,e,b,{...all,diagnostic:false},new Map(),no);
 assert.ok(disabled.b.equals(c.b));assert.equal(disabled.logs.length,0);assert.equal(no.length,0);
 assert.ok(run(next,e,b,all,new Map(),[],true).b.equals(c.b));
 count++;
}
assert.ok(notices.length>0&&notices.length<=4);assert.ok(!JSON.stringify(notices).includes('PRIVATE_TOKEN_MARKER'));
let a={request:{url:'http://iacc.qq.com/',method:'POST'},response:{status:200}};
let absent=[];run(next,a,Buffer.from([1]),undefined,new Map(),absent);assert.equal(absent.length,1);assert.ok(absent[0][2].includes('args=undefined'));
console.log(JSON.stringify({requests:count,modified,notifications:notices.length,categories:notices.map(n=>n[1]),disabled_no_notification:true,storage_error_original_output:true,missing_argument_diagnostic:true,privacy:true,byte_equal:true}));
