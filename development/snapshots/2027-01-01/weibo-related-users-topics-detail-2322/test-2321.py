import json,subprocess,pathlib,base64,copy
s=pathlib.Path('candidate-2321.plugin').read_text();b=pathlib.Path('before-2321.plugin').read_text()
def expr(sw):
 l=next(l for l in s.splitlines() if l.startswith('response if ${'+sw+'}'))
 return json.loads(l.split(' then response.json.jq(')[1][:-1])
de=expr('weibo_detail_everyone_search');se=expr('weibo_search_related_sections')
def run(q,o):return json.loads(subprocess.check_output(['jq','-c',q],input=json.dumps(o,ensure_ascii=False).encode()))
def target(x):return x.get('category')=='card' and str(x.get('data',{}).get('card_type'))=='248' and x.get('data',{}).get('hint')=='大家都在搜'
pos=0;real=0
for p in pathlib.Path('captures').glob('*.har'):
 for e in json.load(open(p))['log']['entries']:
  u=e['request']['url'].split('?')[0]
  if '/statuses/container_detail' not in u:continue
  for v in (e['response'].get('_loonOriginal'),e['response']):
   if not v:continue
   c=v.get('content',{});t=c.get('text','')
   if c.get('encoding')=='base64':t=base64.b64decode(t).decode(errors='replace')
   try:o=json.loads(t)
   except:continue
   expected=copy.deepcopy(o)
   items=expected.get('pageHeader',{}).get('data',{}).get('items')
   if isinstance(items,list):pos+=sum(isinstance(x,dict) and target(x) for x in items);expected['pageHeader']['data']['items']=[x for x in items if not isinstance(x,dict) or not target(x)]
   assert run(de,o)==expected,(p.name,u)
   real+=1
normal={'category':'feed','data':{'item_category':'status','text':'相关用户 超话社区 大家都在搜'}}
user={'category':'card','data':{'card_type':10,'user':{'idstr':'1'},'buttons':[{}]}}
superc={'category':'card','data':{'card_type':25,'page_id':'100808123'}}
ru={'category':'group','header':{'category':'cell','type':'title','title':{'content':'相关用户'}},'items':[user]}
st={'category':'group','header':{'category':'cell','type':'title','title':{'content':'超话社区'}},'items':[superc]}
title={'category':'card','data':{'card_type':42,'desc':'相关用户'}}
title2={'category':'cell','type':'title','title':{'content':'超话社区'}}
o={'items':[ru,st,normal,title,user,title2,superc,normal],'pageData':{'containerid':'100103type=1&q=test'},'channelInfo':{'channels':[1]}}
expected=dict(o,items=[normal,normal]);assert run(se,o)==expected
assert run(se,expected)==expected
o2=dict(o,pageData={'containerid':'100103type=3'});assert run(se,o2)==o2
mixed={'category':'group','header':ru['header'],'items':[user,normal]};assert run(se,{'items':[mixed]})=={'items':[{'category':'group','items':[normal]}]}
for n in (normal,user,superc,{'category':'card','data':{'desc':'普通推荐'}},None):assert run(se,{'items':[n]})=={'items':[n]}
assert run(de,{'pageHeader':{'data':{'items':[normal]}}})=={'pageHeader':{'data':{'items':[normal]}}}
assert [x for x in b.splitlines() if x.startswith(('response ','request '))]==[x for x in s.splitlines() if x.startswith(('response ','request ')) and not x.startswith(('response if ${weibo_search_related_sections}','response if ${weibo_detail_everyone_search}'))]
print('actual detail responses',real,'positive cards removed',pos,'search projected groups and standalone labels, mixed/negative/non-comprehensive preserved; baseline all existing rules identical')
