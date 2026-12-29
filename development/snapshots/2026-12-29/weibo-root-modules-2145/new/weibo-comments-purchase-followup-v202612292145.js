/* Weibo comments: preserve existing cleanup and remove confirmed author purchase promotions only. */
(function(){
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

const route=/^https:\/\/api\.weibo\.cn\/2\/statuses\/container_detail_comment(?:\?|$)/;
const replyRoute=/^https:\/\/api\.weibo\.cn\/2\/comments\/build_comments(?:\?|$)/;
const marker="__loon_exact_decimal_v1__";
const lex=/"(?:\\[\s\S]|[^"\\])*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+\-]?\d+)?/g;
const restore=new RegExp('\\{"'+marker+'":"(-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[Ee][+\\-]?\\d+)?)"\\}','g');
function intEq(v,n){return v===n||v?.[marker]===String(n);}
function ironTip(x){
  const d=x?.data;
  return x?.category==="detail" && x.type==="comment_header_tip" &&
    intEq(d?.tip_type,3) && intEq(d?.tip_biz_type,0) &&
    typeof d.tip_msg==="string" && d.tip_msg.startsWith("查看我的铁粉关系") &&
    typeof d.tip_scheme==="string" && d.tip_scheme.startsWith("sinaweibo://cardlist?");
}
function blockTip(x){
  const d=x?.data;
  return x?.category==="detail" && x.type==="comment_header_tip" &&
    intEq(d?.tip_type,0) && intEq(d?.tip_biz_type,0) &&
    typeof d.tip_msg==="string" &&
    d.tip_msg.length<=200 && /30\s*天内[\s\S]*?拉黑[\s\S]*?恶意评论用户[\s\S]*?请谨慎评论/.test(d.tip_msg);
}
function replyAd(x){
  const d=x?.data;
  return x?.item_category==="trend" && intEq(x.type,1) &&
    intEq(x.commentAdType,1) && d?.item_category==="status" &&
    intEq(d.is_ad,1) && d.ad_from_comment===true;
}
function robotSummary(x){
  const d=x?.data, w=d?.wboxParam;
  return x?.category==="card" && intEq(d?.card_type,236) &&
    w?.title==="罗伯特总结" &&
    typeof d.wboxScheme==="string" && d.wboxScheme.startsWith("sinaweibo://wbox?") &&
    typeof w.scheme==="string" && w.scheme.startsWith("sinaweibo://mppopupwindow?") &&
    Array.isArray(w.opinions) && w.opinions.length>0 &&
    w.opinions.every(y=>y && typeof y.opinion==="string" && typeof y.short_opinion==="string" &&
      (typeof y.rate==="string" || typeof y.rate==="number" || typeof y.rate?.[marker]==="string"));
}
function adPurchaseLink(u){
  return u?.origin_object_type==="adFeedTextLink" && intEq(u.url_type,39) &&
    u.result===true && typeof u.long_url==="string" &&
    /^https:\/\/shorturl\.biz\.weibo\.cn\//.test(u.long_url) &&
    typeof u.ori_url==="string" && u.ori_url.startsWith("sinaweibo://browser?");
}
function uid(x){
  const u=x?.user;
  const k=u?.idstr??u?.id?.[marker]??u?.id;
  return typeof k==="string" || Number.isSafeInteger(k) ? String(k) : null;
}
function aiAccountComment(x){
  const d=x?.data;
  if(x?.category!=="detail" || x.type!=="comment" || d?.item_category!=="comment")return false;
  const u=d.user, n=uid(d);
  if(n!=="7892270010")return false;
  const real=u?.id?.[marker]??u?.id;
  return real===undefined || String(real)==="7892270010";
}
function authorPurchasePromotion(x){
  const d=x?.data;
  if(x?.category!=="detail" || x.type!=="comment" || d?.item_category!=="comment" ||
    d.is_mblog_author!==true || !Array.isArray(d.url_struct))return false;
  if(intEq(d.commercial_id,1) && d.url_struct.some(u=>adPurchaseLink(u)&&u.url_title==="官方购买链接"))return true;
  const link=d.url_struct.length===1?d.url_struct[0]:null;
  if(!adPurchaseLink(link) || typeof link.short_url!=="string" || !/^https?:\/\/\S+$/.test(link.short_url) ||
    typeof d.text!=="string" || d.text.trim()!==link.short_url ||
    !Array.isArray(d.comments))return false;
  const owner=uid(d);
  return d.comments.some(r=>r && (r.is_mblog_author===true || (owner!==null && uid(r)===owner)) &&
    typeof r.text==="string" && /(?:淘宝|天猫|京东)[^。！？\n]{0,16}(?:官旗|旗舰店)|官方旗舰店/.test(r.text));
}
function relatedHeader(x){
  const a=x?.items, h=a?.[0], t=a?.[1];
  return x?.category==="group"&&x.type==="vertical"&&Array.isArray(a)&&a.length===2&&
    h?.category==="card"&&intEq(h.data?.card_type,228)&&typeof h.data.text==="string"&&
    h.data.text.startsWith("相关评论")&&h.data.topic_struct!=null&&
    t?.category==="card"&&intEq(t.data?.card_type,143);
}
function relatedComment(x){
  const d=x?.data;
  return x?.category==="detail"&&x.type==="comment"&&d?.item_category==="comment"&&
    (d.is_comment_supp===true||intEq(d.is_comment_supp,1))&&
    d.ad_from_comment===true;
}
function stripRelatedItems(xs){
  const result=[];
  for(let i=0;i<xs.length;i++){
    if(relatedHeader(xs[i])&&relatedComment(xs[i+1])){
      while(i+1<xs.length&&relatedComment(xs[i+1]))i++;
      continue;
    }
    result.push(xs[i]);
  }
  return result;
}
function transform(url,status,body,iron,block,reply,robot,promo,related=false,ai=false){
  const root=route.test(url), sub=replyRoute.test(url);
  if(status!==200||(!root&&!sub)||typeof body!=="string"||body.length>3*1024*1024||!(root?(iron||block||robot||promo||related||ai):reply))return body;
  try{
    if(body.includes(marker)||body.includes("\\u")) JSON.parse(body,(k,v)=>{if(k===marker)throw Error("reserved");return v;});
    const data=JSON.parse(body.replace(lex,s=>s[0]==='"'?s:'{"'+marker+'":"'+s+'"}'));
    const key=root?"items":"datas";
    if(!Array.isArray(data?.[key]))return body;
    const source=(root&&related)?stripRelatedItems(data[key]):data[key];
    const items=source.filter(x=>{
      if(sub)return !replyAd(x);
      if(iron&&(x?.type==="trend"||(x?.commentAdType?.[marker]===undefined?x?.commentAdType:Number(x.commentAdType[marker]))||ironTip(x)))return false;
      return !(ai&&aiAccountComment(x)) && !(block&&blockTip(x)) && !(robot&&robotSummary(x)) && !(promo&&authorPurchasePromotion(x));
    });
    if(items.length===data[key].length)return body;
    data[key]=items;
    return JSON.stringify(data).replace(restore,"$1");
  }catch{return body;}
}
if(typeof module!=="undefined"&&module.exports){module.exports={transform,robotSummary,authorPurchasePromotion,aiAccountComment,wb4Filter};return;}
if(typeof $done!=="function")return;
try{
  const args=(typeof $argument==="object"&&$argument!==null)?$argument:{};
  const enabled=k=>{const v=args[k];return v===undefined||v===true||v==="true"||v===1||v==="1";};
  const result=transform($request.url,Number($response.status??$response.statusCode),$response.body,enabled("weibo_iron_fan"),enabled("weibo_block_tip"),enabled("weibo_reply_ad"),enabled("weibo_robot_summary"),enabled("weibo_author_purchase_comment"),enabled("weibo_detail_related_comments"),enabled("weibo_comment_ai_account"));
  const merged=wb4Filter(result,args.test_weibo_wbox_combined);
  $done(merged===$response.body?{}:{body:merged});
}catch{$done({});}
})();
