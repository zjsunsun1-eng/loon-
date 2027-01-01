from pathlib import Path
import json,datetime
s=Path('before-2318.plugin').read_text()
date=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime('%Y-%m-%d %H:%M 北京时间')
s=s.replace('#!date=2027-01-01 23:15 北京时间','#!date='+date,1)
s=s.replace('首页热点及你感兴趣推荐整条过滤（实验）。','首页热点、兴趣、搜索推荐、AI生成及综合搜索智搜回答整条过滤（实验）。',1)
anchor='weibo_feed_interest_labels = switch,true,tag=隐藏首页热点及你感兴趣推荐整条（实验）'
assert s.count(anchor)==1
s=s.replace(anchor,'weibo_feed_interest_labels = switch,true,tag=隐藏首页热点、兴趣、搜索推荐及AI生成整条（实验）\nweibo_search_ai_answer = switch,true,tag=隐藏综合搜索微博智搜回答整组（实验）',1)
line=next(x for x in s.splitlines() if x.startswith('response if ${weibo_feed_interest_labels}'))
prefix=line.split(' then response.json.jq(')[0]
def expr(p):return json.dumps(' '.join(Path(p).read_text().splitlines()),ensure_ascii=False)
s=s.replace(line,prefix+' then response.json.jq('+expr('filter-2318.jq')+')',1)
# apply to search results before preexisting strict search rules; normal cards unchanged
line=next(x for x in s.splitlines() if x.startswith('response if (') and '2\\/searchall' in x)
urlpart=line.split(' && ${url}')[1].split(' then response.json.jq(')[0]
new='response if ${weibo_search_ai_answer} == true && ${url}'+urlpart+' then response.json.jq('+expr('search-ai-2318.jq')+')'
s=s.replace(line,new+'\n'+line,1)
Path('candidate-2318.plugin').write_text(s);print(date,len(s.encode()))
