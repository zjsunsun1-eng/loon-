'use strict';
const fs=require('fs'),vm=require('vm'),z=require('zlib'),assert=require('assert/strict'),w=require('../txvideo-self-vs-zen-2026-12-25/protocol-study/wire.cjs');
const v1=fs.readFileSync('txvideo-independent-v1.js','utf8'),v2=fs.readFileSync('txvideo-independent-v2.js','utf8');
const old={detail:true,feed:true,video:true,splash:true},keys=['feedcache','videocache','splashquic'],all={...old,feedcache:true,videocache:true,splashquic:true},none=Object.fromEntries(Object.keys(all).map(k=>[k,false]));
const changes=[['feedAdConfig','enableFilterCachedFeedsAd',true],['insideVideoAdConfig','enableVideoCache',false],['splashConfig','isQuicNetworkFrame',false]];
function run(code,e,b,flags){let out,calls=0;vm.runInNewContext(code,{$request:{url:e.request.url,method:e.request.method},$response:{body:new Uint8Array(b),status:e.response.status},$argument:flags,Uint8Array,DataView,$utils:{gzip:x=>new Uint8Array(z.gzipSync(x)),ungzip:x=>new Uint8Array(z.gunzipSync(x,{maxOutputLength:16*1024*1024}))},$done:o=>{calls++;out=o}}, {timeout:3000});assert.equal(calls,1);return out.body?Buffer.from(out.body):b}
let summary=[];for(let path of process.argv.slice(2)){
let es=JSON.parse(fs.readFileSync(path)).log.entries,s={path:path.split('/').at(-1),requests:es.length,v1Modified:0,v2Modified:0,newConfig:0,oldEquivalence:0,switchChecks:0,unchangedPlayback:0,malformedChecks:0};
for(let [i,e]of es.entries()){
 let b=Buffer.from(e.response.content?.text||'',e.response.content?.encoding==='base64'?'base64':'utf8'),h=new URL(e.request.url).hostname;
 let a=run(v1,e,b,old),r=run(v2,e,b,all),off=run(v2,e,b,old);assert.ok(a.equals(off),'old-equivalence '+i);s.oldEquivalence++;
 assert.ok(run(v2,e,b,none).equals(b),'all-off '+i);
 if(!a.equals(b))s.v1Modified++;
 if(!r.equals(b))s.v2Modified++;
 if(!['i.video.qq.com','iacc.qq.com'].includes(h)){assert.ok(r.equals(b));if(/^(video|audio)\//.test(e.response.content?.mimeType||'')||h==='svv.video.qq.com')s.unchangedPlayback++;}
 if(a.equals(r))continue;
 assert.equal(h,'iacc.qq.com');let fa=w.txJce(a),fr=w.txJce(r);assert.equal(fa.cmd,129513);assert.equal(fr.cmd,129513);s.newConfig++;
 let oldJ=JSON.parse(fa.fields[1].data),newJ=JSON.parse(fr.fields[1].data);
 for(let [group,k,val]of changes){assert.equal(typeof oldJ[group][k],'boolean');oldJ[group][k]=val}
 assert.deepEqual(newJ,oldJ);let af=fa.fields.filter(x=>x.tag!==1),rf=fr.fields.filter(x=>x.tag!==1);assert.deepEqual(af.map(x=>x.raw.toString('hex')),rf.map(x=>x.raw.toString('hex')));
 assert.ok(run(v2,e,r,all).equals(r),'idempotent');
 for(let n=0;n<8;n++){let flags={...old,...Object.fromEntries(keys.map((k,j)=>[k,!!(n&(1<<j))]))};let out=run(v2,e,b,flags),ff=w.txJce(out);let ex=JSON.parse(fa.fields[1].data);changes.forEach(([g,k,v],j)=>{if(flags[keys[j]])ex[g][k]=v});assert.deepEqual(JSON.parse(ff.fields[1].data),ex);s.switchChecks++}
 for(let cut of [1,8,16,b.length-1]){let bad=b.subarray(0,cut);assert.ok(run(v2,e,bad,all).equals(bad));s.malformedChecks++}
 }
 summary.push(s)
}
console.log(JSON.stringify(summary,null,2));
