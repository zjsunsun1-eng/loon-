from pathlib import Path
import json,datetime
s=Path('before-2321.plugin').read_text();date=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime('%Y-%m-%d %H:%M 北京时间')
s=s.replace('#!date=2027-01-01 23:18 北京时间','#!date='+date,1)
s=s.replace('综合搜索智搜回答整条过滤（实验）。','综合搜索智搜回答整条过滤（实验）。 去除相关用户、超话社区及大家都在搜模块。',1)
a='weibo_search_ai_answer = switch,true,tag=隐藏综合搜索微博智搜回答整组（实验）'
assert s.count(a)==1
s=s.replace(a,a+'\nweibo_search_related_sections = switch,true,tag=隐藏综合搜索相关用户及超话社区模块\nweibo_detail_everyone_search = switch,true,tag=隐藏正文下方大家都在搜整栏',1)
def add(s,anchor,switch,jq):
 line=next(l for l in s.splitlines() if l.startswith(anchor))
 prefix=line.split(' then response.json.jq(')[0];prefix='response if ${'+switch+'} == true && ${url}'+prefix.split(' && ${url}',1)[1]
 rule=prefix+' then response.json.jq('+json.dumps(' '.join(Path(jq).read_text().splitlines()),ensure_ascii=False)+')'
 return s.replace(line,rule+'\n'+line,1)
s=add(s,'response if ${weibo_search_ai_answer}','weibo_search_related_sections','search-2321.jq')
s=add(s,'response if ${weibo_detail_related_author}','weibo_detail_everyone_search','detail-2321.jq')
Path('candidate-2321.plugin').write_text(s);print(date,len(s.encode()))
