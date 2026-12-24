const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync(__dirname+'/cainiao-warm-start-v20261224-r2.js','utf8');
const plugin=fs.readFileSync(__dirname+'/cainiao.plugin','utf8');
let assertions=0;function eq(a,b){assert.deepEqual(a,b);assertions++}
const url='https://netflow-mtop.cainiao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.show.cn/1.0';
const header=(r,k)=>Object.entries(r.headers||{}).find(([n])=>n.toLowerCase()===k.toLowerCase())?.[1]||'';
function selected(r,a=true,b=true){return a&&b&&r.method==='POST'&&/^https:\/\/netflow-mtop\.cainiao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.show\.cn\/1\.0(?:\?|$)/.test(r.url)&&header(r,'nbnetflow-pit')==='553'&&header(r,'x-app-ver')==='8.11.1207'&&/^10[345][0-9]{2}$/.test(header(r,'Content-Length'))&&/^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(header(r,'Content-Type'))}
function run(r){let count=0,result;vm.runInNewContext(source,{$request:r,$done:x=>{count++;result=JSON.parse(JSON.stringify(x))}},{timeout:1000});eq(count,1);return result}
function fix(r={}){return {headers:{"content-type":"application/x-www-form-urlencoded; charset=utf-8","content-length":"10420","nbnetflow-pit":"553","x-app-ver":"8.11.1207"},url,method:'POST',body:'data='+encodeURIComponent(JSON.stringify({pit:'553',appName:'SplashRTB',condition:JSON.stringify({option:{requestMode:2,cachedMaterialIds:[],cachedAdIds:[],imp:[{native:{}}]}})})),...r}}
let target=fix();eq(selected(target),true);eq(selected(target,false),false);eq(selected(target,true,false),false);eq(run(target).response.status,200);
let non=[{...target,method:'GET'},{...target,url:url.replace('1.0','1.1')},{...target,headers:{...target.headers,'content-length':'14649'}},{...target,headers:{...target.headers,'content-length':'10922'}},{...target,headers:{...target.headers,'nbnetflow-pit':'1028'}},{...target,headers:{...target.headers,'x-app-ver':'8.11.1208'}},{...target,headers:{...target.headers,'content-type':'application/json'}}];
for(let r of non)eq(selected(r),false);
let bad=[{...target,body:'data=%GG'},{...target,body:undefined},{...target,body:'data='+encodeURIComponent(JSON.stringify({pit:'553',appName:'SplashRTB',condition:JSON.stringify({option:{requestMode:1}})}))},{...target,body:target.body+'&data=%7B%7D'},{...target,body:'data='+encodeURIComponent(JSON.stringify({pit:'553',appName:'SplashRTB',condition:JSON.stringify({option:{requestMode:2,cachedMaterialIds:['x'],cachedAdIds:[],imp:[{native:{}}]}})}))}];
for(let r of bad){eq(selected(r),true);eq(run(r),{headers:r.headers})}
let details=[];
for(const file of process.argv.slice(2)){
 let es=JSON.parse(fs.readFileSync(file,'utf8')).log.entries,hits=[],notSelected=0,primary=0;
 for(let i=0;i<es.length;i++){
  const x=es[i],r=x.request,p=r.postData||{},body=p.encoding==='base64'?Buffer.from(p.text||'','base64').toString('utf8'):p.text;
  let req={url:r.url,method:r.method,headers:Object.fromEntries((r.headers||[]).map(h=>[h.name,h.value])),body};
  if(selected(req)){
   const res=run(req).response;eq(res.status,200);
   const c=x.response.content,j=JSON.parse(c.encoding==='base64'?Buffer.from(c.text,'base64').toString('utf8'):c.text);eq(JSON.parse(res.body),j);hits.push(i);
  }else{
   notSelected++;
   if(r.method==='POST'&&r.url.startsWith(url)){try{let q=new URLSearchParams(body),o=JSON.parse(JSON.parse(q.get('data')).condition).option;if(o.requestMode===1)primary++;}catch{}}
  }
 }
 details.push({requests:es.length,hits,notSelected,primaryNeverRan:primary});
}
eq(details,[{requests:247,hits:[63,118],notSelected:245,primaryNeverRan:4},{requests:140,hits:[34,97],notSelected:138,primaryNeverRan:4}]);
eq(plugin.includes("${request.header['Content-Length']} ~= /^10[345][0-9]{2}$/"),true);
console.log(JSON.stringify({assertions,details,fixtureNegative:12,deviceVerified:false}));
