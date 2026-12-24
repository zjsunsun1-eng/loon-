const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const src=fs.readFileSync(__dirname+'/cainiao-warm-start-v20261224.js','utf8');
const plugin=fs.readFileSync(__dirname+'/cainiao.plugin','utf8');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};
const url='https://netflow-mtop.cainiao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.show.cn/1.0';
function run(request){ let output,count=0;vm.runInNewContext(src,{$request:request,$done:r=>{output=JSON.parse(JSON.stringify(r));count++}},{timeout:1000});eq(count,1);return output; }
function fixture(overrides={},opts={}){
 const o={requestMode:2,cachedMaterialIds:[],cachedAdIds:[],imp:[{native:{}}],...opts};
 const d={pit:'553',appName:'SplashRTB',condition:JSON.stringify({option:o}),...overrides};
 return {url,method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=utf-8'},body:'data='+encodeURIComponent(JSON.stringify(d))};
}
const target=run(fixture()).response;
eq(target.status,200);eq(JSON.parse(target.body),{api:'mtop.cainiao.guoguo.nbnetflow.ads.show.cn',data:{result:[]},ret:['SUCCESS::调用成功'],v:'1.0'});
for(const request of [fixture({pit:'1028'}),fixture({appName:'other'}),fixture({pit:553}),fixture({condition:'bad'}),fixture({}, {requestMode:1}),fixture({}, {requestMode:'2'}),fixture({}, {requestMode:3}),fixture({}, {doubleSplashEnabled:true}),fixture({}, {cachedMaterialIds:['x']}),fixture({}, {cachedAdIds:['x']}),fixture({}, {imp:[]}),fixture({}, {imp:[{native:'invalid'}]}),{...fixture(),method:'GET'},{...fixture(),url:url.replace('/1.0','/1.1')},{...fixture(),url:url.replace('netflow-mtop','other')},{...fixture(),url:url.replace('.ads.show.','.ads.mshow.')},{...fixture(),body:'data=%GG'},{...fixture(),body:fixture().body+'&data=%7B%7D'},{...fixture(),body:'data='+('x'.repeat(65536))},{...fixture(),headers:{}},{...fixture(),body:undefined}]) eq(run(request),{});
eq(run({...fixture(),url:url+'?a=b'}).response.status,200);
const real=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).log.entries;
let hit=[],passed=0;
for(let i=0;i<real.length;i++){
 const x=real[i],r=x.request,p=r.postData||{},body=p.encoding==='base64'?Buffer.from(p.text||'','base64').toString('utf8'):p.text;
 const result=run({url:r.url,method:r.method,headers:Object.fromEntries((r.headers||[]).map(h=>[h.name,h.value])),body});
 if(result.response){
  const c=x.response.content,actual=JSON.parse(c.encoding==='base64'?Buffer.from(c.text,'base64').toString():c.text);
  eq(JSON.parse(result.response.body),actual);eq(result.response.status,x.response.status);
  hit.push({index:i,time_ms:x.time}); 
 }else{eq(result,{});passed++}
}
eq(hit.map(x=>x.index),[63,118]);eq(passed,245);
eq(plugin.includes('cainiao_splash_ads} == true && ${cainiao_warm_start_fast} == true'),true);
eq(plugin.match(/^hostname\s*=.*$/m)[0],'hostname = e2e-mtop.cainiao.com, netflow-mtop.cainiao.com, g.alicdn.com');
console.log(JSON.stringify({assertions:n,real_requests:real.length,local_response:hit,unchanged_requests:passed,fixture_negative_cases:21,device_verified:false}));
