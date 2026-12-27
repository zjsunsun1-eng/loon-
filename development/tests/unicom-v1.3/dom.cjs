const fs=require('node:fs'),path=require('node:path');const rootPath=process.argv[2]||path.resolve(__dirname,'../../..');const code=fs.readFileSync(path.join(rootPath,'unicom-clean-v1.3.js'),'utf8'),plugin=fs.readFileSync(path.join(rootPath,'unicom.plugin'),'utf8');

const assert=require("node:assert/strict"),vm=require("node:vm");
const defaults=Object.fromEntries([...plugin.matchAll(/^(\w+) = switch,(true|false),/gm)].map(m=>[m[1],m[2]==="true"]));
let prefs="",checks=0;
const base="https://img.client.10010.com";
const html='<!doctype html><html><head><title>我的页面</title></head><body><div id=app></div></body></html>';
function run(url,params={}){
 let result,calls=0,ctx={$argument:defaults,$request:{url,method:params.method||"GET",headers:params.headers||{},body:params.body},$persistentStore:{read:()=>prefs,write:(v,k)=>{assert.equal(k,"sun.unicom.clean.panel.v12");prefs=v;return true}},$done:r=>{result=r;calls++}};
 if(params.response)ctx.$response=params.response;
 vm.runInNewContext(code,ctx);assert.equal(calls,1);return result;
}
function same(a,b){assert.deepEqual(a,b);checks++;}
let clipped=false,visible=true;class E {
 constructor(tag,txt=""){this.tagName=tag;this.txt=txt;this.children=[];this.parentElement=null;this.attrs={};this.listeners={};this.style={};this.id="";this.name="";this.className="";this.hidden=false;this.checked=false;this.classList={contains:x=>this.className.split(" ").includes(x)};}
 get textContent(){return this.txt+this.children.map(c=>c.textContent).join("");}
 set textContent(x){this.txt=x;this.children=[];}
 get isConnected(){return !!this.parentElement||this.tagName==="html";}
 get nextSibling(){if(!this.parentElement)return null;return this.parentElement.children[this.parentElement.children.indexOf(this)+1]||null;}
 appendChild(e){return this.insertBefore(e,null);}
 insertBefore(e,anchor){if(e.parentElement){const a=e.parentElement.children;a.splice(a.indexOf(e),1);}e.parentElement=this;const i=this.children.indexOf(anchor);this.children.splice(i<0?this.children.length:i,0,e);return e;}
 removeChild(e){const i=this.children.indexOf(e);if(i>=0){this.children.splice(i,1);e.parentElement=null;}return e;}
 prepend(e){return this.insertBefore(e,this.children[0]);}
 getBoundingClientRect(){if(this.id==="sun-unicom-entry"&&clipped)return {width:100,height:40,left:800,right:900,top:10,bottom:50};return {width:100,height:40,left:10,right:110,top:10,bottom:50};}
 getAttribute(k){return this.attrs[k]??null;}
 setAttribute(k,v){this.attrs[k]=String(v);}
 hasAttribute(k){return k in this.attrs;}
 removeAttribute(k){delete this.attrs[k];}
 addEventListener(k,f){this.listeners[k]=f;}
 click(){return this.listeners.click?.({target:this,preventDefault(){},stopPropagation(){}});}
 querySelectorAll(sel){
  const result=[];let matches=e=>{
    if(sel===".mypage")return e.classList.contains("mypage");
    if(sel==="#myPackage")return e.id==="myPackage";
    if(sel.startsWith('input[name="'))return e.tagName==="input"&&e.name===sel.slice(12,-2);
    if(sel===".screenTypeDiv,.new12-box > :not(.box-left)")return false;
    if(sel==="span,div,p,a")return ["span","div","p","a"].includes(e.tagName);
    return e.tagName===sel;
  };
  function walk(e){for(const c of e.children){if(matches(c))result.push(c);walk(c)}}walk(this);return result;
 }
 querySelector(sel){return this.querySelectorAll(sel)[0]||null;}
}
const root=new E("html"),body=root.appendChild(new E("body")),page=body.appendChild(new E("div"));page.className="mypage";
function box(id,text){const e=page.appendChild(new E("div",text));e.id=id;return e;}
const pack=box("myPackage","我的套餐"),orders=box("order",""),tiles=orders.appendChild(new E("div"));
for(const label of ["领券中心","我的礼包","我的订单","浏览记录","购机特惠"]){const tile=tiles.appendChild(new E("div"));if(label==="我的订单")tile.id="order-tile";tile.appendChild(new E("img"));tile.appendChild(new E("span",label));}
const device=box("device","我的设备"),points=box("points","到期积分"),wallet=box("wallet","我的钱包"),grid=box("grid","享数码好物"),mixed=box("mixed","我的订单 账户余额 享数码好物"),unknown=box("unknown","其他服务");
function get(id){let r=null;function walk(e){if(e.id===id)r=e;for(const c of e.children)walk(c)}walk(root);return r;}
const doc={body,documentElement:root,readyState:"complete",createElement:t=>new E(t),querySelector:s=>root.querySelector(s),getElementById:get};
const response=run(base+"/myinfo12/index.html",{response:{status:200,headers:{},body:html}});
const injected=response.body.match(/<script id="sun-unicom-ui-v13">([\s\S]*?)<\/script>/)[1];
let sent=0, leaked=0;
const fakeFetch=async (url,opt)=>{
 same(opt.credentials,"omit");same(opt.referrerPolicy,"no-referrer");
 if(opt.headers.cookie||opt.headers.authorization)leaked++;
 sent++;
 const result=run(base+url,{method:opt.method,headers:opt.headers,body:opt.body}).response;
 return {ok:result.status===200,headers:{get:k=>result.headers[k]},json:async()=>JSON.parse(result.body)};
};
let observe,events={};const win={innerWidth:700,innerHeight:400,getComputedStyle:e=>({display:"block",visibility:"visible",opacity:"1",overflow:"visible",overflowX:"visible",overflowY:"visible"}),addEventListener:(k,f)=>events[k]=f};
body.removeChild(page);vm.runInNewContext(injected,{document:doc,window:win,MutationObserver:class{constructor(f){observe=f;}observe(){}},setTimeout,fetch:fakeFetch});
same(get("sun-unicom-fallback-v13").hidden,false);same(get("sun-unicom-entry"),null);
body.appendChild(page);observe();
(async()=>{await new Promise(r=>setTimeout(r,100));same(get("sun-unicom-entry").parentElement,orders);same(tiles.children.length,5);same(tiles.nextSibling,get("sun-unicom-entry"));same(get("sun-unicom-fallback-v13").hidden,true);
clipped=true;events.resize();await new Promise(r=>setTimeout(r,100));same(get("sun-unicom-fallback-v13").hidden,false);get("sun-unicom-fallback-v13").click();
same(device.getAttribute("data-sun-unicom-hide"),"1");same(points.getAttribute("data-sun-unicom-hide"),"1");same(wallet.getAttribute("data-sun-unicom-hide"),null);
same(mixed.getAttribute("data-sun-unicom-hide"),null);same(unknown.getAttribute("data-sun-unicom-hide"),null);

const sheet=get("sun-unicom-sheet");same(sheet.querySelectorAll("input").length,9);
sheet.querySelector('input[name="my_device"]').checked=false;sheet.querySelector('input[name="my_wallet"]').checked=true;
const save=get("sun-unicom-save");
 await save.click();await new Promise(r=>setTimeout(r,1));same(JSON.parse(prefs).my_device,false);same(JSON.parse(prefs).my_wallet,true);
 same(device.getAttribute("data-sun-unicom-hide"),null);same(wallet.getAttribute("data-sun-unicom-hide"),"1");
 const reset=get("sun-unicom-actions").children[0];await reset.click();await new Promise(r=>setTimeout(r,1));same(JSON.parse(prefs),{});same(device.getAttribute("data-sun-unicom-hide"),"1");same(wallet.getAttribute("data-sun-unicom-hide"),null);
 sheet.querySelector('input[name="enabled"]').checked=false;await save.click();await new Promise(r=>setTimeout(r,1));
 same(device.getAttribute("data-sun-unicom-hide"),null);same(points.getAttribute("data-sun-unicom-hide"),null);same(leaked,0);same(sent,6);
 console.log("PASS",checks,"synthetic DOM event assertions, actual injected JS");
})().catch(e=>{console.error(e);process.exit(1)});
