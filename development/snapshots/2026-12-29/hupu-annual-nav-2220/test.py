import json,subprocess,itertools,copy
def run(d,a,h,s):
 return json.loads(subprocess.check_output(['jq','-c','--arg','activity',str(a).lower(),'--arg','hide',str(h).lower(),'--arg','swap',str(s).lower(),'-f','nav.jq'],input=json.dumps(d).encode()))
count=0
def check(x):
 global count
 assert x
 count+=1
for fn in ['old-nav-fixture.json','new-nav-fixture.json']:
 d=json.load(open(fn))
 for a,h,s in itertools.product([False,True],repeat=3):
  expected=copy.deepcopy(d);n=expected['result']['topNav']['navs']
  if a:n[:]=[x for x in n if x['navId'] not in (77,78)]
  if h:n[:]=[x for x in n if x['en']!='videofeed']
  elif s:
   i=next(i for i,x in enumerate(n) if x['en']=='hotRank');j=next(i for i,x in enumerate(n) if x['en']=='videofeed');n[i],n[j]=n[j],n[i]
  out=run(d,a,h,s);check(out==expected)
  # Idempotence of removal, swapping intentionally retains old exact behavior (one application).
  if h or not s:check(run(out,a,h,s)==out)
d=json.load(open('new-nav-fixture.json'))
for variant in ['string_id','numeric_en','renamed','reordered','changed_id','non_h5','unrelated']:
 t=copy.deepcopy(d);n=t['result']['topNav']['navs'];x=next(x for x in n if x['navId']==78)
 if variant=='string_id':x['navId']='78'
 elif variant=='numeric_en':x['en']=2026
 elif variant=='renamed':x['name']='different'
 elif variant=='reordered':n.remove(x);n.append(x)
 elif variant=='changed_id':x['navId']=999;x['en']='different'
 elif variant=='non_h5':x['type']='HOME'
 else:x['navId']=555;x['en']='other';x['jumpLink']='huputiyu://webview/create?url=https%3A%2F%2Faiworks.hupu.com%2F'
 expected=copy.deepcopy(t)
 if variant not in ['non_h5','unrelated']:expected['result']['topNav']['navs'].remove(x)
 check(run(t,True,False,False)==expected)
for d in [{},{'result':{}},{'result':{'topNav':{'navs':None}}}]:check(run(d,True,False,False)==d)
print(count,'assertions PASS; old and new captured fixtures; switch combinations; type and ordering variants')
