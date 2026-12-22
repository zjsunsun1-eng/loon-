'use strict';
const fs=require('node:fs'),os=require('node:os'),a=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const {rank}=require('./replay.cjs');
const impl=require('./live-display.js');
const meta={url:'https://dingshi2.qiumibao.com/livetext/data/cache/livetext/1/2/page_0/3.json',method:'GET',status:200,type:'application/json'};
const off={live_enabled:false,live_ai:false},on={live_enabled:true,live_ai:true};
const ai='{"live_id":"3","text_url":"https://m.zhibo8.com/appurl/?type=ai_workshop_game&game_id=4"}';
const entry=(n,f)=>'{"id":9007199254740993,"n":'+n+',"text":"'+('x'.repeat(f))+'","source_literal":"\\u0041"}';
const pair=(n,f)=>{const regular=Array.from({length:n},(_,i)=>entry(i,f));return {input:'[ '+[ai,...regular].join(',')+' ]',want:'[ '+regular.join(',')+' ]'}};
const tiny=pair(10,30), medium=pair(210,105), large=pair(1100,305), excess=pair(1300,415);
const plan=[
 ['small-edit',meta,tiny.input,on,tiny.want,1000],
 ['medium-edit',meta,medium.input,on,medium.want,850],
 ['large-edit',meta,large.input,on,large.want,150],
 ['large-disabled',meta,large.input,off,large.input,2500],
 ['large-foreign-route',{...meta,url:meta.url.replace('page_','other_')},large.input,on,large.input,2500],
 ['over-budget',meta,excess.input,on,excess.input,500],
 ['parse-reject',meta,medium.input.slice(0,-2),on,medium.input.slice(0,-2),250],
 ['invalid-media',{...meta,type:'text/html'},large.input,on,large.input,400],
];
const results={};let total=0;
for(const [label,m,raw,sw,want,n] of plan){
 for(let i=0;i<15;i++)a.equal(impl.transform(m,raw,sw),want,label);
 const timings=[];let failures=0;const rss0=process.resourceUsage().maxRSS;
 for(let i=0;i<n;i++){
  const start=performance.now(),out=impl.transform(m,raw,sw);timings.push(performance.now()-start);
  failures+=Number(out!==want);
 }
 results[label]={inputBytes:Buffer.byteLength(raw),...rank(timings),failures,failureRate:failures/n,
  processLifetimeMaxRssKiB:process.resourceUsage().maxRSS,processLifetimeMaxBeforeKiB:rss0};
 a.equal(failures,0,label);total+=n;
}
const reported={label:'offline Node deterministic owned fixtures; not mobile/transport/native Loon',node:process.version,arch:os.arch(),cpu:os.cpus()[0]?.model,workloadTotal:total,results};
console.log(JSON.stringify(reported,null,2));
