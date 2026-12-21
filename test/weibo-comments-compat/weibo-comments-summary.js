/* Weibo comments: 05:01-compatible rules plus exact Robert summary removal. */
(function(){
"use strict";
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
function transform(url,status,body,iron,block,reply,robot){
  const root=route.test(url), sub=replyRoute.test(url);
  if(status!==200||(!root&&!sub)||typeof body!=="string"||body.length>3*1024*1024||!(root?(iron||block||robot):reply))return body;
  try{
    if(body.includes(marker)||body.includes("\\u")) JSON.parse(body,(k,v)=>{if(k===marker)throw Error("reserved");return v;});
    const data=JSON.parse(body.replace(lex,s=>s[0]==='"'?s:'{"'+marker+'":"'+s+'"}'));
    const key=root?"items":"datas";
    if(!Array.isArray(data?.[key]))return body;
    const items=data[key].filter(x=>{
      if(sub)return !replyAd(x);
      if(iron&&(x?.type==="trend"||(x?.commentAdType?.[marker]===undefined?x?.commentAdType:Number(x.commentAdType[marker]))||ironTip(x)))return false;
      return !(block&&blockTip(x)) && !(robot&&robotSummary(x));
    });
    if(items.length===data[key].length)return body;
    data[key]=items;
    return JSON.stringify(data).replace(restore,"$1");
  }catch{return body;}
}
if(typeof module!=="undefined"&&module.exports){module.exports={transform,robotSummary};return;}
if(typeof $done!=="function")return;
try{
  const args=(typeof $argument==="object"&&$argument!==null)?$argument:{};
  const enabled=k=>{const v=args[k];return v===undefined||v===true||v==="true"||v===1||v==="1";};
  const result=transform($request.url,Number($response.status??$response.statusCode),$response.body,enabled("weibo_iron_fan"),enabled("weibo_block_tip"),enabled("weibo_reply_ad"),enabled("weibo_robot_summary"));
  $done(result===$response.body?{}:{body:result});
}catch{$done({});}
})();
