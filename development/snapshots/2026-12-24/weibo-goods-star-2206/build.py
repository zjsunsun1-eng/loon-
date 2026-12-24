import json,re,pathlib
p=pathlib.Path
src=p('formal-before.plugin').read_text()
js=p('profile-before.js').read_text()
def once(s,a,b):
 assert s.count(a)==1,a
 return s.replace(a,b,1)
src=once(src,'#!date=2026-12-24 20:12','#!date=2026-12-24 22:06')
src=once(src,'weibo_profile_ai_companion = switch,true,tag=隐藏「我」页AI角色伴聊推广卡','weibo_profile_ai_companion = switch,true,tag=隐藏「我」页AI角色伴聊推广卡\n\nweibo_profile_star_baby = switch,true,tag=隐藏「我」页微博星宝整卡')
src=once(src,'weibo_post_store = switch,true,tag=隐藏帖子下方作者橱窗（实验）','weibo_post_store = switch,true,tag=隐藏帖子下方作者橱窗（实验）\n\nweibo_detail_goods_ad = switch,true,tag=隐藏正文下方橱窗热卖商品推荐整卡')
src=once(src,'(${weibo_profile_promo} == true || ${weibo_profile_ai_companion} == true)','(${weibo_profile_promo} == true || ${weibo_profile_ai_companion} == true || ${weibo_profile_star_baby} == true)')
src=once(src,'weibo-profile-compat.js?v=202612221810','weibo-profile-compat-v202612242206.js')
src=once(src,'${weibo_profile_more}, ${weibo_profile_ai_companion}}','${weibo_profile_more}, ${weibo_profile_ai_companion}, ${weibo_profile_star_baby}}')
jq='''def goods: type=="object" and .category=="card" and (.data|type)=="object" and .data.card_type==3 and (.data.scheme|type)=="string" and (.data.scheme|startswith("sinaweibo://wbox?")) and (.data.scheme|test("(^|[?&])extparam=from%3[Aa]feed_ad(&|$)")) and (.data.scheme|test("(^|[?&])oricardid=wbg_goodsadvise(_more)?(&|$)")) and (.data.pics|type)=="array" and (.data.pics|length)>0; def target: type=="object" and .category=="group" and .type=="vertical" and (.header.title.content|type)=="string" and (.header.title.content|endswith("的橱窗热卖")) and (.items|type)=="array" and (.items|length)>0 and all(.items[];goods); . as $root | try (if (.pageHeader.data.items|type)=="array" then .pageHeader.data.items |= map(select(target|not)) else . end) catch $root'''
rule='response if ${weibo_detail_goods_ad} == true && ${url} ~= /^https:\\/\\/api\\.weibo\\.cn\\/2\\/statuses\\/container_detail(?:\\?|$)/ && ${response.status} == 200 then response.json.jq('+json.dumps(jq,ensure_ascii=False)+')\n'
anchor='response if ${detail_ad} == true'
assert src.count(anchor)==1
src=src.replace(anchor,rule+anchor)
js=once(js,'function moreTarget(card) {','''function starBabyTarget(card) {
  return card?.itemId==="100505_-_xb" && card.category==="mine" && card.type==="card5" &&
    card.header?.title?.content==="微博星宝" &&
    Array.isArray(card.body?.click?.modules) &&
    card.body.click.modules.some(x=>x?.type==="scheme" && typeof x.scheme==="string" &&
      /^sinaweibo:\\/\\/wbox\\?/.test(x.scheme) && /(?:[?&])id=ztd1dy84vc(?:&|$)/.test(x.scheme));
}
function moreTarget(card) {''')
js=once(js,'hideMore=false,hideAI=false)','hideMore=false,hideAI=false,hideStar=false)')
js=once(js,'if(!enabled && !hideAI)return body;','if(!enabled && !hideAI && !hideStar)return body;')
js=once(js,'''    if(hideAI) {
      const kept=data.items.filter(x=>!aiCompanionTarget(x));
      if(!enabled && kept.length===data.items.length)return body;
      data.items=kept;
    }''','''    if(hideAI || hideStar) {
      const kept=data.items.filter(x=>!(hideAI&&aiCompanionTarget(x))&&!(hideStar&&starBabyTarget(x)));
      if(!enabled && kept.length===data.items.length)return body;
      data.items=kept;
    }''')
js=once(js,'  const response=$response;','  const star=opts.weibo_profile_star_baby;\n  const hideStar=star===true||star==="true"||star==="1"||star===1;\n  const response=$response;')
js=once(js,'enabled,hideCircled,hideMore,hideAI);','enabled,hideCircled,hideMore,hideAI,hideStar);')
p('formal.plugin').write_text(src)
p('weibo-profile-compat-v202612242206.js').write_text(js)
p('goods.jq').write_text(jq+'\n')
