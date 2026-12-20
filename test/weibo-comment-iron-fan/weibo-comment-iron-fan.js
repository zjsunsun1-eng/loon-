/* Scope: native Weibo comment list only. Compatibility checked against fmz200/weibo_ads.js. */
(function(){
"use strict";
const route=/^https:\/\/api\.weibo\.cn\/2\/statuses\/container_detail_comment(?:\?|$)/;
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
function transform(url,status,body,enabled){
  if(!enabled||status!==200||!route.test(url)||typeof body!=="string"||body.length>3*1024*1024)return body;
  try{
    if(body.includes(marker)||body.includes("\\u")) JSON.parse(body,(k,v)=>{if(k===marker)throw Error("reserved");return v;});
    const data=JSON.parse(body.replace(lex,s=>s[0]==='"'?s:'{"'+marker+'":"'+s+'"}'));
    if(!Array.isArray(data?.items))return body;
    // Preserve the matched upstream rule's trend / comment-ad cleanup, but not other routes.
    const items=data.items.filter(x=>x?.type!=="trend" && !(x?.commentAdType?.[marker]===undefined?x?.commentAdType:Number(x.commentAdType[marker])) && !ironTip(x));
    if(items.length===data.items.length)return body;
    data.items=items;
    return JSON.stringify(data).replace(restore,"$1");
  }catch{return body;}
}
if(typeof module!=="undefined"&&module.exports){module.exports={transform};return;}
if(typeof $done!=="function")return;
try{
  const val=(typeof $argument==="object"&&$argument!==null)?$argument.weibo_iron_fan:undefined;
  const enabled=val===undefined||val===true||val==="true"||val===1||val==="1";
  const result=transform($request.url,Number($response.status??$response.statusCode),$response.body,enabled);
  $done(result===$response.body?{}:{body:result});
}catch{$done({});}
})();
