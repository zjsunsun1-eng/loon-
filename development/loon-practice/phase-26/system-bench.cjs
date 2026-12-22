'use strict';
const assert=require('node:assert/strict'),{gzipSync,gunzipSync}=require('node:zlib');
const S=require('./system-lab.cjs');
const positive=id=>({id,kind:'demo-promo',placement:'lab-paid',pinned:false,essential:false});
const normal=id=>({id,kind:'normal',title:'测试文本'.repeat(10),meta:{x:id}});
const a=Array.from({length:600},(_,i)=>i%7===0?positive(i):normal(i));
const b=Array.from({length:600},(_,i)=>i%9===0?positive(i+1000):normal(i+1000));
const raw=Buffer.from(JSON.stringify({cards:a,side:{cards:b},tail:'preserve'}));
const expected={cards:a.filter(x=>x.kind==='normal'),side:{cards:b.filter(x=>x.kind==='normal')},tail:'preserve'};
const target=a.length+b.length-expected.cards.length-expected.side.cards.length;
const conf={snapshot:'{"version":2,"remoteRevision":0,"local":{},"remote":{}}',generation:1,expectedGeneration:1,manifestDigest:S.expectedManifestDigest(),bodyRewrite:false};
const results=[];
for(const encoding of ['identity','gzip']){
 const bytes=encoding==='gzip'?gzipSync(raw):raw;
 const input={url:S.ROUTE,method:'GET',status:200,mediaType:'application/json',encoding,bytes,writer:'sole-verified'};
 const lat=[],start=performance.now();let errors=0;
 for(let i=0;i<80;i++){
  const t=performance.now(),r=S.apply(input,conf);lat.push(performance.now()-t);
  try{assert.equal(r.removed,target);assert.deepEqual(JSON.parse(encoding==='gzip'?gunzipSync(r.bytes):r.bytes),expected)}catch(e){errors++;throw e}
 }
 lat.sort((a,b)=>a-b);results.push({encoding,trials:80,errors,targetPerTrial:target,wireBytes:bytes.length,decodedBytes:raw.length,elapsedMs:performance.now()-start,p50:lat[40],p95:lat[76],p99:lat[79],maxRssKiB:process.resourceUsage().maxRSS});
}
console.log(JSON.stringify({node:process.version,scope:'complete synthetic body; process-lifetime maxRSS cumulative, no device',results},null,2));
