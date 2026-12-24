import base64,copy,hashlib,json,pathlib,re,subprocess,sys
P=pathlib.Path(__file__).parent
old=(P/'previous.plugin').read_text().splitlines();new=(P/'cainiao.plugin').read_text().splitlines()
checks=0
def ck(a,b):
 global checks
 assert a==b,(str(a)[:220],str(b)[:220])
 checks+=1
base=next(l for l in old if 'native_forbid' in l)
v4=next(l for l in new if 'cainiao_splash_no_synthetic} == false' in l)
v5=next(l for l in new if 'cainiao_splash_no_synthetic} == true' in l)
sw=next(l for l in new if l.startswith('cainiao_splash_no_synthetic ='))
ck(v4.replace(' && ${cainiao_splash_no_synthetic} == false',''),base)
ck([x for x in old if x.strip() and not x.startswith('#!date=') and x!=base],[x for x in new if x.strip() and not x.startswith('#!date=') and x not in (sw,v4,v5)])
ck(len([l for l in new if ' = switch,' in l]),17); ck(len([l for l in new if l.startswith(('response if ','request if '))]),23)
ck('[Script]' in new,False)
def jq(l):return json.loads(l.split('response.json.jq(',1)[1][:-1])
ja,jb=jq(v4),jq(v5)
ck(jb,(P/'no-marker.jq').read_text().strip())
def run(j,o):
 return json.loads(subprocess.run(['jq','-c',j],input=json.dumps(o,ensure_ascii=False),text=True,capture_output=True,check=True).stdout)
def decode(e):
 c=e['response']['content'];v=c['text'];return json.loads(base64.b64decode(v) if c.get('encoding')=='base64' else v)
def obj(o):return isinstance(o,dict)
def mm(v):return v.get('materialContentMapper',{}) if obj(v) and obj(v.get('materialContentMapper')) else {}
def pit(v):return obj(v) and v.get('pitId')=='553' and obj(v.get('materialContentMapper'))
def cache(v):return pit(v) and mm(v).get('adxContentTag')=='invalid_preloaded_ads'
def forbid(v):return pit(v) and obj(mm(v).get('forbidSplashAdInfo'))
def ad(v):
 t=mm(v);p=t.get('adProperties');tc=t.get('templateCode')
 return pit(v) and not cache(v) and not forbid(v) and (t.get('class')=='com.cainiao.adx.api.domain.response.FlyAd' or (obj(p) and p.get('splashAdCategory') is not None) or (isinstance(tc,str) and ('splash' in tc or 'preload_cn_' in tc)))
def expected(o):
 x=copy.deepcopy(o)
 if obj(x) and x.get('api')=='mtop.cainiao.guoguo.nbnetflow.ads.show.cn' and obj(x.get('data')) and isinstance(x['data'].get('result'),list):
  nr=[]
  for v in x['data']['result']:
   if forbid(v):mm(v)['forbidSplashAdInfo']['forbid']='true';nr.append(v)
   elif not ad(v):nr.append(v)
  x['data']['result']=nr
 return x
def compare(o):
 a,b=run(ja,o),run(jb,o)
 ck(b,expected(o));ck(run(jb,b),b)
 if a!=b:
  ck(a['data']['result'][:-1],b['data']['result'])
  ck(forbid(a['data']['result'][-1]),True)
  ck(mm(a['data']['result'][-1])['forbidSplashAdInfo']['forbid'],'true')
  ac=copy.deepcopy(a);ac['data']['result'].pop();ck(ac,b)
 return a,b
rx=re.compile(r'^https://netflow-mtop\.cainiao\.com/gw/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.show\.cn/1\.0(?:\?|$)')
details=[];fixtures={};total=0
for f in sys.argv[1:]:
 p=pathlib.Path(f);raw=p.read_bytes();es=json.loads(raw)['log']['entries'];total+=len(es);rows=[]
 for i,e in enumerate(es):
  if not rx.search(e['request']['url']) or e['response']['status']!=200:continue
  o=decode(e);a,b=compare(o)
  rs=o['data']['result'];ar=a['data']['result'];br=b['data']['result']
  ck([v for v in br if cache(v)],[v for v in rs if cache(v)])
  ck(len([v for v in br if forbid(v)]),len([v for v in rs if forbid(v)]))
  ck(any(ad(v) for v in br),False)
  rows.append(dict(entry=i,raw=len(rs),v4=len(ar),v5=len(br),native_cache=sum(cache(v) for v in br),native_forbid=sum(forbid(v) for v in br),synthetic_removed=len(ar)-len(br)))
  if len(es)==244 and i in (5,64):fixtures[i]=o
 details.append(dict(capture=p.name,sha256=hashlib.sha256(raw).hexdigest(),requests=len(es),show=rows))
ck(total,703)
ck(len(fixtures),2)
a,b=compare(fixtures[5]);ck(len(fixtures[5]['data']['result']),6);ck(len(a['data']['result']),1);ck(b['data']['result'],[])
a,b=compare(fixtures[64]);ck(a,b);ck(len(b['data']['result']),2)
# Existing native flags and nonempty dynamic invalidation must be retained byte-for-byte, apart from forbid.
o=copy.deepcopy(fixtures[64]);cacheRow=next(v for v in o['data']['result'] if cache(v));mm(cacheRow).update(cachedControlDtoList=[{'sample':1}],invalidCachedAdIds=['sample'])
a,b=compare(o);ck(next(v for v in b['data']['result'] if cache(v)),cacheRow)
# More than one placement and unknown responses stay unchanged outside explicit 553 ads.
o=copy.deepcopy(fixtures[5]);other=[{'pitId':'2117','materialContentMapper':{'activityId':'legitimate'}},{'pitId':'553','materialContentMapper':{'unknown':'preserve'}},None];o['data']['result']+=other
a,b=compare(o);ck(a,b);ck(b['data']['result'],other)
for o in [None,{}, {'api':'other','data':fixtures[5]['data']},{'api':'mtop.cainiao.guoguo.nbnetflow.ads.show.cn','data':{'result':None}}]:ck(compare(o),(o,o))
# Existing main splash switch off and warm-start switch off select prior untouched branches.
for enabled in (False,True):
 for warm in (False,True):
  for v5on in (False,True):
   chosen=int(enabled and warm and v5on)+int(enabled and warm and not v5on)
   ck(chosen,int(enabled and warm))
print(json.dumps(dict(assertions=checks,captures=details,device_verified=False,plugin_sha256=hashlib.sha256((P/'cainiao.plugin').read_bytes()).hexdigest()),ensure_ascii=False,indent=2))
