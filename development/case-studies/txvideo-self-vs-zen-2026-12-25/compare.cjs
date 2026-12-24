const fs=require('fs'),vm=require('vm');
const es=JSON.parse(fs.readFileSync(process.argv[2])).log.entries;
const variants=['old-v1','old-v2','old-v3','r2'];const scripts=Object.fromEntries(variants.map(k=>[k,new vm.Script(fs.readFileSync(require('path').join(process.argv[3],k+'.js'),'utf8'))]));
function body(x){const c=x.content||x.postData||{};return Buffer.from(c.text||'',c.encoding==='base64'?'base64':'utf8')}
let results={},adExamples=[],jce={},hdr={},media={oldV4match:0,newPattern:0};let qualified=0;
function run(k,x,i,resp){
 let out,done=0,log=0;
 const u=new URL(x.request.url);
 const raw=body(resp?x.response:x.request);
 const ctx={Uint8Array,ArrayBuffer,DataView,console:{log:()=>log++},$request:{url:x.request.url,body:new Uint8Array(body(x.request))},$argument:{feed:true,waterfall:true,carousel:true,detail:true,trailer:true},$done:r=>{out=r;done++}};
 if(resp)ctx.$response={status:x.response.status,body:u.hostname==='rdelivery.qq.com'?raw.toString():new Uint8Array(raw)};
 let err=0;try{scripts[k].runInNewContext(ctx,{timeout:3000})}catch(e){err++}
 let b=out&&out.body!==undefined?Buffer.from(out.body):raw;let modified=!b.equals(raw);
 let s=results[k]??={total:0,modified:0,errors:0,byHost:{},modifiedIndexes:[]};s.total++;s.modified+=modified;s.errors+=err+log+(done!==1?1:0);
 let key=u.hostname+(resp?':response':':request');let h=s.byHost[key]??={total:0,modified:0};h.total++;h.modified+=modified;
 if(modified)s.modifiedIndexes.push(i+(resp?'R':'Q'));
 return b
}
for(const [i,x] of es.entries()){
 const u=new URL(x.request.url),h=u.hostname,r=body(x.response);
 if(/gzc_1000173_.*\.mp4/.test(u.pathname))media.newPattern++;
 if(/^http:\/\/(?:(?:\d{1,3}\.){3}\d{1,3}|apd-ugcvlive\.apdcdn\.tc\.qq\.com)\/vmind\.qqvideo\.tc\.qq\.com\/[^\/?]+\/svp_1050\/gzc_1000173_[a-zA-Z0-9]+\.f\d+\.mp4(?:\?|$)/i.test(x.request.url))media.oldV4match++;
 if(h==='i.video.qq.com'&&u.pathname==='/'){
   let outputs={};for(const k of variants.slice(0,3))outputs[k]=run(k,x,i,true);run('r2',x,i,false);outputs.r2=run('r2',x,i,true);
   if(r[0]===9&&r[1]===48&&r.length>=16){let shape=Array.from(r.subarray(10,16)).map(n=>n.toString(16).padStart(2,'0')).join('');hdr[shape]=(hdr[shape]||0)+1;if(r[2]===0&&r[3]===0&&r.subarray(10,16).every(n=>n===0))qualified++}
   if(r.includes('AdResponseInfo'))adExamples.push({i,header:r.subarray(10,16).toString('hex'),size:r.length,outputs:Object.fromEntries(Object.entries(outputs).map(([k,v])=>[k,{size:v.length,adResponseInfo:v.includes('AdResponseInfo'),outerPaster:v.includes('outerPaster')}]))});
 }else if((h==='iacc.qq.com'&&u.pathname==='/')||(h==='rdelivery.qq.com'&&u.pathname==='/v1/sdkconfig/get')||(h==='config.ab.qq.com'&&u.pathname==='/tab/GetTabRemoteConfig')){
   let b=run('r2',x,i,true);
   if(h==='iacc.qq.com'&&r.length>=11){let cmd=r.readUIntBE(8,3),q=jce[cmd]??={total:0,changed:0};q.total++;q.changed+=!b.equals(r)}
 }
}
console.log(JSON.stringify({results,qualified,adExamples,jce,media},null,2))
