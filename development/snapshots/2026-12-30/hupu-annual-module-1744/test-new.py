import json,copy,subprocess,re,itertools
from pathlib import Path
old=Path('old.plugin').read_text();new=Path('new.plugin').read_text()
def line(s):return next(l for l in s.splitlines() if 'nav\\/detail(?:' in l)
exp=json.loads(re.search(r'response.json.jq\((".*")\)$',line(new))[1])
jq=Path('new-nav.jq').read_text().strip()
assert all(x in exp for x in ['${home_christmas_tab}','${hide_video}','${swap_video}'])
assert exp==jq.replace('$activity','"${home_christmas_tab}"').replace('$hide','"${hide_video}"').replace('$swap','"${swap_video}"')
a=old.splitlines();b=new.splitlines();assert len(a)==len(b);assert [i for i,(x,y) in enumerate(zip(a,b)) if x!=y]==[1,2,a.index(line(old))]
n=0
def run(doc,act=True,hide=False,swap=False,script='new-nav.jq'):
 global n
 out=json.loads(subprocess.check_output(['jq','--arg','activity',str(act).lower(),'--arg','hide',str(hide).lower(),'--arg','swap',str(swap).lower(),'-f',script],input=json.dumps(doc).encode()))
 n+=1;return out
def nav(d):return d['result']['topNav']['navs']
for p,tid in [('old-nav-fixture.json',77),('new-nav-fixture.json',78)]:
 doc=json.load(open(p))
 for act,hide,swap in itertools.product([False,True],repeat=3):
  expected=copy.deepcopy(doc);lst=nav(expected)
  if act:lst[:]=[x for x in lst if x['navId']!=tid]
  if hide:lst[:]=[x for x in lst if x['en']!='videofeed']
  elif swap:
   i=next((i for i,x in enumerate(lst) if x['en']=='hotRank'),None);j=next((i for i,x in enumerate(lst) if x['en']=='videofeed'),None)
   if i is not None and j is not None:lst[i],lst[j]=lst[j],lst[i]
  assert run(doc,act,hide,swap)==expected
  assert run(expected,act,hide,False)==expected
doc=json.load(open('new-nav-fixture.json'));target=next(x for x in nav(doc) if x['navId']==78);base=copy.deepcopy(doc);nav(base)[:]=[x for x in nav(base) if x['navId']!=78]
# Future rotation can appear anywhere, even alongside the old campaign; old position-bound fallback demonstrably fails.
for loc in [0,1,3,len(nav(base))]:
 for mode in ['annual-raw','annual-encoded','annual-double','campaign']:
  t=copy.deepcopy(target);t.update(navId=999,en='surprise',name='任意文案')
  t['jumpLink']={'annual-raw':'huputiyu://webview/create?url=https://m.hupu.com/activity/epic/annual2027.html?foo=1','annual-encoded':'huputiyu://webview/create?url=https%3A%2F%2Fm.hupu.com%2Factivity%2Fepic%2Fannual2027.html','annual-double':'huputiyu://webview/create?url=https%253A%252F%252Fm.hupu.com%252Factivity%252Fepic%252Fannual2027.html','campaign':'huputiyu://webview/create?url=https%3A%2F%2Fm.hupu.com%2Factivity%2Fepic%2Fnewcampaign.html'}[mode]
  d=copy.deepcopy(base);nav(d).insert(loc,t)
  assert run(d)==base;assert run(d,False)==d
  if mode=='campaign' and loc==0:assert run(d,script='nav.jq')==d
  d2=copy.deepcopy(doc);nav(d2).insert(loc,t);assert run(d2)==base
# Normal H5, normal content, third party host lookalike, malformed remain.
for field,val in [('isFollow',False),('usePic',False),('type','CONTENT'),('resource',{}),('property',{'canCustomize':True,'needRemember':True}),('jumpLink','huputiyu://webview/create?url=https%3A%2F%2Fm.hupu.com.evil.invalid%2Factivity%2Fepic%2Fannual2027.html')]:
 t=copy.deepcopy(target);t.update(navId=999,en='other',name='年度报告');t['jumpLink']='huputiyu://webview/create?url=https%3A%2F%2Fm.hupu.com%2Factivity%2Fnonannual.html';t[field]=val
 d=copy.deepcopy(base);nav(d).append(t);assert run(d)==d
for d in [{},{'result':{}},{'result':{'topNav':{'navs':[]}}}]:assert run(d)==d
print('PASS',n,'jq actual replays; 2 historical sanitized HAR fixtures, variants and controls; exact scope 3 changed lines')
