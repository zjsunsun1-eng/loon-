from pathlib import Path
import json
old=Path('old-search.jq').read_text()
new=old.replace('def cleardot:', '''def recentmore: obj and .category=="card" and (.data|obj) and ((.data.card_type|tostring)=="6") and ((.data.cate_id|tostring)=="26") and (.data.scheme|type)=="string" and (.data.scheme|test("^sinaweibo://cardlist[?]containerid=(100103|231522)type(?:=|%3[Dd])246(?:&|%26|$)"));
def readfeed: obj and .category=="feed" and (.data|obj) and .data.item_category=="status" and (.data.analysis_extra|type)=="string" and (.data.analysis_extra|test("([&|])cate=26(&|[|]|$)"));
def recentgroup: obj and .category=="group" and .type=="vertical" and (.items|type)=="array" and (.items|length)==2 and (.items[-1]|recentmore) and all(.items[0:-1][];readfeed);
def cleardot:''').replace('(($recent=="true") and recent)','(($recent=="true") and (recent or recentmore or recentgroup))')
assert new!=old and 'recentgroup' in new
Path('search.jq').write_text(new)
poll='''def target: type=="object" and .type=="red_dot" and .source=="red_dot" and (.containerid|type)=="string" and (.containerid|test("^(100103|231522)type(?:=|%3[Dd])61(?:&|%26|$)"));
if type=="object" and (.tab_mark_list|type)=="array" then .tab_mark_list |= map(select(target|not)) else . end'''
Path('poll.jq').write_text(poll+'\n')
vars={'ai':'weibo_search_top_modules','float':'weibo_search_realtime_floor','rank':'weibo_post_hot_rank','reddot':'weibo_search_realtime_dot','recent':'weibo_search_recent_view'}
def expr(t):
 for k,v in vars.items():t=t.replace('$'+k,'"'+ '${'+v+'}"')
 return json.dumps(' '.join(t.splitlines()),ensure_ascii=False)
p=Path('old.plugin').read_text()
assert p.count(expr(old))==1
p=p.replace(expr(old),expr(new),1)
p=p.replace('#!date=2026-12-29 21:53 北京时间','#!date=2026-12-29 22:03 北京时间',1)
line='response if ${weibo_search_realtime_dot} == true && ${url} ~= /^https:\\/\\/api\\.weibo\\.cn\\/2\\/realtime\\/channel_poll(?:\\?|$)/ && ${response.status} == 200 then response.json.jq('+json.dumps(' '.join(poll.splitlines()),ensure_ascii=False)+')\n'
assert 'realtime\\/channel_poll' not in p
p=p.replace('[Rewrite]\n','[Rewrite]\n'+line,1)
Path('new.plugin').write_text(p)
