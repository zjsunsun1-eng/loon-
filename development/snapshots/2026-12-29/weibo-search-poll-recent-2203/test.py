import json,subprocess,itertools,copy
count=0
def ck(x):
 global count
 assert x
 count+=1
def run(q,d,flags={}):
 a=['jq','-c']
 for k,v in flags.items():a+=['--arg',k,str(v).lower()]
 return json.loads(subprocess.check_output(a+['-f',q],input=json.dumps(d).encode()))
for src,n in [('/tmp/w1533',114),('/tmp/w1533',332),('/tmp/w1533',375),('.',20),('.',38)]:
 d=json.load(open(f'{src}/{n}.json'))
 for ai,f,r,dot,recent in itertools.product([False,True],repeat=5):
  flags=dict(ai=ai,float=f,rank=r,reddot=dot,recent=recent)
  before=run('old-search.jq',d,flags);expected=copy.deepcopy(before)
  if recent and n==38: expected['items']=[x for x in expected['items'] if not(x.get('category')=='group' and any('type%3D246%26' in y.get('data',{}).get('scheme','') for y in x.get('items',[])))]
  out=run('search.jq',d,flags)
  ck(out==expected)
  ck(run('search.jq',out,flags)==out)
  if n==38 and recent: ck(len(before['items'])-len(out['items'])==1)
# Explicitly protect adjacent media and popular groups and mixed unrelated feed groups.
d=json.load(open('38.json'));g=d['items'][5]
for mut in ['wrong_type','wrong_cat','wrong_scheme','wrong_feed','extra_feed']:
 x=copy.deepcopy(d)
 if mut=='wrong_type':x['items'][5]['items'][-1]['data']['card_type']=7
 elif mut=='wrong_cat':x['items'][5]['items'][-1]['data']['cate_id']='581'
 elif mut=='wrong_scheme':x['items'][5]['items'][-1]['data']['scheme']='sinaweibo://cardlist?containerid=100103type%3D60%26q=x'
 elif mut=='wrong_feed':x['items'][5]['items'][0]['data']['analysis_extra']='other'
 elif mut=='extra_feed':x['items'][5]['items'].insert(0,copy.deepcopy(d['items'][1]))
 out=run('search.jq',x,dict(ai=False,float=False,rank=False,reddot=False,recent=True));ck(x==out)
p=json.load(open('33.json'));ck(run('poll.jq',p)=={'tab_mark_list':[]});ck(run('poll.jq',run('poll.jq',p))=={'tab_mark_list':[]})
target=p['tab_mark_list'][0]
negative=[]
for k,v in [('type','number'),('source','other'),('containerid','100103type=64&q=other'),('containerid',None)]:
 x=copy.deepcopy(target);x[k]=v;negative.append(x)
mix={'tab_mark_list':[target]+negative,'extra':1};ck(run('poll.jq',mix)=={'tab_mark_list':negative,'extra':1})
for x in [{},{'tab_mark_list':1},{'tab_mark_list':None}]:ck(x==run('poll.jq',x))
print(count,'assertions PASS, 5 real search bodies + realtime polling body, all 32 switch combinations, adjacent non-targets retained')
