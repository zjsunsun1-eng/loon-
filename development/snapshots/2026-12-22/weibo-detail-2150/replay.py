import base64, collections, hashlib, json, re, subprocess, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit, parse_qs, unquote

def demand(ok, label):
    if not ok:
        raise ValueError(label)
def read_request(path):
    req = json.loads(path.read_bytes())
    demand(type(req) is dict and set(req) == {"asset_id","sha256","mode","needles"}, "invalid request fields")
    demand(type(req["asset_id"]) is int and 0 < req["asset_id"] < 10**13, "invalid asset id")
    demand(type(req["sha256"]) is str and re.fullmatch("[0-9a-f]{64}", req["sha256"]), "invalid digest")
    demand(req["mode"] in ("structural", "feed_regression"), "invalid mode")
    n = req["needles"]
    demand(type(n) is list and len(n) <= 6, "invalid needles list")
    demand(all(type(x) is str and 2 <= len(x) <= 80 and x.isprintable() for x in n), "invalid needle length")
    return req
def read_body(response):
    try:
        c=response["content"]; t=c["text"]
        if type(t) is not str or len(t) > 12_000_000:
            return None
        if c.get("encoding") == "base64":
            t=base64.b64decode(t,validate=True)
        v=json.loads(t)
        return v if type(v) in (dict,list) else None
    except (KeyError,TypeError,ValueError,RecursionError):
        return None
def obj(x):
    return x if type(x) is dict else {}
def verified_file(d,request,meta):
    path=d/"input.har"
    demand(path.stat().st_size==meta["size"],"asset size verification failed")
    sha=hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda:f.read(1024*1024),b""):
            sha.update(chunk)
    demand(sha.hexdigest()==request["sha256"],"asset digest verification failed")
    return path
