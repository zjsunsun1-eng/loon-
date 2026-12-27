const fs=require('node:fs'),path=require('node:path');const rootPath=process.argv[2]||path.resolve(__dirname,'../../..');const code=fs.readFileSync(path.join(rootPath,'unicom-clean-v1.3.js'),'utf8'),plugin=fs.readFileSync(path.join(rootPath,'unicom.plugin'),'utf8');

const assert=require("node:assert/strict"), vm=require("node:vm"), cp=require("node:child_process"), crypto=require("node:crypto");
const defaults=Object.fromEntries([...plugin.matchAll(/^(\w+) = switch,(true|false),/gm)].map(m=>[m[1],m[2]==="true"]));
let prefs="",count=0;
const tests=(x,y)=>{assert.deepEqual(JSON.parse(JSON.stringify(x)),y);count++};
const base="https://img.client.10010.com";
const H={ "X-Loon-Unicom-Settings":"v12",Origin:base};
const local=base+"/.well-known/loon-unicom-clean-v12";
function run(url,b,args=defaults,method="GET",headers={},status=200,respHeaders={}){
 let out, calls=0;
 let ctx={$request:{url,method,headers,body:method==="POST"?b:undefined},$argument:args,$persistentStore:{read:k=>prefs,write:(v,k)=>{assert.equal(k,"sun.unicom.clean.panel.v12");prefs=v;return true;}},$done:x=>{out=x;calls++;}};
 if(method==="RESPONSE")ctx.$response={status,headers:respHeaders,body:typeof b==="string"?b:JSON.stringify(b)};
 vm.runInNewContext(code,ctx);assert.equal(calls,1);return out;
}
const keys=["enabled","nearby","home_shop","home_feed","hide_reminder","my_device","my_points","my_wallet","my_ads"];
const vals=Object.fromEntries(keys.map(k=>[k,defaults[k]]));
const old={data:{payShowFlag:true,balance:10}}, wallet="https://m.client.10010.com/clientMyPage/v1/api/myWallet";
tests(run(wallet,old,defaults,"RESPONSE"),{});
const stored={...vals,my_wallet:true,home_feed:false};
let r=run(local,JSON.stringify({action:"save",values:stored}),defaults,"POST",H);
tests(r.response.status,200);tests(JSON.parse(r.response.body).values,stored);tests(JSON.parse(prefs),stored);
tests(JSON.parse(run(wallet,old,defaults,"RESPONSE").body),{data:{payShowFlag:false,balance:10}});
tests(run(local,JSON.stringify({action:"save",values:{...stored,token:"secret"}}),defaults,"POST",H).response.status,400);
tests(JSON.parse(prefs),stored);
tests(run(local,JSON.stringify({action:"save",values:stored}),defaults,"POST",{}).response.status,403);
tests(run(local,JSON.stringify({action:"reset"}),defaults,"POST",{...H,Origin:"https://evil.example"}).response.status,403);
tests(run(local,JSON.stringify({action:"reset"}),defaults,"POST",H).response.status,200);tests(JSON.parse(prefs),{});
tests(run(wallet,old,defaults,"RESPONSE"),{});
tests(run(base+"/homepopup/index.html","",defaults).response.status,200);
tests(run(base+"/homepopup/index.html","",{...defaults,enabled:false}),{});
tests(run(base+"/myinfo12/index.html","",defaults,"GET",{"If-None-Match":"x","Cookie":"A","If-Modified-Since":"foo"}).headers,{"Cookie":"A","Cache-Control":"no-cache"});
tests(run(base+"/myinfo12/index.html.fake","",defaults),{});
const ad={adv:{startup_adv:{advCntList:[1],qkActId:"a"}}};
let aurl="https://m.client.10010.com/mobileService/customer/accountListData.htm";
tests(JSON.parse(run(aurl,ad,undefined,"RESPONSE").body),{adv:{startup_adv:{advCntList:[],qkActId:""}}});
tests(JSON.parse(run(aurl,ad,{},"RESPONSE").body),{adv:{startup_adv:{advCntList:[],qkActId:""}}});
tests(run(aurl,ad,{enabled:false},"RESPONSE"),{});
const rem="https://m.client.10010.com/clientIndex/v1/api/serviceReminder";
tests(run(rem,{data:{messageType:"2",flowNum:12}},defaults,"RESPONSE"),{});
tests(JSON.parse(run(rem,{data:{messageType:"2",flowNum:12}},{...defaults,hide_reminder:true},"RESPONSE").body),{data:null});
for(const route of ["myinfo12","homejingxuan12"]){
 const url=base+"/"+route+"/index.html";
 const actual=process.argv.includes("--live")?cp.execFileSync("curl",["-fsSL","--max-time","25",url],{encoding:"utf8"}):`<!doctype html><html><head><title>${route==="myinfo12"?"我的页面":"精选"}</title></head><body><div id=app></div></body></html>`;
 console.log(route,"bytes",Buffer.byteLength(actual),"sha256",crypto.createHash("sha256").update(actual).digest("hex"));
 const out=run(url,actual,defaults,"RESPONSE",{},200,{"Content-Type":"text/html","Cache-Control":"max-age=100",ETag:"aaa","Content-Encoding":"gzip","Content-Security-Policy":"default-src https:"});
 tests(typeof out.body,"string");tests(out.body.includes("</head>"),true);tests(out.body.replace(/<style id="sun-unicom-v13">[\s\S]*?<\/style>/,"").replace(/<script id="sun-unicom-ui-v13">[\s\S]*?<\/script>/,"").replace(/<button id="sun-unicom-fallback-v13"[^>]*>净化设置<\/button>/,""),actual);tests(out.headers["Cache-Control"],"no-store");tests(out.headers["Content-Security-Policy"],"default-src https:");assert.equal(out.headers.ETag,undefined);count++;
 tests(run(url,out.body,defaults,"RESPONSE"),{});
 if(route==="myinfo12"){
   const js=out.body.match(/<script id="sun-unicom-ui-v13">([\s\S]*?)<\/script>/)[1];
   new vm.Script(js);count++;
   tests(js.includes("credentials:\"omit\""),true);
   tests(js.includes("净化设置"),true);tests(out.body.includes('<button id="sun-unicom-fallback-v13"'),true);
   tests(run(url,actual,{...defaults,enabled:false},"RESPONSE").body.includes("sun-unicom-ui-v13"),true);
 }else{
   tests(out.body.includes("#app,#loadmon{display:none!important}"),true);
   tests(run(url,actual,{...defaults,home_feed:false},"RESPONSE"),{});
 }
}
console.log("PASS",count,"additional checks on HTML/local settings");
