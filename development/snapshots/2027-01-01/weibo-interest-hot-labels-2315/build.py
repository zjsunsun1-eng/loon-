import pathlib,json,datetime
p=pathlib.Path('before.plugin');s=p.read_text()
date=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime('%Y-%m-%d %H:%M 北京时间')
assert s.count('#!date=2027-01-01 10:13 北京时间')==1
s=s.replace('#!date=2027-01-01 10:13 北京时间','#!date='+date,1)
s=s.replace('隐藏消息全部未读角标（含会话数字，保留消息内容及服务端未读状态）。','隐藏消息全部未读角标（含会话数字，保留消息内容及服务端未读状态）。 首页热点及你感兴趣推荐整条过滤（实验）。',1)
anchor='weibo_feed_brand_ad = switch,true,tag=隐藏首页推荐及最新微博带广告标记的整条微博'
assert s.count(anchor)==1
s=s.replace(anchor,anchor+'\nweibo_feed_interest_labels = switch,true,tag=隐藏首页热点及你感兴趣推荐整条（实验）',1)
# before any timeline rewrite can strip tag metadata
anchor='response if ${weibo_feed_hide_sina_news} == true'
assert s.count(anchor)==1
line=next(x for x in s.splitlines() if x.startswith(anchor))
expr=' '.join(pathlib.Path('filter.jq').read_text().splitlines())
prefix=line.split(' then response.json.jq(')[0].replace('weibo_feed_hide_sina_news','weibo_feed_interest_labels')
rule=prefix+' then response.json.jq('+json.dumps(expr,ensure_ascii=False)+')'
s=s.replace(line,rule+'\n'+line,1)
pathlib.Path('candidate.plugin').write_text(s)
print(date,len(s.encode()))
