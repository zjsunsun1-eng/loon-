from pathlib import Path
import json
old=Path('old-search.jq').read_text()
new=old.replace('def cleardot:', '''def cardnum($n): obj and .category=="card" and (.data|obj) and ((.data.card_type|tostring)==($n|tostring));
def feed: obj and .category=="feed" and (.data|obj) and .data.item_category=="status";
def adid($s): if ($s|type)=="string" and ($s|test("[|]res_from:ads[|]")) and ($s|test("(^|&)cate=353&")) then ([$s|match("(&|^)adid=([^&|]+)")|.captures[1].string][0] // "") else "" end;
def nativead: feed and ((.data.ad_state|tostring)=="1") and ((.data.content_auth|tostring)=="5") and (adid(.data.analysis_extra)!="");
def adbanner: cardnum(22) and (.data.pic_items|type)=="array" and (adid(.data.anchorId)!="");
def adgroup: obj and .category=="group" and .type=="vertical" and (.items|type)=="array" and (.items|length)==2 and (.items[0]|adbanner) and (.items[1]|nativead) and adid(.items[0].data.anchorId)==adid(.items[1].data.analysis_extra);
def legacyad: feed and .data.is_ad==1 and (.data.promotion|obj) and (.data.ad_object|obj) and ((.data.ad_state==1 and .data.mblogtype==1) or (.data.content_auth_info.content_auth_title=="广告" and .data.content_auth_info_dark.content_auth_title=="广告"));
def hotmore: cardnum(6) and ((.data.cate_id|tostring)=="26") and (.data.scheme|type)=="string" and (.data.scheme|test("^sinaweibo://cardlist[?]containerid=(100103|231522)type(?:=|%3[Dd])60(?:&|%26|$)"));
def supercard: cardnum(25) and ((.data.cate_id|tostring)=="575") and (.data.scheme|type)=="string" and (.data.scheme|test("^sinaweibo://pageinfo[?]containerid=100808")) and (.data.analysis_extra|type)=="string" and (.data.analysis_extra|test("(&|[|])data_type=litigant_topic(&|[|]|$)"));
def superfeed: feed and (.data.topic_id|type)=="string" and (.data.topic_id|startswith("1022:100808")) and (.data.scheme|type)=="string" and (.data.scheme|test("([?&])next_fid=232530_supergroup(&|$)")) and (.data.analysis_extra|type)=="string" and (.data.analysis_extra|test("(&|[|])cate=31(&|[|]|$)")) and (.data.common_struct|type)=="array" and any(.data.common_struct[];obj and .origin_object_type=="topic");
def supersingle: obj and .category=="group" and .type=="vertical" and (.items|type)=="array" and (.items|length)==1 and (.items[0]|(supercard or superfeed));
def removemod: (($ads=="true") and (nativead or adgroup or legacyad)) or (($super=="true") and (supersingle or supercard or superfeed)) or (($hotmore=="true") and hotmore);
def clearmod: if obj and .category=="group" and (.items|type)=="array" then .items |= map(select(((($hotmore=="true") and hotmore) or (($super=="true") and supercard))|not)) else . end;
def cleardot:''')
new=new.replace('(($recent=="true") and (recent or recentmore or recentgroup)))|not','(($recent=="true") and (recent or recentmore or recentgroup)) or removemod)|not')
new=new.replace(' | (if $float=="true" and (.footer|footer)',' | (if ($ads=="true" or $super=="true" or $hotmore=="true") and (.items|type)=="array" then .items |= map(clearmod) else . end)\n | (if $float=="true" and (.footer|footer)',1)
# Mixed groups: never detach a banner with unknown partner; target exact ad and matching banner only as complete group.
assert 'or removemod)|not' in new
Path('search.jq').write_text(new)
oldvars={'ai':'weibo_search_top_modules','float':'weibo_search_realtime_floor','rank':'weibo_post_hot_rank','reddot':'weibo_search_realtime_dot','recent':'weibo_search_recent_view'}
newvars={**oldvars,'ads':'weibo_search_ads','super':'weibo_search_super_recommend','hotmore':'weibo_search_hot_more'}
def expr(s,vs):
 # longest first: avoid replacing $hotmore with $hot if future rules use both
 for k,v in sorted(vs.items(),key=lambda kv:-len(kv[0])):s=s.replace('$'+k,'"'+ '${'+v+'}"')
 return json.dumps(' '.join(s.splitlines()),ensure_ascii=False)
p=Path('old.plugin').read_text();assert p.count(expr(old,oldvars))==1
p=p.replace(expr(old,oldvars),expr(new,newvars),1)
p=p.replace('#!date=2026-12-29 22:03 北京时间','#!date=2026-12-29 22:16 北京时间',1).replace('[Argument]\n','[Argument]\nweibo_search_super_recommend = switch,true,tag=隐藏综合搜索超话推荐组（保留普通搜索微博）\n\nweibo_search_hot_more = switch,true,tag=隐藏综合搜索更多热门微博入口\n\n',1)
p=p.replace('|| ${weibo_search_recent_view} == true) &&','|| ${weibo_search_recent_view} == true || ${weibo_search_ads} == true || ${weibo_search_super_recommend} == true || ${weibo_search_hot_more} == true) &&',1)
assert p.count('weibo_search_super_recommend')==5
Path('new.plugin').write_text(p)
