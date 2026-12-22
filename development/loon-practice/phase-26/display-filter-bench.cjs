'use strict';
const {performance}=require('node:perf_hooks'),{spawnSync}=require('node:child_process'),path=require('node:path');
const {preflight,filterDisplay}=require('./display-filter.cjs');
const input=JSON.stringify({meta:{keep:'synthetic'},items:Array.from({length:1500},(_,i)=>({
 id:i,kind:i%3===0?'promo':'post',marker:i%3===0?'demo-ad':'ordinary',title:'control-' + i,
 nested:{x:i,y:'ordinary-neighbor'},
}))});
const flags={promo:true,hint:false}, oracle=filterDisplay(input,flags);
if(preflight(input).status!=='ok'||oracle.status!=='changed')throw Error('bad fixture');
const N=Number(process.argv[2]||160), js=[], t0=performance.now();
for(let i=0;i<N;i++){
 const t=performance.now(),r=filterDisplay(input,flags);
 js.push(performance.now()-t);if(r.status!=='changed'||r.text!==oracle.text)throw Error('JS mismatch');
}
const py=[
'import sys, subprocess, resource, time, json',
'raw=sys.stdin.buffer.read()',
'expected=json.loads(raw); expected["items"]=[x for x in expected["items"] if x["kind"]!="promo" or x["marker"]!="demo-ad"]',
'samples=[]',
'for i in range(int(sys.argv[2])):',
' t=time.perf_counter_ns(); p=subprocess.run(["jq","-c","--argjson","promo","true","--argjson","hint","false","-f",sys.argv[1]],input=raw,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=5)',
' samples.append((time.perf_counter_ns()-t)/1e6)',
' if p.returncode or json.loads(p.stdout)!=expected: raise RuntimeError("jq mismatch")',
'print(json.dumps({"samples":samples,"jqMaxRssKiB":resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss}))'
].join('\n');
const j=spawnSync('python3',['-c',py,path.join(__dirname,'display-filter.jq'),String(N)],{input,encoding:'utf8',timeout:150000,maxBuffer:1024*1024});
if(j.status!==0)throw Error(j.error?.message||j.stderr||'jq bench failed');
function pct(values){
 values.sort((a,b)=>a-b);const p=q=>+values[Math.ceil(q*values.length)-1].toFixed(3);
 return {count:values.length,p50:p(.5),p95:p(.95),p99:p(.99)};
}
const cli=JSON.parse(j.stdout);
console.log(JSON.stringify({
 environment:{node:process.version,platform:process.platform,arch:process.arch,jq:spawnSync('jq',['--version'],{encoding:'utf8'}).stdout.trim()},
 inputBytes:Buffer.byteLength(input),inputRecords:1500,outputRecords:1000,failures:0,elapsedMs:+(performance.now()-t0).toFixed(3),
 warmJsInProcessIncludingPreflight:{latencyMs:pct(js),maxProcessRssKiB:process.resourceUsage().maxRSS},
 jqColdCliExcludingPreflight:{latencyMs:pct(cli.samples),maxObservedChildRssKiB:cli.jqMaxRssKiB}
},null,2));
