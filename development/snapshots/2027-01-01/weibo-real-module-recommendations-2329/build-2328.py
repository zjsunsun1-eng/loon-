from pathlib import Path
import json,datetime
p=Path('before-2328.plugin');s=p.read_text()
date=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime('%Y-%m-%d %H:%M 北京时间')
s=s.replace('#!date=2027-01-01 23:22 北京时间','#!date='+date,1)
s=s.replace('首页热点、兴趣、搜索推荐、AI生成及综合搜索智搜回答整条过滤（实验）。','首页热点、兴趣、搜索推荐、AI生成及综合搜索智搜回答按真实模块过滤。',1)
s=s.replace('weibo_feed_interest_labels = switch,true,tag=隐藏首页热点、兴趣、搜索推荐及AI生成整条（实验）','weibo_feed_interest_labels = switch,true,tag=隐藏热点、兴趣、搜索推荐及AI生成整条（实包模块）',1)
s=s.replace('weibo_search_ai_answer = switch,true,tag=隐藏综合搜索微博智搜回答整组（实验）','weibo_search_ai_answer = switch,true,tag=隐藏综合搜索微博智搜回答整组',1)
def expression(p):return json.dumps(' '.join(Path(p).read_text().splitlines()),ensure_ascii=False)
def replace(s,switch,p):
 old=next(x for x in s.splitlines() if x.startswith('response if ${'+switch+'}'))
 return s.replace(old,old.split(' then response.json.jq(')[0]+' then response.json.jq('+expression(p)+')',1)
s=replace(s,'weibo_feed_interest_labels','home-2328.jq')
s=replace(s,'weibo_search_ai_answer','ai-2328.jq')
s=replace(s,'weibo_search_related_sections','sections-2328.jq')
anchor=next(x for x in s.splitlines() if x.startswith('response if ${weibo_feed_interest_labels}'))
rules=[]
for path,jq in [('statuses/container_positive','positive-2328.jq'),('statuses/container_timeline_topicpage','topic-2328.jq'),('container/asyn','asyn-2328.jq')]:
 url=r'/^https:\/\/api\.weibo\.cn\/2\/'+path.replace('/','\\/')+r'(?:\?|$)/'
 rules.append('response if ${weibo_feed_interest_labels} == true && ${url} ~= '+url+' && ${response.status} == 200 then response.json.jq('+expression(jq)+')')
s=s.replace(anchor,anchor+'\n'+'\n'.join(rules),1)
Path('candidate-2328.plugin').write_text(s)
print(date,len(s.encode()))
