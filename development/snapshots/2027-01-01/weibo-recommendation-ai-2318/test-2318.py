import json,subprocess,pathlib,base64
s=pathlib.Path('candidate-2318.plugin').read_text();old=pathlib.Path('before-2318.plugin').read_text()
def expression(switch):
 line=next(l for l in s.splitlines() if l.startswith('response if ${'+switch+'}'))
 return json.loads(line.split(' then response.json.jq(')[1][:-1])
home=expression('weibo_feed_interest_labels');search=expression('weibo_search_ai_answer')
def run(e,o):return json.loads(subprocess.check_output(['jq','-c',e],input=json.dumps(o,ensure_ascii=False).encode()))
def card(k,v):return {'category':'feed','data':{'item_category':'status','text':'普通内容','idstr':'9007199254740999',k:v}}
p=[
 card('content_auth_info',{'content_auth_title':'热点'}),card('content_auth_info_dark',{'content_auth_title':'AI生成'}),
 card('recommend_reason','根据你的搜索推荐'),card('source','<a>根据你的搜索推荐</a> 已编辑'),card('title_source',{'name':'你可能感兴趣'}),
 card('title',{'text':'你感兴趣的'}),card('content_auth_info',{'content_auth_title':'AI 生成'}),
 {'category':'group','header':{'category':'cell','type':'arrayText','arrayText':{'contents':[{'content':'你可能感兴趣'}]}},'items':[card('source','微博网页版')]},
 {'category':'feed','header':{'title':'你可能感兴趣'},'data':{'item_category':'status','text':'正常正文'}},
 {'category':'card','data':{'title':{'name':'你感兴趣的'}}},
 ]
normal=[card('text','热点 AI生成 你可能感兴趣'),card('source','微博网页版'),card('source','热点新闻'),card('user',{'screen_name':'热点'}),card('retweeted_status',{'content_auth_info':{'content_auth_title':'AI生成'}}),card('title_source',{'name':'NBA超话'}),{'category':'feed','data':{'item_category':'comment','text':'AI生成'}},None,{'category':'card','data':'malformed'}]
for x in p:assert run(home,{'items':[x]})=={'items':[]},x
for x in normal:assert run(home,{'items':[x]})=={'items':[x]},x
native={'category':'feed','data':{'item_category':'status','user':{'idstr':'7892270010','screen_name':'微博智搜'},'content_auth_info':{'content_auth_title':'回答'},'source':'AI参考81篇微博生成'}}
byname={'category':'feed','data':{'item_category':'status','user':{'screen_name':'微博智搜'}}}
known={'category':'card','data':{'card_type':236,'wboxScheme':'sinaweibo://wbox?id=c3enfrfqc3&page=pages/globalCardV1/index'}}
footer={'category':'card','data':{'card_type':6,'desc':'查看更多'}}
spacer={'category':'card','data':{'card_type':197}}
searchp=[native,byname,known,{'category':'group','items':[native,footer,spacer]},{'category':'group','items':[known,spacer]}]
for x in searchp:assert run(search,{'items':[x]})=={'items':[]},x
mixed={'category':'group','items':[native,card('text','正常用户')]}
assert run(search,{'items':[mixed]})=={'items':[{'category':'group','items':[card('text','正常用户')]}]}
for x in normal+[card('content_auth_info',{'content_auth_title':'回答'}),card('text','微博智搜 AI参考81篇微博生成')]:assert run(search,{'items':[x]})=={'items':[x]},x
q={'items':p+normal,'next_cursor':'23','loadedInfo':{'headers':[1]}}
assert run(home,q)=={'items':normal,'next_cursor':'23','loadedInfo':{'headers':[1]}}
assert run(home,run(home,q))==run(home,q)
assert run(home,{'items':'oops'})=={'items':'oops'}
real=0
for f in pathlib.Path('captures').glob('*.har'):
 for e in json.load(open(f))['log']['entries']:
  url=e['request']['url'].split('?')[0]
  if not any(k in url for k in ('/statuses/container_timeline','/2/searchall')):continue
  for v in (e['response'].get('_loonOriginal'),e['response']):
   if not v:continue
   c=v.get('content',{});t=c.get('text','')
   if not t:continue
   if c.get('encoding')=='base64':t=base64.b64decode(t).decode(errors='replace')
   try:o=json.loads(t)
   except:continue
   out=run(search if '/searchall' in url else home,o)
   if out!=o:print('real actual match',f.name,url,'before',len(o.get('items',[])),'after',len(out.get('items',[])))
   else:real+=1
assert [x for x in old.splitlines() if x.startswith(('response ','request ')) and not x.startswith('response if ${weibo_feed_interest_labels}')]==[x for x in s.splitlines() if x.startswith(('response ','request ')) and not x.startswith(('response if ${weibo_feed_interest_labels}','response if ${weibo_search_ai_answer}'))]
print('home positives',len(p),'home negatives',len(normal),'search positives',len(searchp),'search negatives',len(normal)+2,'real preserved',real,'mixed group and baseline rules preserved')
