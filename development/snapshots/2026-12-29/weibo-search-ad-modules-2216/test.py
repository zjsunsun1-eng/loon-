import copy,json,subprocess,itertools
def jq(q,d,flags):
 a=['jq','-c']
 for k,v in flags.items():a+=['--arg',k,str(v).lower()]
 return json.loads(subprocess.check_output(a+['-f',q],input=json.dumps(d).encode()))
count=0
def ck(x):
 global count
 assert x
 count+=1
base=dict(ai=False,float=False,rank=False,reddot=False,recent=False)
for src,n in [('/tmp/w1533',114),('/tmp/w1533',332),('/tmp/w1533',375),('/tmp/w1536',20),('/tmp/w1536',38),('.',46),('.',88)]:
 d=json.load(open(f'{src}/{n}.json'))
 for ai,f,r,dot,recent in itertools.product([False,True],repeat=5):
  of=dict(ai=ai,float=f,rank=r,reddot=dot,recent=recent);before=jq('old-search.jq',d,of);ck(jq('search.jq',d,{**of,'ads':False,'super':False,'hotmore':False})==before)
 # Independently test new flags one by one and mixed.
 for ad,sp,hot in itertools.product([False,True],repeat=3):
  flags={**base,'ads':ad,'super':sp,'hotmore':hot}
  result=jq('search.jq',d,flags)
  ck(jq('search.jq',result,flags)==result)
  if n==88:
   expected=copy.deepcopy(d)
   idx=({3} if ad else set())|({4,10,11,14} if sp else set())
   if hot:expected['items'][9]['items'].pop(1)
   expected['items']=[x for i,x in enumerate(expected['items']) if i not in idx]
   ck(result==expected)
  elif n==46:
   expected=copy.deepcopy(d)
   if sp:expected['items']=[x for i,x in enumerate(expected['items']) if i not in {5,6,7}]
   ck(result==expected)
# Ad matching is independent of display text and target advertiser; malformed/mixed groups unchanged.
d=json.load(open('88.json'))
for mode in ['different_adid','no_source','no_state','other_card','mixed','normal_auth']:
 n=copy.deepcopy(d);g=n['items'][3]
 if mode=='different_adid':g['items'][0]['data']['anchorId']=g['items'][0]['data']['anchorId'].replace('adid=autofollow_260489','adid=test_other')
 elif mode=='no_source':g['items'][1]['data']['analysis_extra']=g['items'][1]['data']['analysis_extra'].replace('|res_from:ads|','|res_from:other|')
 elif mode=='no_state':g['items'][1]['data']['ad_state']=0
 elif mode=='other_card':g['items'][0]['data']['card_type']=99
 elif mode=='mixed':g['items'].append(copy.deepcopy(d['items'][1]))
 else:g['items'][1]['data']['content_auth']=0
 ck(jq('search.jq',n,{**base,'ads':True,'super':False,'hotmore':False})==n)
print(count,'assertions PASS; 7 actual search bodies, all legacy switch combinations, new switches and exact group protections')
