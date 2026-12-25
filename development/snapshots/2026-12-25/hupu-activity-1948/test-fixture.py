import pathlib,json,base64,copy,subprocess,re,hashlib
p=pathlib.Path(__file__).resolve().parent
old=(p/'hupu-before.plugin').read_text();new=(p/'hupu.plugin').read_text()
a=old.splitlines();b=new.splitlines();diff=[(x,y) for x,y in zip(a,b) if x!=y];assert len(a)==len(b) and len(diff)==4
r=next(l for l in b if l.startswith('response if ${home_christmas_tab}'))
jq=json.loads(r.split(' then response.json.jq(',1)[1][:-1]);assert jq==(p/'activity.jq').read_text().strip()
real=json.loads((p/'new-nav-fixture.json').read_text())
fixture=json.loads((p/'old-nav-fixture.json').read_text())
nav=lambda j:j['result']['topNav']['navs']
n=0
def run(j,filt=jq):
 r=subprocess.run(['jq','-c',filt],input=json.dumps(j,ensure_ascii=False).encode(),capture_output=True);assert r.returncode==0,r.stderr;return json.loads(r.stdout)
def check(j,remove):
 global n
 want=copy.deepcopy(j)
 if remove is not None: nav(want).pop(remove)
 got=run(j);assert got==want;assert run(got)==got;n+=2
check(real,5);check(fixture,5)
for f in (real,fixture):
 j=copy.deepcopy(f);nav(j)[5]['name']='名称变动';check(j,5)
 j=copy.deepcopy(f);x=nav(j).pop(5);nav(j).insert(11,x);check(j,11)
 j=copy.deepcopy(f);nav(j).pop(5);check(j,None)
future=copy.deepcopy(real);nav(future)[5].update({'navId':99,'en':'springfest','name':'新春活动'});check(future,5)
for key,value in [('usePic',False),('isFollow',False),('type','CONTENT'),('property',None),('resource',[]),('jumpLink','huputiyu://webview/create?url=https%3A%2F%2Fexample.com%2Factivity')]:
 j=copy.deepcopy(future);nav(j)[5][key]=value;check(j,None)
for k in ('canCustomize','needRemember'):
 j=copy.deepcopy(future);nav(j)[5]['property'][k]=not nav(j)[5]['property'][k];check(j,None)
j=copy.deepcopy(future);x=nav(j).pop(5);nav(j).insert(18,x);check(j,None)
j=copy.deepcopy(future);nav(j).insert(17,copy.deepcopy(nav(j)[4]));nav(j).insert(18,copy.deepcopy(nav(j)[5]));nav(j).insert(19,copy.deepcopy(nav(j)[6]));check(j,None)
for wrong in (None,[],{},1,"no",{"result":null} if False else {"result":None},{"result":{"topNav":None}},{"result":{"topNav":{"navs":None}}},{"result":{"topNav":{"navs":[None,False,0,"str"]}}}):
 assert run(wrong)==wrong;n+=1
# Check all original toggles and scripts unaffected except display label of target switch.
assert [l.split(' = ',1)[0] for l in a if ' = switch,' in l]==[l.split(' = ',1)[0] for l in b if ' = switch,' in l]
# Existing video/hotrank rules exact, test ordered output with combinations.
def extract(key):return json.loads(next(l for l in a if l.startswith('response if '+key)).split(' then response.json.jq(',1)[1][:-1])
hide=extract('${hide_video} == true');swap=extract('${hide_video} == false')
for j in (real,fixture,future):
 for f in (None,hide,swap):
  k=run(j,f) if f else j
  expected=[x for x in nav(k) if x.get('en') not in ('2026','gamexmas','springfest')]
  got=run(k);assert nav(got)==expected;n+=1
print('PASS',n,'assertions; sanitized fixture 38→37, old 38→37, future slot 38→37; all unrelated fields exact')
print('sha256',hashlib.sha256((p/'hupu.plugin').read_bytes()).hexdigest())
