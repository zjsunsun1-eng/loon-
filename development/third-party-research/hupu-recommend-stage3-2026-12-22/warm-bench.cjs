'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const [src,privateFixture,mode]=process.argv.slice(2);
if(!['on','off'].includes(mode))throw Error('mode');
const rows=JSON.parse(fs.readFileSync(privateFixture,'utf8')).map(x=>({req:x.req,res:{...x.res,body:new Uint8Array(Buffer.from(x.res.body,'base64'))}}));
const ctx=vm.createContext({Uint8Array});new vm.Script(fs.readFileSync(src,'utf8')).runInContext(ctx);
const arg={recommend_lab_r3:mode==='on'},expected=mode==='on';
const q=[],n=250,base=process.memoryUsage().rss;
for(let i=0;i<30;i++)assert.equal(!!ctx.HupuRecommendLab.edit(rows[i%rows.length].req,rows[i%rows.length].res,arg),expected);
const cpu=process.cpuUsage(),beg=process.hrtime.bigint();
for(let i=0;i<n;i++){const r=rows[i%rows.length];const t=process.hrtime.bigint();const a=ctx.HupuRecommendLab.edit(r.req,r.res,arg);q.push(Number(process.hrtime.bigint()-t)/1e6);assert.equal(!!a,expected);}
const elapsed=Number(process.hrtime.bigint()-beg)/1e6,du=process.cpuUsage(cpu);
q.sort((a,b)=>a-b);let at=p=>q[Math.ceil(n*p)-1];
console.log(JSON.stringify({scope:'warm isolated Node VM core; private real decoded HAR fixture; no Loon runtime, no raw printed',mode,n,elapsedMs:elapsed,p50Ms:at(.5),p95Ms:at(.95),p99Ms:at(.99),cpuMs:(du.user+du.system)/1000,startRssBytes:base,processMaxRSSKiB:process.resourceUsage().maxRSS,node:process.version}));

