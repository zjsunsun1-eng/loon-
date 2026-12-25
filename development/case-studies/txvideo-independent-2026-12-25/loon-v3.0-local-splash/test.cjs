'use strict';const fs=require('fs'),vm=require('vm'),z=require('zlib'),assert=require('assert/strict');
const old=fs.readFileSync('live-v29.js','utf8'),next=fs.readFileSync('txvideo-independent-v3.0.js','utf8');
const utils={gzip:b=>new Uint8Array(z.gzipSync(b)),ungzip:b=>new Uint8Array(z.gunzipSync(b))};
const args={detail:true,feed:true,video:true,splash:true,feedcache:true,videocache:true,splashquic:true,diagnostic:false};
const C={Uint8Array,DataView,BigInt,$utils:utils};vm.createContext(C);vm.runInContext(next.replace('let done={};let diagnostic=false;','globalThis.x={jframe,jo,jb,jstr};return;let done={};let diagnostic=false;'),C);
function parse(b){let f=C.x.jframe(new Uint8Array(b)),j=C.x.jo(f.fs,1,7);return {f,j,v:JSON.parse(Buffer.from(j.data).toString('utf8'))}}
function encode(b,v){let {f,j}=parse(b);return Buffer.from(C.x.jb(new Uint8Array(b),f,f.fs.map(x=>x===j?C.x.jstr(x.tag,new Uint8Array(Buffer.from(JSON.stringify(v)))):x.raw)))}
function execute(code,e,b,a){let calls=[];vm.runInNewContext(code,{$request:{url:e.request.url,method:e.request.method},$response:{body:new Uint8Array(b),status:e.response.status,headers:{}},$argument:a,$utils:utils,$done:d=>calls.push(d),Uint8Array,DataView,BigInt});assert.equal(calls.length,1);assert.equal(Object.keys(calls[0].headers||{}).length,0);return Buffer.from(calls[0].body??b)}
let stats={files:[],requests:0,matched:0,disabled_equal:0,enabled_unchanged:0,only_new_field:0,isolated_switch:0,synthetic_cases:0,actual_configs:0};let sample;
for(let f of fs.readdirSync('har-check').sort()){
 let es=JSON.parse(fs.readFileSync('har-check/'+f)).log.entries;stats.files.push({name:f,requests:es.length});stats.requests+=es.length;
 for(let e of es){
  if(!/^https?:\/\/(i\.video\.qq\.com|iacc\.qq\.com|iconn-acc\.video\.qq\.com)\/(?:\?[^#]*)?$/.test(e.request.url)||e.request.method!=='POST')continue;
  let c=e.response.content,b=Buffer.from(c?.text||'',c?.encoding==='base64'?'base64':'utf8');stats.matched++;
  let prev=execute(old,e,b,args),off=execute(next,e,b,{...args,splashlocal:false}),on=execute(next,e,b,{...args,splashlocal:true});
  assert.ok(prev.equals(off));stats.disabled_equal++;
  if(b.length>=11&&b[0]===19&&b.readUIntBE(8,3)===129513){
    let a=parse(prev),n=parse(on),orig=parse(b);stats.actual_configs++;sample??={e,b};
    const val=a.v.splashConfig?.disableLocalOrderSelection;
    if(val===false){a.v.splashConfig.disableLocalOrderSelection=true;assert.deepEqual(n.v,a.v);stats.only_new_field++;}else{assert.ok(prev.equals(on));stats.enabled_unchanged++;}
    let only=execute(next,e,b,{diagnostic:false,splashlocal:true});if(orig.v.splashConfig?.disableLocalOrderSelection===false){orig.v.splashConfig.disableLocalOrderSelection=true;assert.deepEqual(parse(only).v,orig.v)}else assert.ok(only.equals(b));stats.isolated_switch++;
  }else{assert.ok(prev.equals(on));stats.enabled_unchanged++;}
 }
}
assert.ok(sample&&stats.only_new_field>0);
const {e,b}=sample;
for(const mode of ['missing','wrong_type','already_true','no_splash','malformed_length','truncated']){
 let x;const v=parse(b).v;
 if(mode==='missing'){delete v.splashConfig.disableLocalOrderSelection;x=encode(b,v)}
 else if(mode==='wrong_type'){v.splashConfig.disableLocalOrderSelection='false';x=encode(b,v)}
 else if(mode==='already_true'){v.splashConfig.disableLocalOrderSelection=true;x=encode(b,v)}
 else if(mode==='no_splash'){delete v.splashConfig;x=encode(b,v)}
 else if(mode==='malformed_length'){x=Buffer.from(b);x[4]^=1}
 else{x=b.subarray(0,b.length-2)}
 assert.ok(execute(next,e,x,{diagnostic:false,splashlocal:true}).equals(x),mode);stats.synthetic_cases++;
}
console.log(JSON.stringify(stats,null,2));
