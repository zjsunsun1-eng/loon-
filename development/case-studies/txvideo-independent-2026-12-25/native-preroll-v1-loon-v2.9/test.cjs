'use strict';const fs=require('fs'),vm=require('vm'),z=require('zlib'),assert=require('assert/strict');
const request=fs.readFileSync('tx1332/txvideo-independent-v2.9-request.js','utf8'),old=fs.readFileSync('tx1318/txvideo-independent-v2.8.js','utf8'),next=fs.readFileSync('tx1332/txvideo-independent-v2.9.js','utf8');
const storage=new Map(),store={read:k=>storage.get(k),write:(v,k)=>(storage.set(k,v),true)},args={detail:true,feed:true,video:true,splash:true,feedcache:true,videocache:true,splashquic:true,diagnostic:true};
function req(e,b,st=store){let done=[],before=Buffer.from(b);vm.runInNewContext(request,{$request:{url:e.request.url,method:e.request.method,body:b},$persistentStore:st,$done:d=>done.push(d),Uint8Array});assert.equal(done.length,1);assert.equal(Object.keys(done[0]).length,0);assert.ok(before.equals(Buffer.from(b)));}
function res(script,e,b,st=store,arg=args){let done=[];vm.runInNewContext(script,{$request:{url:e.request.url,method:e.request.method},$response:{body:new Uint8Array(b),status:e.response.status,headers:{}},$argument:arg,$utils:{gzip:b=>new Uint8Array(z.gzipSync(b)),ungzip:b=>new Uint8Array(z.gunzipSync(b))},$persistentStore:st,$done:d=>done.push(d),Uint8Array,DataView,BigInt});assert.equal(done.length,1);return {b:Buffer.from(done[0].body??b),h:done[0].headers??{}};}
let stats={requestFrames:0,playRequests:0,configRequests:0,preloadRequests:0,correlated:0,responses:0,changed:0,malformedRequestCases:0};
for(let f of fs.readdirSync('.').filter(x=>/^tx14\d\d$/.test(x)).flatMap(x=>fs.readdirSync(x).filter(y=>y.endsWith('.har')).map(y=>x+'/'+y))){
for(let e of JSON.parse(fs.readFileSync(f)).log.entries){
 if(!/^https?:\/\/(i\.video|iacc)\.qq\.com\//i.test(e.request.url))continue;
 if(/^https?:\/\/iacc\.qq\.com\//.test(e.request.url)&&e.request.postData?.encoding==='base64'){
  const b=Buffer.from(e.request.postData.text,'base64'), cmd=b.readUIntBE(8,3);req(e,new Uint8Array(b));stats.requestFrames++;
  const d=store.read('dot.txvideo.v29.last-request');
  assert.ok(d.includes('cmd='+cmd+';'));
  if(cmd===129278)stats.playRequests++;
  if(cmd===129513)stats.configRequests++;
  if(cmd===89205)stats.preloadRequests++;
  const c=e.response.content;
  if(c?.encoding==='base64'&&c?.text){const rb=Buffer.from(c.text,'base64');if(rb[0]===19&&rb.length>=11){assert.equal(rb.readUIntBE(8,3),cmd);stats.correlated++;}}
  if(stats.requestFrames===1){
    let invalid=[b.subarray(0,10),Buffer.from(b),Buffer.from(b)];invalid[1][4]^=1;invalid[2][89]^=1;
    for(const bad of invalid){req(e,new Uint8Array(bad));assert.ok(store.read('dot.txvideo.v29.last-request').includes('unrecognized'));stats.malformedRequestCases++;}
    req(e,new Uint8Array(b));
    req(e,new Uint8Array(b),{write(){throw Error('store failure')}});
  }
 }
 let c=e.response.content,b=Buffer.from(c?.text??'',c?.encoding==='base64'?'base64':'utf8');
 let a=res(old,e,b),n=res(next,e,b);assert.ok(a.b.equals(n.b));if(!b.equals(n.b))stats.changed++;stats.responses++;
 assert.ok('X-Dot-TXV-Last-Request' in n.h);assert.equal(n.h['X-Dot-TXV-Sent-Play'],store.read('dot.txvideo.v29.sent.129278')||'none');
 let prev=storage.size,o=res(next,e,b,store,{...args,diagnostic:false});assert.ok(o.b.equals(a.b));assert.equal(Object.keys(o.h).length,0);assert.equal(storage.size,prev);
 }
}
assert.equal(stats.malformedRequestCases,3);
assert.equal(stats.preloadRequests,0);
assert.ok(stats.playRequests>=9);
console.log(JSON.stringify(stats));
