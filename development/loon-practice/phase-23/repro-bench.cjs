'use strict';
const {performance}=require('node:perf_hooks');const R=require('./repro-lab.cjs');
const N=160,ids=Array.from({length:64},(_,i)=>'p-'+String(i).padStart(2,'0'));
const times=[],calls=[];let verified=0,controlledUnknown=0,wrong=0,expectedGroups=0,confirmedGroups=0;
const key=a=>a.slice().sort().join(',');
for(let i=0;i<N;i++){
 const mode=i%8, pair=[ids[i%64],ids[(i+13)%64]], second=[ids[(i+25)%64],ids[(i+41)%64]], expected=mode<5?[pair]:mode===5?[pair,second]:[];
 function oracle(xs){
  if(mode===6&&xs.length===ids.length)return 'unknown';
  if(mode===7&&xs.length===ids.length)return 'pass'; // masked full set, no safe reproduction.
  const has=g=>g.every(z=>xs.includes(z));
  return has(pair)||(mode===5&&has(second))?'fail':'pass';
 }
 const t=performance.now(),r=R.minimizeAndVerify(ids,oracle,{reducerOptions:{maxCalls:1024,maxFaults:3,repeats:2},maxExtraCalls:48});times.push(performance.now()-t);calls.push((r.reduction?.calls||0)+(r.extraCalls||0));
 if(expected.length){expectedGroups+=expected.length;const wanted=expected.map(key).sort(),actual=(r.fixture||[]).map(x=>key(x.orderedItems)).sort();if(r.status==='verified-in-model'&&JSON.stringify(wanted)===JSON.stringify(actual)){verified++;confirmedGroups+=actual.length;}else wrong++;}
 else if(r.status!=='verified-in-model'&&!(r.fixture||[]).length)controlledUnknown++;else wrong++;
}
times.sort((a,b)=>a-b);calls.sort((a,b)=>a-b);const q=(a,p)=>+a[Math.ceil(a.length*p)-1].toFixed(3);
console.log(JSON.stringify({node:process.version,synthetic:true,generatedDeveloperOracle:true,configurations:N,itemsPerConfiguration:64,verified,controlledUnknown,expectedGroups,confirmedGroups,wrongAttribution:wrong,missedGroups:expectedGroups-confirmedGroups,totalOracleCalls:calls.reduce((x,y)=>x+y,0),medianCalls:q(calls,.5),p95Calls:q(calls,.95),maxCalls:calls[calls.length-1],p50ms:q(times,.5),p95ms:q(times,.95),p99ms:q(times,.99),peakProcessRSSKiB:process.resourceUsage().maxRSS},null,2));if(wrong||expectedGroups!==confirmedGroups)process.exitCode=1;
