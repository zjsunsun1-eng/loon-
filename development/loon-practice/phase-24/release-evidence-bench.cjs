'use strict';
const {performance}=require('node:perf_hooks'),E=require('./release-evidence.js');
const times=[];let positive=0,confirmed=0,negative=0,falseEffective=0,detected=0,unavailable=0;
const stages=['source','remote','download','load','function'];
for(let i=0;i<600;i++){
 const channel=['stable','candidate','experimental'][i%3],mode=Math.floor(i/3)%6,version='r'+(i+1),commit='demo-'+i;
 const assets=Array.from({length:12},(_,j)=>({id:'asset-'+j,version,channel,digest:String(j).padStart(64,'0'),commit,dependsOn:j?[{id:'asset-'+(j-1),version,channel}]:[]}));
 const obs=assets.flatMap(a=>stages.map(stage=>({id:a.id,stage,version,channel,digest:a.digest,commit,...(['load','function'].includes(stage)?{run:'run-1'}:{}),...(stage==='function'?{passed:true}:{})})));
 if(mode===1)obs.splice(obs.findIndex(x=>x.id==='asset-2'&&x.stage==='download'),1);
 if(mode===2)obs.find(x=>x.id==='asset-5'&&x.stage==='remote').version='old';
 if(mode===3)obs.find(x=>x.id==='asset-11'&&x.stage==='function').run='run-other';
 if(mode===4)obs.find(x=>x.id==='asset-7'&&x.stage==='function').passed=false;
 if(mode===5)assets[0].dependsOn=[{id:'asset-11',version,channel}];
 const t=performance.now(),r=E.inspect({channel,assets},obs);times.push(performance.now()-t);
 if(mode===0){positive++;if(r.ok&&r.allLinked)confirmed++;}
 else{negative++;if(r.ok&&r.allLinked)falseEffective++;else detected++;if(!r.ok)unavailable++;}
}
times.sort((a,b)=>a-b);const q=p=>+times[Math.ceil(times.length*p)-1].toFixed(3);
console.log(JSON.stringify({node:process.version,synthetic:true,generatedDeveloperOracle:true,scenarios:600,positive,confirmed,negative,detected,falseEffective,invalidManifestRejected:unavailable,p50ms:q(.5),p95ms:q(.95),p99ms:q(.99),processPeakRSSKiB:process.resourceUsage().maxRSS},null,2));
