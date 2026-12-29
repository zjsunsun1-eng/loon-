import json,subprocess,copy,itertools,re,hashlib
from pathlib import Path
p=Path('new.plugin').read_text();lines=p.splitlines();detail_line=[x for x in lines if x.startswith('response if (${weibo_detail_related_video}')][0];search_line=[x for x in lines if x.startswith('response if (${weibo_search_top_modules}')][0]
def expr(line,flags):
 q=json.loads(line.split('response.json.jq(',1)[1][:-1]);return re.sub(r'\$\{([^}]+)\}',lambda m:str(flags.get(m.group(1),False)).lower(),q)
def run(x,line,flags):return json.loads(subprocess.check_output(['jq','-c',expr(line,flags)],input=json.dumps(x,ensure_ascii=False).encode()))
D=['weibo_detail_related_video','weibo_detail_remark','weibo_detail_super_topic_card'];S=['weibo_search_top_modules','weibo_search_realtime_floor','weibo_post_hot_rank']
checks=0;countsd={};countss={}
for n in [24,60,199,222,253,289,354]:
 a=json.load(open(f'{n}.json'))
 for f in itertools.product([False,True],repeat=3):
  flags=dict(zip(D,f));x=run(a,detail_line,flags);y=copy.deepcopy(a)
  if f[0] and n!=60:y['pageHeader']['data']['items'].pop(2)
  if f[1] and n==60:y['pageHeader']['data']['items'].pop(1)
  if f[2] and n==253:y['detailInfo']['status']['common_struct']=[]
  assert x==y,(n,f)
  assert run(x,detail_line,flags)==x;checks+=2
 countsd[n]=[len(a['pageHeader']['data']['items']),len(run(a,detail_line,dict.fromkeys(D,True))['pageHeader']['data']['items'])]
def cleanrank(n):
 if isinstance(n,dict):
  if n.get('category')=='feed' and isinstance(n.get('data'),dict) and n['data'].get('item_category')=='status' and isinstance(n['data'].get('tag_struct'),list):
   n['data']['tag_struct']=[t for t in n['data']['tag_struct'] if not (t.get('tag_type')==2 and t.get('origin_object_type')==t.get('bd_object_type')=='hot_rank_darwin')]
  if n.get('category')=='group': 
   for z in n.get('items',[]):cleanrank(z)
for n in [114,332,375]:
 a=json.load(open(f'{n}.json'))
 for f in itertools.product([False,True],repeat=3):
  flags=dict(zip(S,f));x=run(a,search_line,flags);y=copy.deepcopy(a)
  if n==332:
   if f[1]:y['items'].pop(12);y.pop('footer');y['loadedInfo']['serviceMap'].pop('discuss_floor')
   if f[0]:y['items'].pop(3)
  if f[2]:
   for z in y['items']:cleanrank(z)
  assert x==y,(n,f)
  assert run(x,search_line,flags)==x;checks+=2
 countss[n]=[len(a['items']),len(run(a,search_line,dict.fromkeys(S,True))['items'])]
# Non-target shape protection: changed only title text does not stop a verified module, an unrelated card with same words stays.
a=json.load(open('24.json'));a['pageHeader']['data']['items'][2]['items'][0]['data']['desc']='changed';assert len(run(a,detail_line,dict.fromkeys(D,True))['pageHeader']['data']['items'])==2;checks+=1
a['pageHeader']['data']['items'][2]['items'][0]['data']['actionlog']['act_code']=1;assert run(a,detail_line,dict.fromkeys(D,True))==a;checks+=1
a=json.load(open('332.json'));a['items'][3]['items'][0]['data']['wboxParam']['titleCardData']['user']['screen_name']='renamed';assert len(run(a,search_line,{S[0]:True})['items'])==18;checks+=1
a['items'][3]['items'][0]['data']['wboxParam']['titleCardData']['user']['idstr']='1000000000';a['items'][3]['items'][0]['data']['wboxParam']['titleCardData']['user']['id']=1000000000;assert run(a,search_line,{S[0]:True})==a;checks+=1
print(json.dumps({'jq_assertions':checks,'detail':countsd,'search':countss}))
