/* Weibo profile-only compatibility adapter. Original implementation; no imports or network. */
(function(root){
"use strict";
// Common four-module filter; exact identity + page, never a broad network rule.
function wb4Filter(body,on) {
 const ids={e2tymx47d6:['pages/discoverdialog/discoverdialog'],vortj0z422:['pages/cny/cny','pages/discoverwindow/discoverwindow'],mqaxh72dt4:['pages/banner/banner'],a7hyx4xtgc:['pages/index/index']};
 if(!(on===true||on==='true'||on===1||on==='1')||typeof body!=='string'||body.length>3*1024*1024||!Object.keys(ids).some(x=>body.includes(x)))return body;
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x), norm=x=>x.replace(/%2f/ig,'/'), hit=(id,page)=>Object.prototype.hasOwnProperty.call(ids,id)&&ids[id].includes(page);
 function sm(s){if(typeof s!=='string'||!s.startsWith('sinaweibo://wbox?'))return false;const qs=s.slice(17).split('&'),a=qs.filter(x=>x.startsWith('id=')).map(x=>x.slice(3)),b=qs.filter(x=>x.startsWith('page=')).map(x=>norm(x.slice(5)));return a.length===1&&b.length===1&&hit(a[0],b[0]);}
 function dir(x){if(!obj(x))return false;const a=[...new Set([x.id,x.appId,x.appid,x.wboxId,x.wbox_id].filter(v=>typeof v==='string'))],b=[...new Set([x.page,x.pagePath,x.page_path].filter(v=>typeof v==='string').map(norm))];return [x.scheme,x.wboxScheme,x.wbox_scheme].some(sm)||(a.length===1&&b.length===1&&hit(a[0],b[0]));}
 const marker='__wb4_exact_number_v1__';
 const int=(v,n)=>v===n||v?.[marker]===String(n);
 function protect(x){const d=x?.data;return obj(x)&&((x.category==='feed'&&d?.item_category==='status'&&!int(d?.is_ad,1))||(x.category==='detail'&&['status','comment'].includes(x.type))||(x.item_category==='status'&&!int(x.is_ad,1))||x.item_category==='comment'||x.category==='comment');}
 function owned(x){if(!obj(x)||protect(x))return false;const d=x.data||{},marked=['card','wboxcard','dynamic','module','wbox','ad'].includes(x.category)||['wbox','ad'].includes(x.type)||typeof x.card_type==='number'||typeof d.card_type==='number'||obj(x.card_type)&&marker in x.card_type||obj(d.card_type)&&marker in d.card_type||int(x.is_ad_card,1)||int(x.is_ad,1)||int(x.card_ad_style,1);return (marked&&(dir(x)||dir(d)||dir(d.ad_wbox)||dir(d.adWbox)))||dir(x.ad_wbox)||dir(x.adWbox);}
 function spacer(x){return obj(x)&&((x.category==='card'&&int(x.data?.card_type,143)&&x.data?.is_detail===true)||(x.category==='cell'&&x.type==='span'&&Object.keys(x).every(k=>['category','type','style'].includes(k))));}
 function group(x){return obj(x)&&x.category==='group'&&Array.isArray(x.items)&&x.items.length&&x.items.some(owned)&&x.items.every(y=>owned(y)||spacer(y));}
 const names=new Set('ad_wbox adWbox ad_card adCard ad_popup adPopup ad_banner adBanner splash_ad splashAd adx_popup adxPopup discoverdialog discoverDialog discoverwindow discoverWindow banner float_banner floatBanner splash interactive_splash interactiveSplash'.split(' '));
 const lists=new Set('items cards datas modules list components componentList common_struct'.split(' ')),dedicated=new Set('modules components componentList'.split(' '));
 let changed=false;
 function clean(x,depth=0){if(depth>80)throw Error('depth');if(Array.isArray(x))return x.map(z=>clean(z,depth+1));if(!obj(x))return x;for(const k of Object.keys(x)){const v=x[k];if(names.has(k)&&(dir(v)||owned(v))){delete x[k];changed=true;continue;} if(lists.has(k)&&Array.isArray(v)){x[k]=v.flatMap(z=>{if(owned(z)||group(z)||(dedicated.has(k)&&!protect(z)&&dir(z))){changed=true;return [];}const before=obj(z)&&z.category==='group'&&Array.isArray(z.items)&&z.items.length>0;const nxt=clean(z,depth+1);if(before&&Array.isArray(nxt.items)&&nxt.items.length===0){changed=true;return [];}return [nxt];});}else x[k]=clean(v,depth+1);}return x;}
 try {
  // Preserve every numeric token, including 64-bit IDs; reject collisions.
  JSON.parse(body,(k,v)=>{if(k===marker)throw Error('reserved');return v;});
  const lex=/"(?:\\[\s\S]|[^"\\])*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+\-]?\d+)?/g;
  const x=JSON.parse(body.replace(lex,s=>s[0]==='"'?s:'{"'+marker+'":"'+s+'"}'));
  const y=clean(x);
  return changed?JSON.stringify(y).replace(new RegExp('\\{"'+marker+'":"(-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[Ee][+\\-]?\\d+)?)"\\}','g'),'$1'):body;
 }catch{return body;}
}

