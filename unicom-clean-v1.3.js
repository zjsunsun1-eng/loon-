// 联通净化 V1.3: independent JSON response filtering; no account capture; local boolean preferences only.
// Behavioral reference: Tag36/Surge unicom.sgmodule (see development archive).
(function () {
  try {
  const opts = {
    splash:true, popup:true, search:true, activity:true, nearby:true, home_shop:true,
    home_feed:true, nearby_store:true, service_ads:true, my_ads:true, my_points:true,
    my_device:true, ringtone:true, my_wallet:false, enabled:true, hide_reminder:false
  };
  function bool(x) { return x === true || x === "true"; }
  let arg = {};
  try {
    if (typeof $argument === "string") {
      try { arg=JSON.parse($argument); } catch (_) {
        $argument.split("&").forEach(p=>{const i=p.indexOf("=");if(i>0)arg[p.slice(0,i)]=p.slice(i+1);});
      }
    } else if (typeof $argument === "object" && $argument) arg=$argument;
  } catch (_) {}
  Object.keys(opts).forEach(k=>{if(arg&&Object.prototype.hasOwnProperty.call(arg,k)&&(typeof arg[k]==="boolean"||arg[k]==="true"||arg[k]==="false"))opts[k]=bool(arg[k]);});

  function installPanel(initial,endpoint){
    "use strict";
    let state={...initial}, sheet=null, pending=false, scheduled=false;
    const labels={enabled:"净化总开关",nearby:"隐藏附近 闪送",home_shop:"隐藏购物频道栏",home_feed:"隐藏底部推荐流",hide_reminder:"隐藏全部服务提醒（含流量提醒）",my_device:"隐藏我的设备",my_points:"隐藏到期积分",my_wallet:"隐藏我的钱包",my_ads:"隐藏底部推广图标"};
    const ids=Object.keys(labels);
    const id="sun-unicom-entry";
    function add(parent,tag,text){
      const e=document.createElement(tag); if(text!==undefined)e.textContent=text; parent.appendChild(e); return e;
    }
    function setHidden(e,on){
      if(!e)return;
      if(on){if(e.getAttribute("data-sun-unicom-hide")!=="1")e.setAttribute("data-sun-unicom-hide","1");}
      else if(e.hasAttribute("data-sun-unicom-hide"))e.removeAttribute("data-sun-unicom-hide");
    }
    function show(){
      if(!sheet){
        const overlay=add(document.body,"div");overlay.id="sun-unicom-dialog";overlay.hidden=true;
        overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");
        sheet=add(overlay,"section");sheet.id="sun-unicom-sheet";
        const h=add(sheet,"h2","联通 · 净化设置");
        const close=add(h,"button","×");close.type="button";close.style.float="right";close.setAttribute("aria-label","关闭");
        close.addEventListener("click",()=>{overlay.hidden=true;});
        overlay.addEventListener("click",e=>{if(e.target===overlay)overlay.hidden=true;});
        for(const key of ids){const row=add(sheet,"label");add(row,"span",labels[key]);const check=add(row,"input");check.type="checkbox";check.name=key;}
        const msg=add(sheet,"div","设置仅在本机 Loon 保存。重新打开联通后生效；独立广告域名规则需关闭整个插件。");
        msg.id="sun-unicom-msg";msg.setAttribute("aria-live","polite");
        const actions=add(sheet,"div");actions.id="sun-unicom-actions";
        const reset=add(actions,"button","恢复默认");reset.type="button";
        const save=add(actions,"button","保存设置");save.type="button";save.id="sun-unicom-save";
        async function change(action){
          if(pending)return;pending=true;save.disabled=reset.disabled=true;msg.textContent="正在保存…";
          try{
            const req={action};
            if(action==="save"){req.values={};for(const key of ids)req.values[key]=sheet.querySelector('input[name="'+key+'"]').checked;}
            // No auth/cookie/referrer; synthetic URL intercepted by Loon. Only boolean switches are sent.
            const send=payload=>fetch(endpoint,{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",headers:{"Content-Type":"application/json","X-Loon-Unicom-Settings":"v12"},body:JSON.stringify(payload)});
            const probe=await send({action:"probe"});
            if(!probe.ok||probe.headers.get("X-Loon-Unicom-Local")!=="v12")throw Error("未命中本地设置接口");
            const check=await probe.json();if(!check.ok||check.version!=="v12")throw Error("本地探测失败");
            const res=await send(req);
            if(!res.ok||res.headers.get("X-Loon-Unicom-Local")!=="v12")throw Error("未命中本地设置接口");
            const out=await res.json();
            if(!out.ok||out.version!=="v12"||!out.values||ids.some(k=>typeof out.values[k]!=="boolean"))throw Error("本地校验失败");
            state=Object.fromEntries(ids.map(k=>[k,out.values[k]]));sync();sweep();
            msg.textContent=action==="reset"?"已恢复为 Loon 配置默认值，重启联通后全部生效。":"已保存，仅本机生效。重启联通后全部生效。";
          }catch(e){msg.textContent="保存失败，请确认 Loon 已开启该插件和 MitM。未修改设置。";}
          finally{pending=false;save.disabled=reset.disabled=false;}
        }
        reset.addEventListener("click",()=>change("reset"));save.addEventListener("click",()=>change("save"));
      }
      sync();sheet.parentElement.hidden=false;
    }
    function sync(){if(sheet)for(const k of ids)sheet.querySelector('input[name="'+k+'"]').checked=state[k];}
    function text(e){return (e.textContent||"").replace(/\s+/g,"");}
    const fallbackId="sun-unicom-fallback-v13";
    let boundFallback=null;
    function bindButton(button){
      button.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();show();},true);
    }
    function floating(){
      let e=document.getElementById(fallbackId);
      if(!e&&document.body){e=document.createElement("button");e.id=fallbackId;e.type="button";e.textContent="净化设置";document.body.appendChild(e);}
      if(e&&boundFallback!==e){boundFallback=e;bindButton(e);}
      return e;
    }
    function isVisible(e){
      if(!e||!e.isConnected||typeof e.getBoundingClientRect!=="function"||typeof window==="undefined")return false;
      const r=e.getBoundingClientRect(), w=window.innerWidth||0, h=window.innerHeight||0;
      if(r.width<32||r.height<24||r.left<0||r.top<0||r.right>w||r.bottom>h)return false;
      for(let a=e;a&&a!==document.body;a=a.parentElement){
        const cs=window.getComputedStyle(a);
        if(cs.display==="none"||cs.visibility==="hidden"||Number(cs.opacity)===0)return false;
        if(a!==e&&/(hidden|clip|scroll|auto)/.test(cs.overflow+" "+cs.overflowX+" "+cs.overflowY)){
          const z=a.getBoundingClientRect();
          if(r.left<z.left||r.right>z.right||r.top<z.top||r.bottom>z.bottom)return false;
        }
      }
      return true;
    }
    function sweep(){
      const float=floating();
      const root=document.querySelector(".mypage");
      if(!root){if(float)float.hidden=false;return;}
      let entry=document.getElementById(id);
      // On a five-column Duo layout the original row must not gain a sixth tile.
      // Find the row via rendered labels and append an independent short settings strip AFTER the row.
      const labels=["领券中心","我的礼包","我的订单","浏览记录","购机特惠"];
      const order=[...root.querySelectorAll("span,div,p,a")].find(e=>e.children.length===0&&text(e)==="我的订单");
      let row=null, tiles=0;
      if(order){
        for(let a=order.parentElement;a&&a!==root;a=a.parentElement){
          const exact=[...a.querySelectorAll("span,div,p,a")].filter(e=>e.children.length===0&&labels.includes(text(e))).map(text);
          const distinct=new Set(exact);
          if(distinct.size>=3&&distinct.has("我的订单")&&a.parentElement){row=a;tiles=distinct.size;break;}
        }
      }
      if(row&&row.parentElement){
        if(!entry){
          entry=document.createElement("button");entry.id=id;entry.type="button";entry.textContent="⚙ 净化设置";bindButton(entry);
        }
        if(entry.parentElement!==row.parentElement||row.nextSibling!==entry)row.parentElement.insertBefore(entry,row.nextSibling);
      }else if(entry&&entry.parentElement){
        entry.parentElement.removeChild(entry);entry=null;
      }
      // The server-inserted floating button stays visible if the order strip is absent, clipped, or offscreen.
      if(float)float.hidden=isVisible(entry);
      // Original H5 research identified direct my-page promotional modules. Only narrowly evidenced labels;
      // don't hide unknown containers, mixed service/order/balance elements, or functioning entry controls.
      for(const child of root.children){
        if(child===entry||child.id==="myPackage"||child.classList.contains("allbox"))continue;
        const t=text(child);
        const sensitive=/我的订单|账户余额|充值|缴费|我的套餐|家庭|副卡|合约|云盘|客服|账单|通话|流量剩余/;
        const knownDevice=/我的设备|换机享补贴/.test(t);
        const knownPoints=/到期积分|积分当钱花/.test(t);
        const knownWallet=/我的钱包/.test(t);
        const knownGrid=/享数码好物|1元1GB|积分兑好物/.test(t);
        const target=t.length<180&&!sensitive.test(t)&&((knownDevice&&state.my_device)||(knownPoints&&state.my_points)||(knownWallet&&state.my_wallet)||(knownGrid&&state.my_ads));
        setHidden(child,state.enabled&&target);
      }
      // Only the exact promotional markers in the known package component. Never hide the full package card.
      const packageRoot=root.querySelector("#myPackage");
      if(packageRoot){
        for(const e of packageRoot.querySelectorAll(".screenTypeDiv,.new12-box > :not(.box-left)")){
          const t=text(e);
          setHidden(e,state.enabled&&state.my_ads&&/宽带办理|装宽带|套餐升级/.test(t)&&!/余额|剩余|我的套餐|账单|已用/.test(t));
        }
      }
    }
    function schedule(){if(scheduled)return;scheduled=true;setTimeout(()=>{scheduled=false;sweep();},80);}
    function start(){sweep();new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true,characterData:true});if(typeof window!=="undefined"){window.addEventListener("resize",schedule);window.addEventListener("scroll",schedule,true);}}
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
  }


  const STORE="sun.unicom.clean.panel.v12", LOCAL="/.well-known/loon-unicom-clean-v12";
  const KEYS=["enabled","nearby","home_shop","home_feed","hide_reminder","my_device","my_points","my_wallet","my_ads"];
  const ownKey=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k);
  const base={...opts};
  let persisted={};
  try{
    const r=JSON.parse($persistentStore.read(STORE)||"{}");
    if(r&&typeof r==="object"&&!Array.isArray(r)) for(const k of KEYS) if(typeof r[k]==="boolean") persisted[k]=r[k];
  }catch(_){}
  const active={...base,...persisted};
  const url=String($request.url||"");
  const imgMatch=url.match(/^https:\/\/img\.client\.10010\.com(\/[^?#]*)(?:\?[^#]*)?$/);
  const imgPath=imgMatch&&imgMatch[1];
  function json(status,data){$done({response:{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Loon-Unicom-Local":"v12"},body:JSON.stringify(data)}});}
  function header(h,k){
    for(const n of Object.keys(h||{}))if(n.toLowerCase()===k.toLowerCase())return h[n];
    return "";
  }
  const htmlPaths=["/myinfo12/index.html","/homejingxuan12/index.html"];
  if(typeof $response==="undefined"||!$response){
    if(imgPath===LOCAL){
      try{
        const headers=$request.headers||{}, method=String($request.method||"").toUpperCase();
        const origin=header(headers,"Origin"), mark=header(headers,"X-Loon-Unicom-Settings");
        if(method!=="POST"||mark!=="v12"||(origin&&origin!=="https://img.client.10010.com"))return json(403,{ok:false});
        if(typeof $request.body!=="string"||$request.body.length>2048)return json(400,{ok:false});
        const req=JSON.parse($request.body);
        if(!req||typeof req!=="object"||Array.isArray(req))return json(400,{ok:false});
        if(req.action==="probe"&&Object.keys(req).length===1)return json(200,{ok:true,version:"v12"});
        let next={};
        if(req.action==="save"&&Object.keys(req).length===2&&req.values&&typeof req.values==="object"&&!Array.isArray(req.values)){
          const ks=Object.keys(req.values);
          if(ks.length!==KEYS.length||ks.some(k=>!KEYS.includes(k)||typeof req.values[k]!=="boolean"))return json(400,{ok:false});
          for(const k of KEYS)next[k]=req.values[k];
        }else if(req.action==="reset"&&Object.keys(req).length===1){next={};}
        else return json(400,{ok:false});
        const encoded=JSON.stringify(next);
        if($persistentStore.write(encoded,STORE)!==true||$persistentStore.read(STORE)!==encoded)return json(500,{ok:false});
        const conf={...base,...next};
        const values={};for(const k of KEYS)values[k]=conf[k];
        return json(200,{ok:true,version:"v12",values});
      }catch(_){return json(400,{ok:false});}
    }
    if(imgPath==="/homepopup/index.html"&&active.enabled&&active.popup){
      return $done({response:{status:200,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"},body:"<!doctype html><html><body></body></html>"}});
    }
    if(htmlPaths.includes(imgPath)){
      // Revalidate only these exact HTML pages; retain all auth and ordinary headers unchanged.
      const headers={...($request.headers||{})};
      for(const k of Object.keys(headers))if(/^(if-none-match|if-modified-since|cache-control)$/i.test(k))delete headers[k];
      headers["Cache-Control"]="no-cache";
      return $done({headers});
    }
    return $done({});
  }
  if(imgPath&&htmlPaths.includes(imgPath)){
    if(String($response.status)!=="200"||typeof $response.body!=="string")return $done({});
    const html=$response.body;
    if(!/<html(?:\s|>)/i.test(html)||!/<head(?:\s|>)/i.test(html)||/id=["']?sun-unicom-v1[23]/i.test(html))return $done({});
    let code="", fallback="";
    if(imgPath==="/homejingxuan12/index.html"){
      if(!active.enabled||!active.home_feed||!/<title>\s*精选\s*<\/title>/i.test(html)||!/\bid\s*=\s*['"]?app(?:['"\s>])/i.test(html))return $done({});
      code='<style id="sun-unicom-v13">#app,#loadmon{display:none!important}body{background:transparent!important;margin:0!important}</style>';
    }else{
      if(!/<title>\s*我的页面\s*<\/title>/i.test(html)||!/\bid\s*=\s*['"]?app(?:['"\s>])/i.test(html))return $done({});
      const ui={};for(const k of KEYS)ui[k]=active[k];
      const css='#sun-unicom-fallback-v13{position:fixed!important;right:12px!important;bottom:calc(70px + env(safe-area-inset-bottom,0px))!important;z-index:2147483639!important;background:#cf1428!important;color:white!important;border:0!important;border-radius:18px!important;padding:10px 14px!important;box-shadow:0 2px 8px #0004!important;font:600 14px system-ui,-apple-system,sans-serif!important;width:auto!important;height:auto!important;max-width:80vw!important}#sun-unicom-fallback-v13[hidden]{display:none!important} [data-sun-unicom-hide="1"]{display:none!important}#sun-unicom-entry{font:inherit;border:0;border-radius:10px;padding:9px 12px;color:#b60016;background:#fff;flex:none;display:block;margin:6px auto;min-height:34px;min-width:100px;cursor:pointer}#sun-unicom-dialog{position:fixed;inset:0;z-index:2147483640;background:#0008;display:flex;align-items:flex-end;justify-content:center;font-family:system-ui,-apple-system,sans-serif}#sun-unicom-dialog[hidden]{display:none!important}#sun-unicom-sheet{box-sizing:border-box;width:min(100%,640px);max-height:84vh;overflow:auto;background:#f5f5f7;color:#202124;border-radius:18px 18px 0 0;padding:16px 18px calc(18px + env(safe-area-inset-bottom));font-size:15px}#sun-unicom-sheet h2{font-size:18px;margin:0 0 14px}#sun-unicom-sheet label{background:#fff;display:flex;justify-content:space-between;align-items:center;padding:12px;margin:2px 0;border-radius:7px;gap:10px}#sun-unicom-sheet input{width:22px;height:22px;accent-color:#d30d27}#sun-unicom-sheet button{font:inherit;border:0;padding:10px 12px;border-radius:10px;cursor:pointer}#sun-unicom-actions{display:flex;gap:10px;margin-top:12px}#sun-unicom-actions button{flex:1}#sun-unicom-save{background:#d30d27;color:#fff}#sun-unicom-msg{font-size:12px;color:#555;margin:10px 0;min-height:1em}';
      code='<style id="sun-unicom-v13">'+css+'</style><script id="sun-unicom-ui-v13">('+installPanel.toString()+')('+JSON.stringify(ui)+','+JSON.stringify(LOCAL)+');</script>';
      fallback='<button id="sun-unicom-fallback-v13" type="button" aria-label="联通净化设置">净化设置</button>';
    }
    let body=html.replace(/<\/head\s*>/i,end=>code+end);
    if(fallback){if(!/<body(?:\s|>)/i.test(body))return $done({});body=body.replace(/<body(?:\s[^>]*|)>/i,opening=>opening+fallback);}
    if(imgPath==="/myinfo12/index.html")console.log("联通净化 V1.3：我的H5已注入设置（不含个人信息）");
    if(body===html)return $done({});
    const headers={...($response.headers||{})};
    for(const k of Object.keys(headers))if(/^(content-length|content-encoding|etag|last-modified|age|expires|cache-control)$/i.test(k))delete headers[k];
    headers["Cache-Control"]="no-store";
    return $done({headers,body});
  }
  Object.assign(opts,active);
  if(!opts.enabled)return $done({});

  const isObj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
  const own=(v,k)=>isObj(v)&&Object.prototype.hasOwnProperty.call(v,k);
  let dirty=false;
  function set(o,k,v){
    if(!own(o,k))return;
    const prior=o[k];
    if(v===null){
      if(prior!==null&&(isObj(prior)||Array.isArray(prior))){o[k]=v;dirty=true;}
      return;
    }
    if(Array.isArray(v)){
      if(Array.isArray(prior)&&prior.length){o[k]=v;dirty=true;}
      return;
    }
    if(typeof prior===typeof v&&prior!==v){o[k]=v;dirty=true;}
  }
  function fields(o, values){Object.keys(values).forEach(k=>set(o,k,values[k]));}
  function clearList(o,k){set(o,k,[]);}
  function success(o) {
    // Do not mutate explicit authentication or error responses; known success envelopes only.
    for(const k of ["code","respCode","status","resultCode"]){
      if(own(o,k)&&!["0","00","0000","000000","000","200","00000000","success","SUCCESS","00000"].includes(String(o[k]))) return false;
    }
    return true;
  }
  const u=String($request.url||"").match(/^https:\/\/m\.client\.10010\.com(\/[^?#]*)(?:\?([^#]*))?(?:#.*)?$/i);
  if(!u||String($response.status||200)!=="200"||typeof $response.body!=="string"){ $done({});return; }
  let b;try{b=JSON.parse($response.body);}catch(_){$done({});return;}
  if(!isObj(b)||!success(b)){ $done({});return; }
  const p=u[1], q=u[2]||"", d=b.data;
  function pref(x){return p===x||p.startsWith(x+"/");}
  const index="/clientIndex/api/v1/index/";
  const mine="/clientMyPage/v1/api/";
  if(p==="/mobileService/customer/accountListData.htm"&&opts.splash){
    if(isObj(b.adv)){const x=b.adv.startup_adv;fields(x,{advCntList:[],qkActId:""});}
  } else if(p==="/mobileService/customer/getclientconfig.htm"&&(opts.splash||opts.popup)){
    // Serialized DTO is only rewritten when it is already an object or JSON object.
    function change(o){if(opts.splash)fields(o,{tencentAdvertFlag:"0",adMaxTime:"0"});if(opts.popup)fields(o,{homePopUpUrl:""});}
    change(b);change(d);
    for(const obj of [b,d]){
      if(!isObj(obj))continue;
      for(const k of Object.keys(obj)){
        if(!/dto$/i.test(k))continue;
        if(isObj(obj[k]))change(obj[k]);
        else if(typeof obj[k]==="string"){
          try{let x=JSON.parse(obj[k]), before=JSON.stringify(x);if(isObj(x)){change(x);if(JSON.stringify(x)!==before)obj[k]=JSON.stringify(x);}}catch(_){}
        }
      }
    }
  } else if(pref(index+"queryIndexCfig")){
    if(opts.splash)fields(d,{kaiPingShowFlag:"0"});
    if(opts.popup)fields(d,{blackBarOpenFlag:false,blackBarUrl:"",badgeText:""});
    if(opts.nearby&&isObj(d)&&isObj(d.indexHeadTab)&&Array.isArray(d.indexHeadTab.tabCfgArray)){
      const a=d.indexHeadTab.tabCfgArray;
      const filtered=a.filter(x=>!isObj(x)||!["附近","附近 闪送","闪送"].includes(x.title));
      if(filtered.length&&filtered.length!==a.length){d.indexHeadTab.tabCfgArray=filtered;dirty=true;}
    }
    if(opts.home_shop){fields(d,{indexSelectedTabOpenFlag:false});if(isObj(d)&&isObj(d.indexSelectedTab))clearList(d.indexSelectedTab,"tabCfgArray");}
    if(opts.my_device)fields(d,{myDeviceSwitchFlag:"0",myDeviceProgramUrls:""});
  } else if(p==="/clientIndex/homefusion/fuInter"&&opts.popup){
    fields(b["HomeFusion.backGroundQuery"],{result:[]});fields(b["HomeFusion.fuchuangAdv_A8"],{advCntList:[]});
  } else if(p==="/mobileService/activity/homePopUpActivityNew.htm"&&opts.popup){
    set(b,"data",null);
  } else if(p==="/getDataFromService"&&/(^|&)methodType=topAdGet(?:&|$)/.test(q)&&opts.search){
    fields(b,{data:[]});
  } else if(p==="/search_service/search/searchScrollWord"&&opts.search){
    fields(b,{data:[],list:[],words:[],scrollWord:[]});
    fields(d,{list:[],words:[],scrollWord:[]});
  } else if(p==="/clientIndex/v1/api/query517Active"&&opts.activity){
    fields(d,{carouselFlag:false,fallbackShowFlag:false,homeShowFlag:false,myShowFlag:false,searchShowFlag:false,central:[],top:[]});
  } else if(pref(index+"queryIndexExclusiveOffers")&&opts.activity){
    set(b,"data",null);
  } else if(pref(index+"queryOMO")&&opts.nearby_store){
    fields(d,{omoOpenFlag:"0",omoStarRateOpenFlag:false,useNewGoodsFlag:false,queryOMOHotRecommendDataFlag:false,deviceBlackShowFlag:false,listOMOInfo:[]});
  } else if(pref(index+"queryIndexWaterfall")&&opts.home_feed){
    set(b,"data",null);
  } else if(p==="/clientIndex/v1/api/serviceReminder"&&opts.hide_reminder){
    set(b,"data",null);
  } else if(p==="/mobileserviceNine/api/v1/homeService/getServiceHomeMarketingBits"&&opts.service_ads){
    fields(d,{hiddenTop:true,hiddenBottom:true,topList:[],bottomList:[]});
  } else if(p===mine+"getMyUnicomDate"&&opts.my_ads){
    fields(d,{tagTitle:"",tagLinkUrl:"",tagMaterialId:"",tagQkActId:""});
  } else if(p===mine+"precisionKeyAndActivity"&&opts.my_ads){
    fields(d,{goods:[]});
  } else if(p===mine+"myPoints"&&opts.my_points){
    fields(d,{goodsList:[],myPointsRedShowFlag:false,myPointsShowFlag:false});
  } else if(p===mine+"aggregateFloorConfig"&&opts.my_ads){
    fields(d,{isCarousel:0,aggregateFloorMore:null});
  } else if(p===mine+"myColorfulRingtone"&&opts.ringtone){
    fields(d,{showFlag:false,goodsList:[]});
  } else if(p===mine+"myRecommend"&&opts.my_ads){
    fields(d,{myRecommendShowFlag:false,pageList:[]});
  } else if(p===mine+"copywritingAdvertisement"&&opts.my_ads){
    fields(d,{pageList:[]});
  } else if(p===mine+"myWallet"&&opts.my_wallet){
    fields(d,{payShowFlag:false});
  }
  $done(dirty?{body:JSON.stringify(b)}:{});
  } catch (_) { $done({}); }
})();
