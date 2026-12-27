import json,base64,subprocess,copy,re,sys,urllib.parse,itertools
from pathlib import Path
root=Path(__file__).parent
defs=json.loads((root/'defs.json').read_text())
pattern=re.compile(r'^https://api\.weibo\.cn/2/(?:statuses/(?:container_timeline_hot|container_timeline|container_detail|container_detail_forward|container_detail_comment|extend)|comments/build_comments|profile/me|searchall|client/(?:service|tabbar|launch|interrupt)|video/(?:home_channels|machine)|cardlist|page/button|!/huati/mobile_discovery_searchchange)(?:\?|$)')
def r(j,i):return json.loads(subprocess.check_output(['jq','-c','-f',str(root/f'r{i}.jq')],input=json.dumps(j,ensure_ascii=False).encode()))
def chain(j,flags):
 for i,flag in enumerate(flags):
  if flag:j=r(j,i)
 return j
def scheme(d,p=None):return 'sinaweibo://wbox?id='+d['id']+'&page='+(p or d['pages'][0])+'&wbox_min_bundle_version=1'
def card(d):return {'category':'wboxcard','data':{'card_type':236,'wboxScheme':scheme(d),'wboxParam':{'value':1}}}
real=0;excluded=0
for name in sys.argv[1:]:
 h=json.load(open(name))
 for e in h['log']['entries']:
  if not pattern.search(e['request']['url']) or e['response']['status']!=200:excluded+=1;continue
  for c in (e['response']['content'],e['response'].get('_loonOriginal',{}).get('content',{})):
   try:j=json.loads(base64.b64decode(c['text']) if c.get('encoding')=='base64' else c['text'])
   except:continue
   assert chain(j,[True]*4)==j,('unexpected hit',name)
   real+=1
normal={'category':'feed','data':{'item_category':'status','id':9007199254740993,'text':'正常内容','scheme':'sinaweibo://wbox?id=other&page=pages/index/index'}}
allcards=[card(d) for d in defs]
j={'items':[normal]+allcards,'keep':{'numbers':[1,9007199254740993]}}
for flags in itertools.product([False,True],repeat=4):
 expect={'items':[normal]+[c for i,c in enumerate(allcards) if not flags[i]],'keep':j['keep']}
 assert chain(j,flags)==expect
 assert chain(expect,flags)==expect
positives=negatives=0
for i,d in enumerate(defs):
 c=card(d);s=scheme(d);p=d['pages'][0];flag=[j==i for j in range(4)]
 def one(input,expected):
  global positives
  assert chain(input,flag)==expected,(i,input,chain(input,flag),expected);assert chain(expected,flag)==expected;positives+=1
 one({'pageHeader':{'data':{'items':[{'category':'group','items':[{'category':'card','data':{'card_type':143,'is_detail':True}},c]},normal]}}},{'pageHeader':{'data':{'items':[normal]}}})
 one({'pageHeader':{'data':{'items':[{'category':'group','items':[normal,c]}]}}},{'pageHeader':{'data':{'items':[{'category':'group','items':[normal]}]}}})
 one({'data':{'discoverDialog':{'id':d['id'],'page':p,'other':'ad'},'keep':True}},{'data':{'keep':True}})
 one({'items':[{'category':'feed','data':{'item_category':'status','common_struct':[{'ad_wbox':{'scheme':s}},{'name':'正常链接'}],'text':'正常正文'}}]},{'items':[{'category':'feed','data':{'item_category':'status','common_struct':[{'name':'正常链接'}],'text':'正常正文'}}]})
 one({'modules':[{'id':d['id'],'page':p}, {'id':'other','page':p}]},{'modules':[{'id':'other','page':p}]})
 one({'items':[{'category':'wboxcard','data':{'wboxScheme':scheme(d,p.replace('/','%2F'))}}]},{'items':[]})
 one({'items':[None,42,'normal',{'category':'card','data':'unknown'},c]},{'items':[None,42,'normal',{'category':'card','data':'unknown'}]})
 if len(d['pages'])>1:one({'items':[{'category':'wboxcard','data':{'wboxScheme':scheme(d,d['pages'][1])}}]},{'items':[]})
 for item in [
 {'category':'wboxcard','data':{'wboxScheme':s.replace('id='+d['id'],'id='+d['id']+'zz')}},
 {'category':'wboxcard','data':{'wboxScheme':scheme(d,'pages/other/other')}},
 {'category':'wboxcard','data':{'wboxScheme':s.replace('sinaweibo://wbox','https://weibo.com/wbox')}},
 {'category':'feed','data':{'item_category':'status','text':'用户提到 '+s,'scheme':s}},
 {'category':'detail','type':'status','data':{'scheme':s}},
 {'category':'wboxcard','data':{'text':s}},
 {'category':'card','data':{'card_type':236,'wboxScheme':scheme({'id':'9dstukzrq3','pages':['pages/eshopwindow/eshopwindow']})}},
 {'category':'group','items':[]},
 {'category':'card','data':{'card_type':143,'is_detail':True}},
 {'category':'comment','data':{'scheme':s}},
 {'category':'wboxcard','data':{'scheme':'sinaweibo://wbox?id=other&page='+p+'&redirect='+urllib.parse.quote(s,safe='')}},
 ]:
  q={'items':[item]};assert chain(q,flag)==q,(i,item,chain(q,flag));negatives+=1
print('real response copies',real,'all unchanged; request entries excluded',excluded)
print('16 switch combinations + 16 idempotence; synthetic positive',positives,'negative',negatives)