# jq streams the outer document; only needed entry keys reach Python.
# Oversized individual entries are counted but never materialized by the inspector.
EXTRACT = 'fromstream(3|truncate_stream(inputs|select(.[0][0:2]==["log","entries"]))) | if type=="object" then {request:{url:.request.url},response:{status:.response.status,content:.response.content,_loonOriginal:(.response._loonOriginal|if type=="object" then {content:.content} else null end)}} else . end'
def read_entries(path):
    proc=subprocess.Popen(["jq","--stream","-cn",EXTRACT,str(path)],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
    try:
        with proc.stdout as f:
            limit=24*1024*1024
            while True:
                line=f.readline(limit+1)
                if not line:
                    break
                if len(line)>limit:
                    while line and not line.endswith(b'\n'):
                        line=f.readline(limit+1)
                    yield None
                    continue
                yield json.loads(line)
        demand(proc.wait()==0,"invalid HAR stream")
    finally:
        if proc.poll() is None:
            proc.kill()
            proc.wait()
def runjq(rule,body):
    p=subprocess.run(["jq","-c",rule],input=body,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=15)
    demand(p.returncode==0,"jq error")
    return json.loads(p.stdout)
def codefile(d,key,src):
    (d/key).write_text(src,encoding="utf-8")
def runjs(d,name,route,body,related,old_on):
    p=subprocess.run(["node","-e","const fs=require('fs');const m=require(process.argv[1]);let b=fs.readFileSync(0,'utf8');const on=process.argv[4]==='1';process.stdout.write(m.transform('https://api.weibo.cn'+process.argv[2],200,b,on,on,on,on,on,process.argv[3]==='1'));",str(d/name),route,"1" if related else "0","1" if old_on else "0"],input=body,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=15)
    demand(p.returncode==0,"JS error")
    return json.loads(p.stdout)
RULES=json.loads("{\"rollback.plugin\":{\"weibo_detail_related_author\":\". as $root | try (if (.pageHeader.data.items|type)==\\\"array\\\" then .pageHeader.data.items|=map(select((type==\\\"object\\\" and .category==\\\"group\\\" and .type==\\\"vertical\\\" and .header.category==\\\"cell\\\" and .header.type==\\\"title\\\" and .header.title.content==\\\"相关推荐\\\" and (.items|type)==\\\"array\\\" and (.items|length)==2 and .items[0].category==\\\"card\\\" and .items[0].data.card_type==143 and ((.items[1].category==\\\"card\\\" and .items[1].data.card_type==10 and (.items[1].data.user|type)==\\\"object\\\" and (.items[1].data.buttons|type)==\\\"array\\\") or (.items[1].category==\\\"wboxcard\\\" and .items[1].data.card_type==236 and .items[1].data.is_ad_card==1 and .items[1].data.is_detail==true and (.items[1].data.promotion|type)==\\\"object\\\" and (.items[1].data.wboxScheme|type)==\\\"string\\\" and (.items[1].data.wboxScheme|startswith(\\\"sinaweibo://wbox?\\\")) and (.items[1].data.wboxScheme|test(\\\"(^|[?&])page=pages(?:/|%2[fF])card10(?:/|%2[fF])card10(?:&|$)\\\")) and .items[1].data.wboxParam.cardData.card_type==10 and .items[1].data.wboxParam.cardData.is_ad_card==1 and (.items[1].data.wboxParam.cardData.promotion|type)==\\\"object\\\" and (.items[1].data.wboxParam.cardData.user|type)==\\\"object\\\" and (.items[1].data.wboxParam.cardData.buttons|type)==\\\"array\\\")))|not)) else . end) catch $root\",\"detail_ad\":\". as $root | try (if (.pageHeader.data.items | type) == \\\"array\\\" then .pageHeader.data.items |= map(select((.data.is_ad_card == 1 and .data.is_detail == true and (.data.promotion | type) == \\\"object\\\" and ((.category == \\\"card\\\" and .data.card_type == 222 and (.data.feedback_button | type) == \\\"object\\\") or (.category == \\\"wboxcard\\\" and .data.card_type == 236 and ((.data.wboxParam.cardData.ad_video | type) == \\\"object\\\" or ((.data.wboxParam.cardData | type) == \\\"object\\\" and .data.wboxParam.cardData.card_type == 224 and .data.wboxParam.cardData.is_ad_card == 1 and (.data.wboxParam.cardData.promotion | type) == \\\"object\\\" and (.data.wboxParam.cardData.feedback_button | type) == \\\"object\\\" and (.data.wboxParam.cardData.pic | type) == \\\"string\\\" and (.data.wboxParam.cardData.pic | length) > 0))))) | not)) else . end) catch $root\"},\"candidate.plugin\":{\"weibo_feed_hot_comment\":\"def summary: type==\\\"object\\\" and (.comment_list|type)==\\\"array\\\" and (.comment_list|length)>0 and all(.comment_list[];type==\\\"object\\\" and .item_category==\\\"comment\\\") and has(\\\"comment_info\\\") and has(\\\"comment_like_type\\\") and has(\\\"comment_like_icon\\\") and (.scheme|type)==\\\"string\\\"; . as $root | try (if (.items|type)==\\\"array\\\" then .items|=map(if type==\\\"object\\\" and .category==\\\"feed\\\" and .data.item_category==\\\"status\\\" and (.data.comment_summary|summary) then del(.data.comment_summary) else . end) else . end) catch $root\",\"weibo_detail_related_author\":\". as $root | try (if (.pageHeader.data.items|type)==\\\"array\\\" then .pageHeader.data.items|=map(select(((type==\\\"object\\\" and .category==\\\"group\\\" and .type==\\\"vertical\\\" and (.items|type)==\\\"array\\\" and (.items|length)==3 and .items[0].category==\\\"card\\\" and .items[0].data.card_type==4 and .items[0].data.is_detail==true and .items[0].data.desc==\\\"推荐关注博主\\\" and .items[1].category==\\\"card\\\" and .items[1].data.card_type==143 and .items[1].data.is_detail==true and .items[2].category==\\\"card\\\" and .items[2].data.card_type==30 and .items[2].data.is_detail==true and (.items[2].data.user|type)==\\\"object\\\" and (.items[2].data.buttons|type)==\\\"array\\\") or (type==\\\"object\\\" and .category==\\\"group\\\" and .type==\\\"vertical\\\" and .header.category==\\\"cell\\\" and .header.type==\\\"title\\\" and .header.title.content==\\\"相关推荐\\\" and (.items|type)==\\\"array\\\" and (.items|length)==2 and .items[0].category==\\\"card\\\" and .items[0].data.card_type==143 and ((.items[1].category==\\\"card\\\" and .items[1].data.card_type==10 and (.items[1].data.user|type)==\\\"object\\\" and (.items[1].data.buttons|type)==\\\"array\\\") or (.items[1].category==\\\"wboxcard\\\" and .items[1].data.card_type==236 and .items[1].data.is_ad_card==1 and .items[1].data.is_detail==true and (.items[1].data.promotion|type)==\\\"object\\\" and (.items[1].data.wboxScheme|type)==\\\"string\\\" and (.items[1].data.wboxScheme|startswith(\\\"sinaweibo://wbox?\\\")) and (.items[1].data.wboxScheme|test(\\\"(^|[?&])page=pages(?:/|%2[fF])card10(?:/|%2[fF])card10(?:&|$)\\\")) and .items[1].data.wboxParam.cardData.card_type==10 and .items[1].data.wboxParam.cardData.is_ad_card==1 and (.items[1].data.wboxParam.cardData.promotion|type)==\\\"object\\\" and (.items[1].data.wboxParam.cardData.user|type)==\\\"object\\\" and (.items[1].data.wboxParam.cardData.buttons|type)==\\\"array\\\"))))|not)) else . end) catch $root\",\"detail_ad\":\". as $root | try (if (.pageHeader.data.items | type) == \\\"array\\\" then .pageHeader.data.items |= map(select((.data.is_ad_card == 1 and .data.is_detail == true and (.data.promotion | type) == \\\"object\\\" and ((.category == \\\"card\\\" and .data.card_type == 222 and (.data.feedback_button | type) == \\\"object\\\") or (.category == \\\"wboxcard\\\" and .data.card_type == 236 and ((.data.wboxParam.cardData.ad_video | type) == \\\"object\\\" or ((.data.wboxParam.cardData | type) == \\\"object\\\" and (.data.wboxParam.cardData.card_type == 224 or (.data.wboxParam.cardData.card_type == 222 and .data.wboxParam.cardData.ad_source == \\\"汇川\\\")) and .data.wboxParam.cardData.is_ad_card == 1 and (.data.wboxParam.cardData.promotion | type) == \\\"object\\\" and (.data.wboxParam.cardData.feedback_button | type) == \\\"object\\\" and (.data.wboxParam.cardData.pic | type) == \\\"string\\\" and (.data.wboxParam.cardData.pic | length) > 0))))) | not)) else . end) catch $root\"},\"script\":\"/* Weibo comments: preserve existing cleanup and remove confirmed author purchase promotions only. */\\n(function(){\\n\\\"use strict\\\";\\nconst route=/^https:\\\\/\\\\/api\\\\.weibo\\\\.cn\\\\/2\\\\/statuses\\\\/container_detail_comment(?:\\\\?|$)/;\\nconst replyRoute=/^https:\\\\/\\\\/api\\\\.weibo\\\\.cn\\\\/2\\\\/comments\\\\/build_comments(?:\\\\?|$)/;\\nconst marker=\\\"__loon_exact_decimal_v1__\\\";\\nconst lex=/\\\"(?:\\\\\\\\[\\\\s\\\\S]|[^\\\"\\\\\\\\])*\\\"|-?(?:0|[1-9]\\\\d*)(?:\\\\.\\\\d+)?(?:[Ee][+\\\\-]?\\\\d+)?/g;\\nconst restore=new RegExp('\\\\\\\\{\\\"'+marker+'\\\":\\\"(-?(?:0|[1-9]\\\\\\\\d*)(?:\\\\\\\\.\\\\\\\\d+)?(?:[Ee][+\\\\\\\\-]?\\\\\\\\d+)?)\\\"\\\\\\\\}','g');\\nfunction intEq(v,n){return v===n||v?.[marker]===String(n);}\\nfunction ironTip(x){\\n  const d=x?.data;\\n  return x?.category===\\\"detail\\\" && x.type===\\\"comment_header_tip\\\" &&\\n    intEq(d?.tip_type,3) && intEq(d?.tip_biz_type,0) &&\\n    typeof d.tip_msg===\\\"string\\\" && d.tip_msg.startsWith(\\\"查看我的铁粉关系\\\") &&\\n    typeof d.tip_scheme===\\\"string\\\" && d.tip_scheme.startsWith(\\\"sinaweibo://cardlist?\\\");\\n}\\nfunction blockTip(x){\\n  const d=x?.data;\\n  return x?.category===\\\"detail\\\" && x.type===\\\"comment_header_tip\\\" &&\\n    intEq(d?.tip_type,0) && intEq(d?.tip_biz_type,0) &&\\n    typeof d.tip_msg===\\\"string\\\" &&\\n    d.tip_msg.length<=200 && /30\\\\s*天内[\\\\s\\\\S]*?拉黑[\\\\s\\\\S]*?恶意评论用户[\\\\s\\\\S]*?请谨慎评论/.test(d.tip_msg);\\n}\\nfunction replyAd(x){\\n  const d=x?.data;\\n  return x?.item_category===\\\"trend\\\" && intEq(x.type,1) &&\\n    intEq(x.commentAdType,1) && d?.item_category===\\\"status\\\" &&\\n    intEq(d.is_ad,1) && d.ad_from_comment===true;\\n}\\nfunction robotSummary(x){\\n  const d=x?.data, w=d?.wboxParam;\\n  return x?.category===\\\"card\\\" && intEq(d?.card_type,236) &&\\n    w?.title===\\\"罗伯特总结\\\" &&\\n    typeof d.wboxScheme===\\\"string\\\" && d.wboxScheme.startsWith(\\\"sinaweibo://wbox?\\\") &&\\n    typeof w.scheme===\\\"string\\\" && w.scheme.startsWith(\\\"sinaweibo://mppopupwindow?\\\") &&\\n    Array.isArray(w.opinions) && w.opinions.length>0 &&\\n    w.opinions.every(y=>y && typeof y.opinion===\\\"string\\\" && typeof y.short_opinion===\\\"string\\\" &&\\n      (typeof y.rate===\\\"string\\\" || typeof y.rate===\\\"number\\\" || typeof y.rate?.[marker]===\\\"string\\\"));\\n}\\nfunction adPurchaseLink(u){\\n  return u?.origin_object_type===\\\"adFeedTextLink\\\" && intEq(u.url_type,39) &&\\n    u.result===true && typeof u.long_url===\\\"string\\\" &&\\n    /^https:\\\\/\\\\/shorturl\\\\.biz\\\\.weibo\\\\.cn\\\\//.test(u.long_url) &&\\n    typeof u.ori_url===\\\"string\\\" && u.ori_url.startsWith(\\\"sinaweibo://browser?\\\");\\n}\\nfunction uid(x){\\n  const u=x?.user;\\n  const k=u?.idstr??u?.id?.[marker]??u?.id;\\n  return typeof k===\\\"string\\\" || Number.isSafeInteger(k) ? String(k) : null;\\n}\\nfunction authorPurchasePromotion(x){\\n  const d=x?.data;\\n  if(x?.category!==\\\"detail\\\" || x.type!==\\\"comment\\\" || d?.item_category!==\\\"comment\\\" ||\\n    d.is_mblog_author!==true || !Array.isArray(d.url_struct))return false;\\n  if(intEq(d.commercial_id,1) && d.url_struct.some(u=>adPurchaseLink(u)&&u.url_title===\\\"官方购买链接\\\"))return true;\\n  const link=d.url_struct.length===1?d.url_struct[0]:null;\\n  if(!adPurchaseLink(link) || typeof link.short_url!==\\\"string\\\" || !/^https?:\\\\/\\\\/\\\\S+$/.test(link.short_url) ||\\n    typeof d.text!==\\\"string\\\" || d.text.trim()!==link.short_url ||\\n    !Array.isArray(d.comments))return false;\\n  const owner=uid(d);\\n  return d.comments.some(r=>r && (r.is_mblog_author===true || (owner!==null && uid(r)===owner)) &&\\n    typeof r.text===\\\"string\\\" && /(?:淘宝|天猫|京东)[^。！？\\\\n]{0,16}(?:官旗|旗舰店)|官方旗舰店/.test(r.text));\\n}\\nfunction relatedHeader(x){\\n  const a=x?.items, h=a?.[0], t=a?.[1];\\n  return x?.category===\\\"group\\\"&&x.type===\\\"vertical\\\"&&Array.isArray(a)&&a.length===2&&\\n    h?.category===\\\"card\\\"&&intEq(h.data?.card_type,228)&&typeof h.data.text===\\\"string\\\"&&\\n    h.data.text.startsWith(\\\"相关评论\\\")&&h.data.topic_struct!=null&&\\n    t?.category===\\\"card\\\"&&intEq(t.data?.card_type,143);\\n}\\nfunction relatedComment(x){\\n  const d=x?.data;\\n  return x?.category===\\\"detail\\\"&&x.type===\\\"comment\\\"&&d?.item_category===\\\"comment\\\"&&\\n    (d.is_comment_supp===true||intEq(d.is_comment_supp,1))&&\\n    Object.prototype.hasOwnProperty.call(d,\\\"ad_from_comment\\\");\\n}\\nfunction stripRelatedItems(xs){\\n  const result=[];\\n  for(let i=0;i<xs.length;i++){\\n    if(relatedHeader(xs[i])&&relatedComment(xs[i+1])){\\n      while(i+1<xs.length&&relatedComment(xs[i+1]))i++;\\n      continue;\\n    }\\n    result.push(xs[i]);\\n  }\\n  return result;\\n}\\nfunction transform(url,status,body,iron,block,reply,robot,promo,related=false){\\n  const root=route.test(url), sub=replyRoute.test(url);\\n  if(status!==200||(!root&&!sub)||typeof body!==\\\"string\\\"||body.length>3*1024*1024||!(root?(iron||block||robot||promo||related):reply))return body;\\n  try{\\n    if(body.includes(marker)||body.includes(\\\"\\\\\\\\u\\\")) JSON.parse(body,(k,v)=>{if(k===marker)throw Error(\\\"reserved\\\");return v;});\\n    const data=JSON.parse(body.replace(lex,s=>s[0]==='\\\"'?s:'{\\\"'+marker+'\\\":\\\"'+s+'\\\"}'));\\n    const key=root?\\\"items\\\":\\\"datas\\\";\\n    if(!Array.isArray(data?.[key]))return body;\\n    const source=(root&&related)?stripRelatedItems(data[key]):data[key];\\n    const items=source.filter(x=>{\\n      if(sub)return !replyAd(x);\\n      if(iron&&(x?.type===\\\"trend\\\"||(x?.commentAdType?.[marker]===undefined?x?.commentAdType:Number(x.commentAdType[marker]))||ironTip(x)))return false;\\n      return !(block&&blockTip(x)) && !(robot&&robotSummary(x)) && !(promo&&authorPurchasePromotion(x));\\n    });\\n    if(items.length===data[key].length)return body;\\n    data[key]=items;\\n    return JSON.stringify(data).replace(restore,\\\"$1\\\");\\n  }catch{return body;}\\n}\\nif(typeof module!==\\\"undefined\\\"&&module.exports){module.exports={transform,robotSummary,authorPurchasePromotion};return;}\\nif(typeof $done!==\\\"function\\\")return;\\ntry{\\n  const args=(typeof $argument===\\\"object\\\"&&$argument!==null)?$argument:{};\\n  const enabled=k=>{const v=args[k];return v===undefined||v===true||v===\\\"true\\\"||v===1||v===\\\"1\\\";};\\n  const result=transform($request.url,Number($response.status??$response.statusCode),$response.body,enabled(\\\"weibo_iron_fan\\\"),enabled(\\\"weibo_block_tip\\\"),enabled(\\\"weibo_reply_ad\\\"),enabled(\\\"weibo_robot_summary\\\"),enabled(\\\"weibo_author_purchase_comment\\\"),enabled(\\\"weibo_detail_related_comments\\\"));\\n  $done(result===$response.body?{}:{body:result});\\n}catch{$done({});}\\n})();\\n\",\"base_script\":\"/* Weibo comments: preserve existing cleanup and remove confirmed author purchase promotions only. */\\n(function(){\\n\\\"use strict\\\";\\nconst route=/^https:\\\\/\\\\/api\\\\.weibo\\\\.cn\\\\/2\\\\/statuses\\\\/container_detail_comment(?:\\\\?|$)/;\\nconst replyRoute=/^https:\\\\/\\\\/api\\\\.weibo\\\\.cn\\\\/2\\\\/comments\\\\/build_comments(?:\\\\?|$)/;\\nconst marker=\\\"__loon_exact_decimal_v1__\\\";\\nconst lex=/\\\"(?:\\\\\\\\[\\\\s\\\\S]|[^\\\"\\\\\\\\])*\\\"|-?(?:0|[1-9]\\\\d*)(?:\\\\.\\\\d+)?(?:[Ee][+\\\\-]?\\\\d+)?/g;\\nconst restore=new RegExp('\\\\\\\\{\\\"'+marker+'\\\":\\\"(-?(?:0|[1-9]\\\\\\\\d*)(?:\\\\\\\\.\\\\\\\\d+)?(?:[Ee][+\\\\\\\\-]?\\\\\\\\d+)?)\\\"\\\\\\\\}','g');\\nfunction intEq(v,n){return v===n||v?.[marker]===String(n);}\\nfunction ironTip(x){\\n  const d=x?.data;\\n  return x?.category===\\\"detail\\\" && x.type===\\\"comment_header_tip\\\" &&\\n    intEq(d?.tip_type,3) && intEq(d?.tip_biz_type,0) &&\\n    typeof d.tip_msg===\\\"string\\\" && d.tip_msg.startsWith(\\\"查看我的铁粉关系\\\") &&\\n    typeof d.tip_scheme===\\\"string\\\" && d.tip_scheme.startsWith(\\\"sinaweibo://cardlist?\\\");\\n}\\nfunction blockTip(x){\\n  const d=x?.data;\\n  return x?.category===\\\"detail\\\" && x.type===\\\"comment_header_tip\\\" &&\\n    intEq(d?.tip_type,0) && intEq(d?.tip_biz_type,0) &&\\n    typeof d.tip_msg===\\\"string\\\" &&\\n    d.tip_msg.length<=200 && /30\\\\s*天内[\\\\s\\\\S]*?拉黑[\\\\s\\\\S]*?恶意评论用户[\\\\s\\\\S]*?请谨慎评论/.test(d.tip_msg);\\n}\\nfunction replyAd(x){\\n  const d=x?.data;\\n  return x?.item_category===\\\"trend\\\" && intEq(x.type,1) &&\\n    intEq(x.commentAdType,1) && d?.item_category===\\\"status\\\" &&\\n    intEq(d.is_ad,1) && d.ad_from_comment===true;\\n}\\nfunction robotSummary(x){\\n  const d=x?.data, w=d?.wboxParam;\\n  return x?.category===\\\"card\\\" && intEq(d?.card_type,236) &&\\n    w?.title===\\\"罗伯特总结\\\" &&\\n    typeof d.wboxScheme===\\\"string\\\" && d.wboxScheme.startsWith(\\\"sinaweibo://wbox?\\\") &&\\n    typeof w.scheme===\\\"string\\\" && w.scheme.startsWith(\\\"sinaweibo://mppopupwindow?\\\") &&\\n    Array.isArray(w.opinions) && w.opinions.length>0 &&\\n    w.opinions.every(y=>y && typeof y.opinion===\\\"string\\\" && typeof y.short_opinion===\\\"string\\\" &&\\n      (typeof y.rate===\\\"string\\\" || typeof y.rate===\\\"number\\\" || typeof y.rate?.[marker]===\\\"string\\\"));\\n}\\nfunction adPurchaseLink(u){\\n  return u?.origin_object_type===\\\"adFeedTextLink\\\" && intEq(u.url_type,39) &&\\n    u.result===true && typeof u.long_url===\\\"string\\\" &&\\n    /^https:\\\\/\\\\/shorturl\\\\.biz\\\\.weibo\\\\.cn\\\\//.test(u.long_url) &&\\n    typeof u.ori_url===\\\"string\\\" && u.ori_url.startsWith(\\\"sinaweibo://browser?\\\");\\n}\\nfunction uid(x){\\n  const u=x?.user;\\n  const k=u?.idstr??u?.id?.[marker]??u?.id;\\n  return typeof k===\\\"string\\\" || Number.isSafeInteger(k) ? String(k) : null;\\n}\\nfunction authorPurchasePromotion(x){\\n  const d=x?.data;\\n  if(x?.category!==\\\"detail\\\" || x.type!==\\\"comment\\\" || d?.item_category!==\\\"comment\\\" ||\\n    d.is_mblog_author!==true || !Array.isArray(d.url_struct))return false;\\n  if(intEq(d.commercial_id,1) && d.url_struct.some(u=>adPurchaseLink(u)&&u.url_title===\\\"官方购买链接\\\"))return true;\\n  const link=d.url_struct.length===1?d.url_struct[0]:null;\\n  if(!adPurchaseLink(link) || typeof link.short_url!==\\\"string\\\" || !/^https?:\\\\/\\\\/\\\\S+$/.test(link.short_url) ||\\n    typeof d.text!==\\\"string\\\" || d.text.trim()!==link.short_url ||\\n    !Array.isArray(d.comments))return false;\\n  const owner=uid(d);\\n  return d.comments.some(r=>r && (r.is_mblog_author===true || (owner!==null && uid(r)===owner)) &&\\n    typeof r.text===\\\"string\\\" && /(?:淘宝|天猫|京东)[^。！？\\\\n]{0,16}(?:官旗|旗舰店)|官方旗舰店/.test(r.text));\\n}\\nfunction transform(url,status,body,iron,block,reply,robot,promo){\\n  const root=route.test(url), sub=replyRoute.test(url);\\n  if(status!==200||(!root&&!sub)||typeof body!==\\\"string\\\"||body.length>3*1024*1024||!(root?(iron||block||robot||promo):reply))return body;\\n  try{\\n    if(body.includes(marker)||body.includes(\\\"\\\\\\\\u\\\")) JSON.parse(body,(k,v)=>{if(k===marker)throw Error(\\\"reserved\\\");return v;});\\n    const data=JSON.parse(body.replace(lex,s=>s[0]==='\\\"'?s:'{\\\"'+marker+'\\\":\\\"'+s+'\\\"}'));\\n    const key=root?\\\"items\\\":\\\"datas\\\";\\n    if(!Array.isArray(data?.[key]))return body;\\n    const items=data[key].filter(x=>{\\n      if(sub)return !replyAd(x);\\n      if(iron&&(x?.type===\\\"trend\\\"||(x?.commentAdType?.[marker]===undefined?x?.commentAdType:Number(x.commentAdType[marker]))||ironTip(x)))return false;\\n      return !(block&&blockTip(x)) && !(robot&&robotSummary(x)) && !(promo&&authorPurchasePromotion(x));\\n    });\\n    if(items.length===data[key].length)return body;\\n    data[key]=items;\\n    return JSON.stringify(data).replace(restore,\\\"$1\\\");\\n  }catch{return body;}\\n}\\nif(typeof module!==\\\"undefined\\\"&&module.exports){module.exports={transform,robotSummary,authorPurchasePromotion};return;}\\nif(typeof $done!==\\\"function\\\")return;\\ntry{\\n  const args=(typeof $argument===\\\"object\\\"&&$argument!==null)?$argument:{};\\n  const enabled=k=>{const v=args[k];return v===undefined||v===true||v===\\\"true\\\"||v===1||v===\\\"1\\\";};\\n  const result=transform($request.url,Number($response.status??$response.statusCode),$response.body,enabled(\\\"weibo_iron_fan\\\"),enabled(\\\"weibo_block_tip\\\"),enabled(\\\"weibo_reply_ad\\\"),enabled(\\\"weibo_robot_summary\\\"),enabled(\\\"weibo_author_purchase_comment\\\"));\\n  $done(result===$response.body?{}:{body:result});\\n}catch{$done({});}\\n})();\\n\"}")
def expected_diff(before,after,key,route):
    if key=="weibo_feed_hot_comment":
        a=before.get("items"); b=after.get("items")
        if not isinstance(a,list) or not isinstance(b,list):return 0 if before==after else -1
        if len(a)!=len(b):return -1
        n=0
        for x,y in zip(a,b):
            if x==y:continue
            d=obj(x.get("data"));s=obj(d.get("comment_summary"))
            if x.get("category")!="feed" or d.get("item_category")!="status" or not isinstance(s.get("comment_list"),list):return -1
            del d["comment_summary"];n+=1
        return n if before==after else -1
    if key in ("detail_ad","weibo_detail_related_author"):
        a=obj(obj(before.get("pageHeader")).get("data")).get("items"); b=obj(obj(after.get("pageHeader")).get("data")).get("items")
        if not isinstance(a,list) or not isinstance(b,list):return 0 if before==after else -1
        keep=[];j=0;n=0
        for x in a:
            if j<len(b) and x==b[j]:keep.append(x);j+=1;continue
            if key=="detail_ad":
                d=obj(x.get("data"));c=obj(obj(d.get("wboxParam")).get("cardData"))
                if x.get("category")!="wboxcard" or d.get("is_ad_card")!=1 or c.get("ad_source")!="汇川" or c.get("card_type")!=222:return -1
            else:
                if x.get("category")!="group" or [obj(y.get("data")).get("card_type") for y in x.get("items",[])]!=[4,143,30] or x["items"][0]["data"].get("desc")!="推荐关注博主":return -1
            n+=1
        before["pageHeader"]["data"]["items"]=keep
        return n if before==after and j==len(b) else -1
    a=before.get("items");b=after.get("items")
    if not isinstance(a,list) or not isinstance(b,list):return 0 if before==after else -1
    keep=[];j=0;n=0;started=False
    for x in a:
        if j<len(b) and x==b[j]:
            keep.append(x);j+=1;started=False;continue
        d=obj(x.get("data"))
        if x.get("category")=="group":
            its=x.get("items",[])
            if len(its)!=2 or obj(its[0].get("data")).get("card_type")!=228 or not str(obj(its[0].get("data")).get("text","")).startswith("相关评论"):return -1
            started=True
        elif not (started and x.get("category")=="detail" and x.get("type")=="comment" and d.get("is_comment_supp") in (True,1) and "ad_from_comment" in d):return -1
        n+=1
    before["items"]=keep
    return n if before==after and j==len(b) else -1
def inspect(d,req):
    import copy
    meta=json.loads((d/"asset.json").read_bytes()); path=verified_file(d,req,meta)
    codefile(d,"new.js",RULES["script"]);codefile(d,"old.js",RULES["base_script"])
    cnt=collections.Counter();n=0;oversized=0;target=collections.Counter();flags=collections.Counter();fail=[]
    for i,e in enumerate(read_entries(path)):
        n=i+1
        if e is None:oversized+=1;continue
        try:u=urlsplit(e["request"]["url"]);r=e["response"]
        except (KeyError,TypeError,ValueError):continue
        if u.scheme!="https" or u.hostname!="api.weibo.cn" or r.get("status")!=200 or u.path not in ("/2/statuses/container_detail","/2/statuses/container_detail_comment","/2/statuses/container_timeline_hot"):continue
        for tag,rr in (("current",r),("original",r.get("_loonOriginal"))):
            if type(rr) is not dict:continue
            o=read_body(rr)
            if type(o) is not dict:continue
            body=json.dumps(o,ensure_ascii=False,separators=(",",":")).encode()
            cnt[(u.path,tag)]+=1
            if u.path=="/2/statuses/container_detail":
                for key in ("detail_ad","weibo_detail_related_author"):
                    base=runjq(RULES["rollback.plugin"][key],body);new=runjq(RULES["candidate.plugin"][key],body)
                    delta=expected_diff(copy.deepcopy(base),new,key,u.path)
                    if delta<0:fail.append([i,tag,key,"normal_diff"])
                    if delta>0:target[(key,tag)]+=delta
                    if runjq(RULES["candidate.plugin"][key],json.dumps(new,ensure_ascii=False).encode())!=new:fail.append([i,tag,key,"idempotence"])
            elif u.path=="/2/statuses/container_timeline_hot":
                key="weibo_feed_hot_comment"
                new=runjq(RULES["candidate.plugin"][key],body);delta=expected_diff(copy.deepcopy(o),new,key,u.path)
                if delta<0:fail.append([i,tag,key,"normal_diff"])
                if delta>0:target[(key,tag)]+=delta
                if runjq(RULES["candidate.plugin"][key],json.dumps(new,ensure_ascii=False).encode())!=new:fail.append([i,tag,key,"idempotence"])
            else:
                key="related_comments"
                for x in o.get("items",[]):
                    if type(x)==dict:
                        q=obj(x.get("data"))
                        if "is_comment_supp" in q:flags[(str(q.get("is_comment_supp")) if type(q.get("is_comment_supp")) in (bool,int) else type(q.get("is_comment_supp")).__name__,str(q.get("ad_from_comment")) if type(q.get("ad_from_comment")) in (bool,int) else type(q.get("ad_from_comment")).__name__)]+=1
                for on in (False,True):
                    base=runjs(d,"old.js",u.path,body,False,on);off=runjs(d,"new.js",u.path,body,False,on)
                    if base!=off:fail.append([i,tag,key,"disabled_diff"])
                    new=runjs(d,"new.js",u.path,body,True,on)
                    delta=expected_diff(copy.deepcopy(base),new,key,u.path)
                    if delta<0:fail.append([i,tag,key,"normal_diff"])
                    if delta>0:target[(key,tag,"all_on" if on else "isolated")]+=delta
                    if runjs(d,"new.js",u.path,json.dumps(new,ensure_ascii=False).encode(),True,on)!=new:fail.append([i,tag,key,"idempotence"])
    print("HAR_READ_OK",json.dumps({"asset_id":req["asset_id"],"finished_utc":meta["updated_at"],"exchanges":n,"oversized":oversized}))
    print("REPLAY",json.dumps({"counts":[[*k,c] for k,c in sorted(cnt.items())],"target_removed":[[*k,c] for k,c in sorted(target.items())],"supp_flags":[[*k,c] for k,c in sorted(flags.items())],"fail":fail}))
try:
    directory=Path(sys.argv[2])
    request=read_request(directory/"request.json")
    if sys.argv[1]=="validate":
        print(request["asset_id"],request["sha256"])
    else:
        inspect(directory,request)
except Exception:
    print("HAR_INSPECTION_FAILED: input, schema, or integrity error",file=sys.stderr)
    raise SystemExit(1)
