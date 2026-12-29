from pathlib import Path
import json,re
root=Path('.');s=(root/'old.plugin').read_text();old=(root/'old-comment.js').read_text()
s=s.replace('#!date=2026-12-29 12:43 北京时间','#!date=2026-12-29 21:45 北京时间',1)
newargs='''weibo_comment_ai_account = switch,true,tag=隐藏评论区官方智搜账号整条评论

weibo_detail_related_video = switch,true,tag=隐藏详情页相关视频横栏

weibo_detail_super_topic_card = switch,true,tag=隐藏正文下方超话推荐卡

weibo_detail_remark = switch,true,tag=隐藏详情页附注信息卡（可独立关闭）

'''
s=s.replace('[Argument]\n','[Argument]\n'+newargs,1)
s=s.replace('|| ${weibo_detail_related_comments} == true) && ${url}', '|| ${weibo_detail_related_comments} == true || ${weibo_comment_ai_account} == true) && ${url}',1).replace('weibo-comments-purchase-followup-v202612271135.js?v=202612271135','weibo-comments-purchase-followup-v202612292145.js?v=202612292145',1).replace('${weibo_detail_related_comments}, ${test_weibo_wbox_combined}', '${weibo_detail_related_comments}, ${test_weibo_wbox_combined}, ${weibo_comment_ai_account}',1)
def rule(jqpath,variables,switches,endpoint,tag):
 q=(root/jqpath).read_text()
 for var,key in variables.items():q=q.replace('$'+var,'"'+ '${'+key+'}"')
 q=' '.join(q.splitlines())
 expr=' || '.join('${'+a+'} == true' for a in switches)
 return 'response if ('+expr+') && ${url} ~= /^https:\\/\\/api\\.weibo\\.cn\\/2\\/'+endpoint+'(?:\\?|$)/ && ${response.status} == 200 then response.json.jq('+json.dumps(q,ensure_ascii=False)+')\n'
d={'video':'weibo_detail_related_video','note':'weibo_detail_remark','super':'weibo_detail_super_topic_card'}
e={'ai':'weibo_search_top_modules','float':'weibo_search_realtime_floor','rank':'weibo_post_hot_rank'}
s=s.replace('[Rewrite]\n','[Rewrite]\n'+rule('detail.jq',d,list(d.values()),'statuses\\/container_detail','detail')+rule('search.jq',e,list(e.values()),'searchall','search'),1)
# Keep legacy rules untouched except the already identified heat-index signature: immutable field type, not text.
s=s.replace(' and (.tag_name|type)==\\"string\\" and (.tag_name|test(\\"^热文指数[[:space:]]*[0-9]\\"))','')
# Extend existing JS without creating a second matching script.
new=old.replace('function authorPurchasePromotion(x){','''function aiAccountComment(x){
  const d=x?.data;
  if(x?.category!=="detail" || x.type!=="comment" || d?.item_category!=="comment")return false;
  const u=d.user, n=uid(d);
  if(n!=="7892270010")return false;
  const real=u?.id?.[marker]??u?.id;
  return real===undefined || String(real)==="7892270010";
}
function authorPurchasePromotion(x){''',1).replace('promo,related=false){','promo,related=false,ai=false){',1).replace('iron||block||robot||promo||related):reply','iron||block||robot||promo||related||ai):reply',1).replace('return !(block&&blockTip(x))','return !(ai&&aiAccountComment(x)) && !(block&&blockTip(x))',1).replace('authorPurchasePromotion,wb4Filter','authorPurchasePromotion,aiAccountComment,wb4Filter',1).replace('enabled("weibo_detail_related_comments"));','enabled("weibo_detail_related_comments"),enabled("weibo_comment_ai_account"));',1)
assert new!=old and 'aiAccountComment' in new
(root/'new.plugin').write_text(s)
(root/'new-comment.js').write_text(new)
