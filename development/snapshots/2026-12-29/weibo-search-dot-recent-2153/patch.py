from pathlib import Path
import json
p=Path('old.plugin').read_text()
s=Path('old-search.jq').read_text()
new=s.replace('. as $root | try (if comprehensive then (', '''def redtab: obj and .pageDataType=="flow" and .apiPath=="searchall" and .scroll_api=="search/realtime" and (.containerid|type)=="string" and (.containerid|test("^(100103|231522)type(?:=|%3[Dd])61(?:&|%26|$)")) and (.dot|obj) and (.dot.request_mark_interval|type)=="number";
def recent: card(58) and .data.type==0 and (.data.scheme|type)=="string" and (.data.scheme|test("^sinaweibo://cardlist[?]containerid=(100103|231522)type(?:=|%3[Dd])264(?:&|%26|$)"));
def cleardot: if $reddot=="true" and (.pageData.apiPath=="searchall") and (.channelInfo.channelConfig.channelType=="search_result") and (.channelInfo.channels|type)=="array" then .channelInfo.channels |= map(if redtab then del(.dot) else . end) else . end;
. as $root | try (cleardot | if comprehensive then (''',1)
new=new.replace('($float=="true") and (card(291) and (.data|floor))','($float=="true") and (card(291) and (.data|floor))',1)
new=new.replace('($float=="true") and (card(291) and (.data|floor))))|not','($float=="true") and (card(291) and (.data|floor))) or (($recent=="true") and recent))|not',1)
assert '$recent' in new
assert new != s
Path('search.jq').write_text(new)
oldvars={'ai':'weibo_search_top_modules','float':'weibo_search_realtime_floor','rank':'weibo_post_hot_rank'}
newvars={**oldvars,'reddot':'weibo_search_realtime_dot','recent':'weibo_search_recent_view'}
def expr(t,variables):
 for k,v in variables.items():t=t.replace('$'+k,'"'+ '${'+v+'}"')
 return json.dumps(' '.join(t.splitlines()),ensure_ascii=False)
old=expr(s,oldvars); newj=expr(new,newvars)
assert p.count(old)==1
p=p.replace(old,newj,1)
p=p.replace('#!date=2026-12-29 21:45 北京时间','#!date=2026-12-29 21:53 北京时间',1)
p=p.replace('[Argument]\n','[Argument]\nweibo_search_realtime_dot = switch,true,tag=隐藏搜索实时频道红点（保留实时频道）\n\nweibo_search_recent_view = switch,true,tag=隐藏搜索最近看过内容入口\n\n',1)
p=p.replace('|| ${weibo_post_hot_rank} == true) && ${url} ~= /^https:', '|| ${weibo_post_hot_rank} == true || ${weibo_search_realtime_dot} == true || ${weibo_search_recent_view} == true) && ${url} ~= /^https:',1)
assert p.count('weibo_search_realtime_dot')==3
Path('new.plugin').write_text(p)
