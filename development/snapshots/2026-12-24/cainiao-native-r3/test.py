import base64,copy,hashlib,json,pathlib,re,subprocess,sys
P=pathlib.Path(__file__).parent
old=(P/'previous.plugin').read_text().splitlines()
new=(P/'cainiao.plugin').read_text().splitlines()
def check(a,b):
 global assertions
 assert a==b,(str(a)[:250],str(b)[:250])
 assertions+=1
assertions=0
line0=next(x for x in old if x.startswith('response if ${cainiao_splash_ads}'))
line1=next(x for x in new if 'native_forbid' in x)
fallback=next(x for x in new if x.startswith('response if ${cainiao_splash_ads}') and '== false' in x)
check(fallback.replace(' && ${cainiao_warm_start_fast} == false',''),line0)
def extract(l):
 s=l.split('response.json.jq("',1)[1][:-2]
 return s.replace(chr(92)+'"','"')
check(extract(line1),' '.join((P/'native.jq').read_text().split()))
check([x for x in old if x.startswith(('response if ','request if ')) and x!=line0 and 'warm-start-v20261224-r2' not in x],[x for x in new if x.startswith(('response if ','request if ')) and x not in (line1,fallback)])
check([x.split(',tag=',1)[0] for x in old if ' = switch,' in x],[x.split(',tag=',1)[0] for x in new if ' = switch,' in x])
check([x for x in old if x.startswith('hostname =')],[x for x in new if x.startswith('hostname =')])
check('[Script]' in new,False)
check(any('Content-Length' in x or ('nbnetflow' in x and x.startswith('request if ')) for x in new),False)
def run(jq,o):
 c=subprocess.run(['jq','-c',jq],input=json.dumps(o,ensure_ascii=False),text=True,capture_output=True,check=True)
 return json.loads(c.stdout)
oldjq=extract(line0);jq=extract(line1)
def response(x):
 c=x['response'].get('content',{});v=c.get('text','')
 return json.loads(base64.b64decode(v) if c.get('encoding')=='base64' else v)
def is_forbid(row):return isinstance(row,dict) and isinstance(row.get('materialContentMapper'),dict) and isinstance(row['materialContentMapper'].get('forbidSplashAdInfo'),dict)
def cache(row):return isinstance(row,dict) and row.get('materialContentMapper',{}).get('adxContentTag')=='invalid_preloaded_ads'
def ad(row):return isinstance(row,dict) and row.get('pitId')=='553' and row.get('materialContentMapper',{}).get('class')=='com.cainiao.adx.api.domain.response.FlyAd'
details=[];fixtures={}
for f in sys.argv[1:]:
 p=pathlib.Path(f);raw=p.read_bytes();es=json.loads(raw)['log']['entries'];hits=[];config=[]
 for idx,e in enumerate(es):
  u=e['request']['url'].split('?')[0]
  if 'nbnetflow.ads.mshow.cn' in u:
   o=response(e)
   # mshow is not targeted by native rule; actual API guard is an independent safety check.
   check(run(jq,o),o)
   for r in o.get('data',{}).get('2351',[]):
    m=r.get('materialContentMapper',{})
    config.append({k:m.get(k) for k in ('doubleSplashEnabled','doubleSplashHotStartEnabled','realtimeRequestTimeout')})
  if 'nbnetflow.ads.show.cn/1.0' not in u or e['response']['status']!=200:continue
  o=response(e);r=o['data']['result'];n=run(jq,o);a=run(oldjq,o)
  nr=n['data']['result'];check({k:v for k,v in n.items() if k!='data'},{k:v for k,v in o.items() if k!='data'})
  check({k:v for k,v in n['data'].items() if k!='result'},{k:v for k,v in o['data'].items() if k!='result'})
  check(any(ad(v) for v in nr),False)
  check([v for v in nr if cache(v)],[v for v in r if cache(v)])
  for x in [v for v in r if is_forbid(v)]:
   y=copy.deepcopy(x);y['materialContentMapper']['forbidSplashAdInfo']['forbid']='true';check(y in nr,True)
  check(run(jq,n),n)
  if not r:check(n,o)
  if idx in (5,64) and len(es)==244:fixtures[idx]=o
  hits.append({'entry':idx,'before':len(r),'old_after':len(a['data']['result']),'new_after':len(nr),'native_cache_rows':sum(cache(v) for v in nr),'native_forbid_rows':sum(is_forbid(v) for v in nr),'removed_fly_ads':sum(ad(v) for v in r)})
 details.append({'capture':p.name,'sha256':hashlib.sha256(raw).hexdigest(),'requests':len(es),'target':hits,'mshow2351':config})
 if len(es)==244:
  check([x['entry'] for x in hits],[5,32,64]);check([x['new_after'] for x in hits],[1,0,2])
  check(config,[{'doubleSplashEnabled':'false','doubleSplashHotStartEnabled':'false','realtimeRequestTimeout':'1500'}] if config and isinstance(config[0]['doubleSplashEnabled'],str) else [{'doubleSplashEnabled':False,'doubleSplashHotStartEnabled':False,'realtimeRequestTimeout':1500}])
# Nonempty cache control must survive exactly, not fabricate an invalidation payload.
o=copy.deepcopy(fixtures[64]);m=o['data']['result'][0]['materialContentMapper'];m['cachedControlDtoList']=[{'example':'synthetic'}];m['invalidCachedAdIds']=['example'];check(run(jq,o)['data']['result'][0],o['data']['result'][0])
# Unknown business data, an unrelated 2117 promotion and a 553 unclassified payload pass without adding a marker.
o=copy.deepcopy(fixtures[5]);unknown=[{"pitId":"2117","materialContentMapper":{"activityId":"legitimate"}},{"pitId":"553","materialContentMapper":{"newPayload":"unknown"}},None]
o['data']['result']+=unknown;check(run(jq,o)['data']['result'],unknown)
for o in [None,{},{"api":"other","data":{"result":fixtures[5]["data"]["result"]}},{"api":"mtop.cainiao.guoguo.nbnetflow.ads.show.cn","data":{"result":None}}]:check(run(jq,o),o)
print(json.dumps({'assertions':assertions,'details':details,'device_verified':False},ensure_ascii=False,indent=2))
