import json,subprocess,pathlib,copy,base64
s=pathlib.Path('candidate.plugin').read_text()
line=next(l for l in s.splitlines() if l.startswith('response if ${weibo_feed_interest_labels}'))
expr=json.loads(line.split(' then response.json.jq(')[1][:-1])
def run(o):return json.loads(subprocess.check_output(['jq','-c',expr],input=json.dumps(o,ensure_ascii=False).encode()))
def card(k,v):return {'category':'feed','data':{'item_category':'status','text':'普通内容','idstr':'9007199254740999',k:v}}
cases=[
 card('content_auth_info',{'content_auth_title':'热点'}),
 card('content_auth_info_dark',{'content_auth_title':'热点'}),
 card('content_auth_info',{'content_auth_title':'你感兴趣的'}),
 card('title_source',{'name':'你感兴趣的'}),
 card('recommend_reason','你可能感兴趣的'),
 card('recommend_info',{'reason':'热点：新闻'}),
 card('source','<a href="sinaweibo://searchall">热点</a> 2027'),
 card('title',{'text':'你感兴趣的'}),
 card('tag_struct',[{'tag_name':'热点'}]),
 {'category':'group','header':{'title':'你感兴趣的'},'data':{'items':[1,2]}},
 {'category':'card','data':{'title':{'name':'你感兴趣的'}}},
]
normal=[card('text','热点 你感兴趣的'),card('source','微博网页版'),card('content_auth_info',{'content_auth_title':'广告'}),card('title_source',{'name':'NBA超话'}),card('source','热点新闻'),card('user',{'screen_name':'热点'}),card('retweeted_status',{'content_auth_info':{'content_auth_title':'热点'}}),{'category':'feed','data':{'item_category':'comment','title':'热点'}},None,{'category':'card','data':'malformed'}]
for x in cases:assert run({'items':[x]})=={'items':[]}
for x in normal:assert run({'items':[x]})=={'items':[x]}
mix={'items':cases+normal,'loadedInfo':{'headers':[1]},'next_cursor':'23'}
expected={'items':normal,'loadedInfo':mix['loadedInfo'],'next_cursor':'23'}
assert run(mix)==expected
assert run(expected)==expected
assert run({'items':'oops'})=={'items':'oops'}
a=json.load(open('captures/1555_1798720946037.har'))
real=0
for e in a['log']['entries']:
 if '/statuses/container_timeline' not in e['request']['url']:continue
 for typ,v in (('original',e['response'].get('_loonOriginal')),('rewritten',e['response'])):
  if not v:continue
  c=v['content'];t=c['text'];t=base64.b64decode(t).decode() if c['encoding']=='base64' else t;o=json.loads(t);assert run(o)==o;real+=1
before=pathlib.Path('before.plugin').read_text().splitlines();after=s.splitlines()
assert len(after)==len(before)+2
oldrules=[x for x in before if x.startswith(('response ','request '))]
newrules=[x for x in after if x.startswith(('response ','request ')) and not x.startswith('response if ${weibo_feed_interest_labels}')]
assert oldrules==newrules
print(f'{len(cases)} projected positive, {len(normal)} negative, 3 mixed/idempotence/malformed, {real} real no-regression, existing rules identical. Positive actual target HAR absent.')
