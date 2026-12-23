from pathlib import Path
import json,re,subprocess,copy,itertools
a=Path('baseline.plugin').read_text();b=Path('formal.plugin').read_text()
key='weibo_feed_comment_guide'
def rules(s):
 out=[]
 for l in s.splitlines():
  if not (l.startswith('response if') and 'response.json.jq(' in l):continue
  k=re.search(r'\$\{(\w+)\}',l)[1];u=re.search(r'~= /(.*?)\/ &&',l)[1];j=json.loads(re.search(r'response\.json\.jq\(("(?:\\.|[^"\\])*")\)',l)[1]);out.append((k,u,j,l))
 return out
ar=rules(a);br=rules(b);assert len(ar)==21 and len(br)==22
assert [x for x in ar if x[0]!=key]==[x for x in br if x[0]!=key]
assert re.findall(r'^\w+ = switch,.*$',a,re.M)==re.findall(r'^\w+ = switch,.*$',b,re.M)
assert [l for l in a.splitlines() if 'then script(' in l]==[l for l in b.splitlines() if 'then script(' in l]
assert a.split('[Mitm]')[-1]==b.split('[Mitm]')[-1]
orig=next(x for x in ar if x[0]==key); news=[x for x in br if x[0]==key];assert news[0][2]==orig[2]
prefix='https://api.weibo.cn/2/statuses/'
n=6
for route in ['container_timeline','container_timeline_hot','container_timeline?x=1','container_timeline_hot?x=1','container_timeline_more','container_detail','container_detail_comment']:
 hit=[r for r in news if re.search(r[1],prefix+route)]
 assert len(hit)==int(route.split('?')[0] in ('container_timeline','container_timeline_hot'));n+=1
assert not any(re.search(r[1],'https://other.example/2/statuses/container_timeline') for r in news);n+=1
def feed(**kw):return {'category':'feed','data':{'item_category':'status','id':123456789012345678,'text':'爱评论的人运气不会差','comments_count':5,'comments':[{'text':'normal comment','id':97}],'pic':'keep','tag_struct':[{'tag_name':'tag'}],**kw}}
cases=[(feed(enable_comment_guide=True,comment_guide_placeholder='爱评论的人运气不会差',comment_guide_ext='x'),False,True),
(feed(enable_comment_guide=True,comment_guide_placeholder='other placeholder',comment_guide_ext='x'),False,True),
(feed(enable_comment_guide=True,comment_guide_placeholder='爱评论的人运气不会差',comment_guide_ext='x',comment_guide_type=0),True,True),
(feed(enable_comment_guide=True,comment_guide_placeholder='p',comment_guide_ext='x',comment_guide_type=1),False,False),
(feed(enable_comment_guide=True,comment_guide_placeholder='p',comment_guide_ext='x',comment_guide_type=None),False,False),
(feed(enable_comment_guide=True,comment_guide_placeholder='p',comment_guide_ext='x',comment_guide_type='0'),False,False),
(feed(enable_comment_guide=False,comment_guide_placeholder='p',comment_guide_ext='x'),False,False),
(feed(enable_comment_guide=True,comment_guide_placeholder=' ',comment_guide_ext='x'),False,False),
(feed(enable_comment_guide=True,comment_guide_placeholder='p',comment_guide_ext=''),False,False),
(feed(enable_comment_guide=True,comment_guide_placeholder='p',comment_guide_ext={'a':'b'}),False,False),
(feed(enable_comment_guide=True,comment_guide_placeholder='p'),False,False),
(feed(enable_comment_guide=True,comment_guide_placeholder=42,comment_guide_ext='x'),False,False),
({'category':'detail','data':feed(enable_comment_guide=True,comment_guide_placeholder='p',comment_guide_ext='x')['data']},False,False),
({'category':'feed','data':{'item_category':'comment','enable_comment_guide':True,'comment_guide_placeholder':'p','comment_guide_ext':'x'}},False,False),
(feed(),False,False),({'category':'feed','data':None},False,False)]
def run(x,prog):return json.loads(subprocess.run(['jq','-c',prog],input=json.dumps(x,ensure_ascii=False),text=True,capture_output=True,check=True).stdout)
fixture={'items':[x[0] for x in cases],'cursor':42,'tabs':['推荐','最新微博'],'unknown':'keep'}
for route in ['container_timeline','container_timeline_hot']:
 for i,(x,hot,latest) in enumerate(cases):
  body={'items':[x],'cursor':'next','tabs':['推荐','最新微博']}
  prog=next(q[2] for q in news if re.search(q[1],prefix+route))
  expect=copy.deepcopy(body);act=latest if route=='container_timeline' else hot
  if act:
   d=expect['items'][0]['data'];d['enable_comment_guide']=False;d.pop('comment_guide_placeholder',None);d.pop('comment_guide_ext',None)
  actual=run(body,prog)
  assert actual==expect,(route,i,actual,expect);n+=1
  assert run(actual,prog)==actual;n+=1
  if route.endswith('_hot'):assert run(body,orig[2])==actual;n+=1
 for body in [{},{'items':None},{'items':'bad'}]:
  prog=next(q[2] for q in news if re.search(q[1],prefix+route))
  assert run(body,prog)==body;n+=1
 for sw in [False,True]:
  body=copy.deepcopy(fixture);got=copy.deepcopy(body)
  for k,u,j,_ in br:
   if k==key and sw and re.search(u,prefix+route):got=run(got,j)
  if not sw:assert got==body
  else:
   for i,(x,hot,latest) in enumerate(cases):
    act=latest if route=='container_timeline' else hot
    expect=copy.deepcopy(x)
    if act:
     d=expect['data'];d['enable_comment_guide']=False;d.pop('comment_guide_placeholder',None);d.pop('comment_guide_ext',None)
    assert got['items'][i]==expect
  assert got['tabs']==body['tabs'] and got['cursor']==body['cursor'];n+=1
print(n,'structural and synthetic assertions passed')