const KEEP = new Set(["profileme_mine","100505_-_top8","100505_-_recentlyuser","100505_-_manage"]);
const LEGACY_REMOVE = new Set(["mine_attent_title","100505_-_meattent_pic","100505_-_newusertask","100505_-_vipkaitong","100505_-_hongbao2022","100505_-_adphoto","100505_-_hongrenjie2022","100505_-_weibonight2023","100505_-_advideo"]);
const PROMOS = new Set(["2026微博之夜","2026 微博之夜","微博年度推荐","跨年电影愿","任务中心","双旦礼遇季","电竞暖冬宠粉季"]);
const defaults = {removeHomeVip:true,removeHomeCreatorTask:true};
function titles(card) { return typeof card.header?.title?.content === "string" ? card.header.title.content.trim() : ""; }
function id(card) { return card.itemId ?? card.itemid; }
function target(card) {
  if (!card || typeof card !== "object" || KEEP.has(id(card))) return false;
  const t=titles(card);
  return (Array.isArray(card.items) && (t==="我的钱包" || (t==="超话社区" && id(card)==="100505_-_chaohua"))) ||
    (Object.prototype.hasOwnProperty.call(card,"body") && card.header?.desc!=null && PROMOS.has(t));
}
const SHORTCUTS=["我的相册","赞/收藏","浏览记录","草稿箱","我的钱包","微博购订单","创作中心","个性皮肤"];
const TABS=["用户任务","微博购","短剧","稀缺装扮"];
function sameLabels(values,expected) {
  return values.length===expected.length && new Set(values).size===expected.length && expected.every(x=>values.includes(x));
}
function intField(x) {
  return Number.isInteger(x) || (x!==null && typeof x==="object" &&
    Object.keys(x).length===1 && typeof x.__loon_exact_decimal_v1__==="string" &&
    /^-?\d+$/.test(x.__loon_exact_decimal_v1__));
}
// Stable module identity from HAR1526 profile/me, not display label or avatar content.
function visitHistoryTarget(card) {
  return card!==null && typeof card==="object" && !Array.isArray(card) &&
    id(card)==="100505_-_recentlyuser" && card.category==="group" &&
    card.type==="horizontal" && Array.isArray(card.items);
}
function circledTarget(card, legacyVisit=true) {
  if(!card || typeof card!=="object")return false;
  switch(id(card)){
    case "profileme_mine":
    case "100505_-_manage":return false;
    case "100505_-_top8":{
      return Array.isArray(card.items) && sameLabels(card.items.map(x=>typeof x?.content?.content==="string"?x.content.content.trim().replace(/／/g,"/"):""),SHORTCUTS);
    }
    case "100505_-_recentlyuser":
      return legacyVisit && titles(card)==="我最近看过的人" && Array.isArray(card.items);
  }
  const d=card.data,param=d?.wboxParam;
  return intField(card.display) && intField(d?.card_type) &&
    typeof d?.wboxScheme==="string" && d.wboxScheme.length>0 &&
    intField(d.wboxMinSDKVersion) && intField(d.wboxMinRuntimeVersion) &&
    Array.isArray(param?.card_list) && param.card_list.length>0 &&
    Array.isArray(param.channels) && sameLabels(param.channels.map(x=>typeof x?.tab_nam==="string"?x.tab_nam.trim():""),TABS);
}
function aiCompanionTarget(card) {
  return card?.itemId==="100505_-_aibanliao" &&
    card.header!==null && typeof card.header==="object" && !Array.isArray(card.header) &&
    card.body!==null && typeof card.body==="object" && !Array.isArray(card.body);
}
function starBabyTarget(card) {
  return card?.itemId==="100505_-_xb" && card.category==="mine" && card.type==="card5" &&
    card.header?.title?.content==="微博星宝" &&
    Array.isArray(card.body?.click?.modules) &&
    card.body.click.modules.some(x=>x?.type==="scheme" && typeof x.scheme==="string" &&
      /^sinaweibo:\/\/wbox\?/.test(x.scheme) && /(?:[?&])id=ztd1dy84vc(?:&|$)/.test(x.scheme));
}
// Mine-tab campaign cards: six original HAR 1480 cards share this layout and asset family.
// Leave independent star/AI and all ordinary profile controls to their existing switches.
function campaignTarget(card) {
  const k=id(card??{});
  if(typeof k!=="string" || !/^100505_-_[a-z0-9_-]+$/i.test(k) ||
     KEEP.has(k) || k==="100505_-_aibanliao" || k==="100505_-_xb" ||
     card.category!=="mine" || card.type!=="card5" || card.style?.grid!==true) return false;
  const one=x=>x===1 || x==="1" || x?.__loon_exact_decimal_v1__==="1";
  if(!one(card.canEdit) || !one(card.display))return false;
  const h=card.header,b=card.body,f=card.footer;
  if(h?.type!=="pageComponent1" || h.title?.type!=="text" ||
    typeof h.title.content!=="string" || !h.title.content.trim() ||
    h.desc?.type!=="text" || typeof h.desc.content!=="string" ||
    b?.type!=="pageComponent6" || b.image?.type!=="icon" ||
    f?.type!=="pageComponent4" || !Array.isArray(f.items) || !f.items.length)return false;
  const asset=b.image.iconUrl;
  if(typeof asset!=="string" || !(/^https:\/\/a\.sinaimg\.cn\/ent_event\/image\/manual\/asset\/[^/?]+\.(?:png|jpe?g|webp)(?:\?|$)/i.test(asset) ||
      /^https:\/\/d\.sinaimg\.cn\/prd\/\d+\/\d+\/\d{4}\/\d{2}\/\d{2}\/[^/?]+\.(?:png|jpe?g|webp)(?:\?|$)/i.test(asset)))return false;
  const click=o=>o?.click?.type==="group" && Array.isArray(o.click.modules) ?
    o.click.modules.filter(m=>m?.type==="scheme" && typeof m.scheme==="string").map(m=>m.scheme) : [];
  const campaignLink=s=>/^sinaweibo:\/\/wbox\?(?:[^#]*&)?id=[a-z0-9]+(?:&|$)/i.test(s) ||
      /^https?:\/\/t\.cn\/[a-z0-9]+(?:\?|$)/i.test(s);
  const links=click(b).filter(campaignLink);
  const same=o=>click(o).some(x=>links.includes(x));
  if(links.length===0)return false;
  const buttons=f.items.filter(x=>x?.title?.type==="text");
  if(same(h) && buttons.some(same))return true;
  // HAR 1480: "年度推荐" uses a non-clickable header (literal "null"),
  // two action buttons, and repeats the body's Wbox destination in one.
  // Match that module contract, not a title/year/itemId. Never match task-center
  // browser links, normal shortcut grids, or unverified IPA template variants.
  const headerLinks=click(h);
  const wbox=s=>/^sinaweibo:\/\/wbox\?(?:[^#]*&)?id=[a-z0-9]+(?:&|$)/i.test(s);
  return headerLinks.length===1 && headerLinks[0]==="null" &&
    links.length===1 && wbox(links[0]) &&
    f.items.length===2 && buttons.length===2 &&
    buttons.every(x=>{const a=click(x);return a.length===1 && wbox(a[0]);}) &&
    buttons.filter(same).length===1;
}
function moreTarget(card) {
  return card?.itemId==="100505_-_manage" && card.type==="cardEditor" &&
    card.title?.type==="text" && card.title.content?.trim?.()==="更多功能" &&
    Array.isArray(card.images) && card.click?.type==="group" &&
    Array.isArray(card.click.modules) && card.click.modules.some(x=>x?.type==="scheme");
}
function skin(card,icons) {
  if(!Array.isArray(icons)||!Array.isArray(card.items))return;
  let n=0;
  for(const x of card.items){
    if(!x?.image?.style || typeof x.image.style!=="object")continue;
    const icon=icons[n++];
    if(typeof icon!=="string" || !icon)continue;
    x.image.style.darkMode="alpha";x.image.iconUrl=icon;
    if(x.dot)x.dot=[];
  }
}
function legacy(record,cfg) {
  const out=[];
  for(const card of record.items){
    if(!card || typeof card!=="object"){out.push(card);continue;}
    const k=id(card);
    switch(k){
      case "profileme_mine":{
        if(cfg.removeHomeVip && card.header?.vipView)card.header.vipView=null;
        if(Array.isArray(card.items)){
          const row=card.items.find(x=>x?.itemId==="mainnums_friends");
          const click=row?.click?.modules?.[0];
          if(typeof click?.scheme==="string")click.scheme=click.scheme.replace("231093_-_selfrecomm","231093_-_selffollowed");
        }
        out.push(card);continue;
      }
      case "100505_-_top8":skin(card,cfg.profileSkin1);out.push(card);continue;
      case "100505_-_newcreator":
        if(card.type==="grid"){skin(card,cfg.profileSkin2);out.push(card);}
        else if(!cfg.removeHomeCreatorTask)out.push(card);
        continue;
    }
    if(LEGACY_REMOVE.has(k)||((typeof k==="string")&&/100505_-_meattent_-\d+/.test(k)))continue;
    out.push(card);
  }
  record.items=out;
}
function transform(url,status,body,stored,enabled,hideCircled=false,hideMore=false,hideAI=false,hideStar=false,hideCampaign=false,hideVisit=undefined) {
  if(status!==200 || !/^https:\/\/api\.weibo\.cn\/2\/profile\/me(?:\?|$)/.test(url) || typeof body!=="string" || body.length>2*1024*1024) return body;
  if(!enabled && !hideAI && !hideStar && !hideCampaign && !hideVisit)return body;
  const marker="__loon_exact_decimal_v1__";
  if(body.includes(marker)||body.includes("\\u")) {
    try { JSON.parse(body, (key,value)=>{if(key===marker)throw new Error("Reserved key");return value;}); }
    catch {return body;}
  }
  const lex=/"(?:\\[\s\S]|[^"\\])*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+\-]?\d+)?/g;
  try {
    const literal=new RegExp('\\{"'+marker+'":"(-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[Ee][+\\-]?\\d+)?)"\\}','g');
    const raw=body.replace(lex,t=>t[0]==='"'?t:'{"'+marker+'":"'+t+'"}');
    const data=JSON.parse(raw);
    if(!data||!Array.isArray(data.items)||!data.items.some(x=>x&&id(x)==="profileme_mine"))return body;
    if(enabled) {
      let cfg=defaults;
      if(stored){cfg=JSON.parse(stored);if(!cfg||typeof cfg!=="object"||Array.isArray(cfg))return body;}
      legacy(data,cfg);
      data.items=data.items.filter(x=>!target(x)&&!(hideCircled&&circledTarget(x,hideVisit===undefined))&&!(hideMore&&moreTarget(x)));
    }
    if(hideAI || hideStar || hideCampaign || hideVisit) {
      const kept=data.items.filter(x=>!(hideAI&&aiCompanionTarget(x))&&!(hideStar&&starBabyTarget(x))&&!(hideCampaign&&campaignTarget(x))&&!(hideVisit&&visitHistoryTarget(x)));
      if(!enabled && kept.length===data.items.length)return body;
      data.items=kept;
    }
    return JSON.stringify(data).replace(literal,"$1");
  } catch { return body; }
}
if(typeof module!=="undefined"&&module.exports){module.exports={transform,wb4Filter};return;}
if(typeof $done!=="function")return;
try{
  const opts=typeof $argument==="object"&&$argument!==null?$argument:{};
  const val=opts.weibo_profile_promo;
  const blocks=opts.weibo_profile_circled;
  const more=opts.weibo_profile_more;
  const hideMore=more===true||more==="true"||more==="1"||more===1;
  const hideCircled=blocks===true||blocks==="true"||blocks==="1"||blocks===1;
  const enabled=val===true||val==="true"||val==="1"||val===1;
  const ai=opts.weibo_profile_ai_companion;
  const hideAI=ai===true||ai==="true"||ai==="1"||ai===1;
  const star=opts.weibo_profile_star_baby;
  const hideStar=star===true||star==="true"||star==="1"||star===1;
  const campaign=opts.weibo_profile_campaign;
  const hideCampaign=campaign===true||campaign==="true"||campaign==="1"||campaign===1;
  const visit=opts.weibo_profile_visit_history;
  const hideVisit=visit===undefined||visit===true||visit==="true"||visit==="1"||visit===1;
  const response=$response;
  const out=transform($request.url,Number(response.status??response.statusCode),response.body,
    typeof $persistentStore==="undefined"?null:$persistentStore.read("mainConfig"),enabled,hideCircled,hideMore,hideAI,hideStar,hideCampaign,hideVisit);
  const merged=wb4Filter(out,opts.test_weibo_wbox_combined);
  $done(merged===response.body?{}:{body:merged});
} catch {$done({});}
})(globalThis);
