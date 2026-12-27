// 联通净化 V1.0: independent JSON response filtering; no account capture, networking or persistence.
// Behavioral reference: Tag36/Surge unicom.sgmodule (see development archive).
(function () {
  try {
  const opts = {
    splash:true, popup:true, search:true, activity:true, nearby:true, home_shop:true,
    home_feed:true, nearby_store:true, service_ads:true, my_ads:true, my_points:true,
    my_device:true, ringtone:true, my_wallet:false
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
  Object.keys(opts).forEach(k=>{opts[k]=Object.prototype.hasOwnProperty.call(arg,k)&&bool(arg[k]);});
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
