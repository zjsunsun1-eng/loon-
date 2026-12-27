from pathlib import Path
import json,base64,re,subprocess,collections
p=Path('/tmp/wbmerge')
native=json.loads((p/'native.json').read_text()); defs=json.loads((p/'defs.json').read_text())
def jq(j,code):return json.loads(subprocess.check_output(['jq','-c',code],input=json.dumps(j,ensure_ascii=False).encode()))
def b(c):return base64.b64decode(c['text']).decode() if c.get('encoding')=='base64' else c['text']
def codefor(new,flag):return new.replace('${test_weibo_wbox_combined}',str(flag).lower())
matches=collections.Counter(); scripts=[]
for n in range(1480,1485):
 es=json.load(open(p/f'{n}.har'))['log']['entries']
 for i,e in enumerate(es):
  if e['response']['status']!=200:continue
  u=e['request']['url']
  for c in [e['response']['content'],e['response'].get('_loonOriginal',{}).get('content',{})]:
   try:s=b(c);j=json.loads(s)
   except:continue
   for pref,old,new in native:
    patt=pref.split(' ~= /')[1].split('/ &&')[0]
    patt=patt.replace('\\/','/')
    if re.search(patt,u):
     want=jq(j,old)
     assert jq(j,codefor(new,False))==want,(n,i,'off')
     assert jq(j,codefor(new,True))==want,(n,i,'on')
     matches[patt]+=1
   if re.match(r'^https://api\.weibo\.cn/2/(profile/me|statuses/container_detail_comment)(?:\?|$)',u):
    scripts.append(dict(url=u,body=s,n=n,i=i))
(p/'script-fixtures.json').write_text(json.dumps(scripts,ensure_ascii=False))
print('native real response copies',sum(matches.values()),'per route',dict(matches),'script copies',len(scripts))
base=(p/'merged.jq').read_text()
normal={'category':'feed','data':{'item_category':'status','id':9007199254740993,'text':'normal'}}
def card(d,page=None):return {'category':'wboxcard','data':{'card_type':236,'wboxScheme':'sinaweibo://wbox?id='+d['id']+'&page='+(page or d['pages'][0])}}
pos=neg=0
for d in defs:
 c=card(d);scheme=c['data']['wboxScheme'];page=d['pages'][0]
 positives=[({'items':[normal,c]},{'items':[normal]}),({'modules':[{'id':d['id'],'page':page}]},{'modules':[]}),({'items':[{'category':'group','items':[{'category':'card','data':{'card_type':143,'is_detail':True}},c]}]},{'items':[]}),({'items':[{'category':'group','items':[normal,c]}]},{'items':[{'category':'group','items':[normal]}]}),({'items':[{'category':'feed','data':{'item_category':'status','common_struct':[{'ad_wbox':{'scheme':scheme}},{'name':'normal'}]}}]},{'items':[{'category':'feed','data':{'item_category':'status','common_struct':[{'name':'normal'}]}}]}),({'items':[card(d,page.replace('/','%2F'))]},{'items':[]})]
 if len(d['pages'])>1:positives.append(({'items':[card(d,d['pages'][1])]},{'items':[]}))
 for x,y in positives:assert jq(x,base)==y;assert jq(y,base)==y;pos+=1
 for x in [card(d,'pages/other'),{'category':'wboxcard','data':{'wboxScheme':scheme+'&id=other'}},{'category':'wboxcard','data':{'wboxScheme':scheme+'&page=other'}},{'category':'wboxcard','data':{'wboxScheme':scheme.replace(d['id'],d['id']+'x')}},{'category':'feed','data':{'item_category':'status','scheme':scheme}},{'category':'detail','type':'status','data':{'scheme':scheme}},{'category':'comment','data':{'scheme':scheme}},{'category':'wboxcard','data':{'text':scheme}},normal]:
  j={'items':[x]};assert jq(j,base)==j;neg+=1
print('synthetic positive',pos,'negative',neg)
