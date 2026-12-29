import json,subprocess,itertools,copy
from pathlib import Path
count=0
def check(cond):
 global count
 assert cond
 count+=1
def run(q,d,flags):
 args=['jq','-c']
 for k,v in flags.items():args+=['--arg',k,str(v).lower()]
 return json.loads(subprocess.check_output(args+['-f',q],input=json.dumps(d).encode()))
for n in [114,332,375]:
 d=json.load(open('/tmp/w1533/'+str(n)+'.json'))
 for ai,f,r in itertools.product([False,True],repeat=3):
  old=dict(ai=ai,float=f,rank=r)
  prev=run('old-search.jq',d,old)
  check(run('search.jq',d,{**old,'reddot':False,'recent':False})==prev)
  expected=copy.deepcopy(prev)
  targets=[c for c in expected['channelInfo']['channels'] if c.get('scroll_api')=='search/realtime']
  check(len(targets)==1); check(targets[0]['dot']=={'request_mark_interval':-1})
  targets[0].pop('dot')
  out=run('search.jq',d,{**old,'reddot':True,'recent':False})
  check(out==expected)
  check(run('search.jq',out,{**old,'reddot':True,'recent':False})==out)
 # Mutation tests: unrelated tab dot, invalid shape, nonsearch channel remain intact with all previous switches off.
 for mutation in ['wrong_container','wrong_api','wrong_scroll','wrong_channel','wrong_shape','missing_dot']:
  x=copy.deepcopy(d); target=next(c for c in x['channelInfo']['channels'] if c.get('scroll_api')=='search/realtime')
  if mutation=='wrong_container':target['containerid']='100103type=64&q=x'
  elif mutation=='wrong_api':target['apiPath']='other'
  elif mutation=='wrong_scroll':target['scroll_api']='other'
  elif mutation=='wrong_channel':x['channelInfo']['channelConfig']['channelType']='other'
  elif mutation=='wrong_shape':target['dot']='badge'
  elif mutation=='missing_dot':target.pop('dot')
  check(run('search.jq',x,dict(ai=False,float=False,rank=False,reddot=True,recent=False))==x)
for n in [114,332,375]:
 d=json.load(open('/tmp/w1533/'+str(n)+'.json'))
 for ai,f,r,dot in itertools.product([False,True],repeat=4):
  flags=dict(ai=ai,float=f,rank=r,reddot=dot,recent=False)
  baseline=run('search.jq',d,flags)
  expected=copy.deepcopy(baseline)
  before=len(expected['items'])
  expected['items']=[x for x in expected['items'] if not (x.get('category')=='card' and x.get('data',{}).get('card_type')==58 and x['data'].get('type')==0 and 'type%3D264%26' in x['data'].get('scheme',''))]
  check(before-len(expected['items'])==(1 if n==375 else 0))
  out=run('search.jq',d,{**flags,'recent':True})
  check(out==expected)
  check(run('search.jq',out,{**flags,'recent':True})==out)
target=copy.deepcopy(json.load(open('/tmp/w1533/375.json'))['items'][11])
for mutate in ['card_type','type','scheme']:
 x=copy.deepcopy(target);x['data'][mutate]=999 if mutate!='scheme' else 'sinaweibo://cardlist?containerid=100103type%3D64%26q=x'
 d={'pageData':{'containerid':'100103type=1&q=x','apiPath':'searchall'},'items':[x]}
 check(run('search.jq',d,dict(ai=False,float=False,rank=False,reddot=False,recent=True))==d)
print(f'{count} assertions PASS, 3 real search responses, 8 legacy switch combinations, 6 negative shapes.')
