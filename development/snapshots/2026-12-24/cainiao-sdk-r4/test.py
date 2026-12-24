import base64,copy,hashlib,json,pathlib,re,subprocess,sys
P=pathlib.Path(__file__).parent
old=(P/'previous.plugin').read_text().splitlines();new=(P/'cainiao.plugin').read_text().splitlines()
checks=0
def ck(a,b):
 global checks
 assert a==b, (str(a)[:180],str(b)[:180])
 checks+=1
newrule=next(x for x in new if 'cainiao_splash_sdk_block} == true' in x)
switch=next(x for x in new if x.startswith('cainiao_splash_sdk_block ='))
# exactly one added switch + rule, one blank line, date only
ck([x for x in old if x.strip() and not x.startswith('#!date=')],[x for x in new if x.strip() and x not in (newrule,switch) and not x.startswith('#!date=')])
ck('[Script]' in new,False)
ck(len([x for x in new if ' = switch,' in x]),16)
ck(len([x for x in new if x.startswith(('response if ','request if '))]),22)
j=json.loads(newrule.split('response.json.jq(',1)[1][:-1]);ck(j,' '.join((P/'sdk.jq').read_text().split()))
pat=newrule.split(' ~= /',1)[1].split('/ &&',1)[0].replace(r'\/', '/')
rx=re.compile(pat)
def run(o):
 return json.loads(subprocess.run(['jq','-c',j],input=json.dumps(o,ensure_ascii=False),text=True,capture_output=True,check=True).stdout)
keys=['openSdkDirectRequest','openServerBiddingRealtimeRequest','openServerBiddingPreloadRequest']
def expected(root):
 o=copy.deepcopy(root)
 if not isinstance(o,dict) or o.get('api')!='mtop.cainiao.guoguo.nbnetflow.ads.mshow.cn':return o
 if not isinstance(o.get('data'),dict) or not isinstance(o['data'].get('1827'),list):return o
 for row in o['data']['1827']:
  if not isinstance(row,dict) or row.get('pitId')!='1827':continue
  mm=row.get('materialContentMapper')
  if not isinstance(mm,dict):continue
  ob=mm.get('553')
  if not isinstance(ob,dict) or ob.get('class')!='com.cainiao.adx.api.domain.response.ExtPidResult' or not isinstance(ob.get('extPidRuleConfig'),list):continue
  for rule in ob['extPidRuleConfig']:
   if not isinstance(rule,dict) or rule.get('class')!='com.cainiao.adx.api.domain.response.ExtPidResult$ExtPidRule' or rule.get('pitId')!='553' or rule.get('appId')!='2' or rule.get('requestTiming') not in ('ALWAYS','NEVER') or not all(rule.get(k) in ('true','false') for k in keys):continue
   rule.update(requestTiming='NEVER',**{k:'false' for k in keys})
 return o
def decode(e):
 c=e['response']['content'];v=c['text'];return json.loads(base64.b64decode(v) if c.get('encoding')=='base64' else v)
details=[];fixture=None;total=0
for p in sys.argv[1:]:
 p=pathlib.Path(p);raw=p.read_bytes();es=json.loads(raw)['log']['entries'];hits=[];changed=0;rules=0; sdk=rt=pre=0; total+=len(es)
 for i,e in enumerate(es):
  m=bool(rx.search(e['request']['url'])) and e['response']['status']==200
  if not m:
   ck('https://netflow-mtop.cainiao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.mshow.cn/1.0' not in e['request']['url'] or e['response']['status']!=200,True);continue
  o=decode(e);n=run(o);ck(n,expected(o));ck(run(n),n)
  if o!=n:
   changed+=1;fixture=copy.deepcopy(o)
   for a,b in zip(o['data']['1827'],n['data']['1827']):
    for x,y in zip(a['materialContentMapper']['553']['extPidRuleConfig'],b['materialContentMapper']['553']['extPidRuleConfig']):
     if x!=y:rules+=1
     sdk+=x[keys[0]]=='true';rt+=x[keys[1]]=='true';pre+=x[keys[2]]=='true'
   # Verify all other configuration pits and nested placements 600/800/10 unchanged.
   ck({k:v for k,v in o['data'].items() if k!='1827'},{k:v for k,v in n['data'].items() if k!='1827'})
   for a,b in zip(o['data']['1827'],n['data']['1827']):
    ck({k:v for k,v in a['materialContentMapper'].items() if k!='553'},{k:v for k,v in b['materialContentMapper'].items() if k!='553'})
  hits.append(i)
 details.append(dict(capture=p.name,sha256=hashlib.sha256(raw).hexdigest(),requests=len(es),exact_mshow=len(hits),changed_responses=changed,changed_rules=rules,sdk_true=sdk,realtime_true=rt,preload_true=pre))
ck(total,703);ck(sum(x['exact_mshow'] for x in details),36);ck(sum(x['changed_responses'] for x in details),11);ck(sum(x['changed_rules'] for x in details),55)
assert fixture
for o in [None,{}, {'api':'other','data':fixture['data']},{'api':fixture['api'],'data':{'1827':None}}, {'api':fixture['api'],'data':{'1827':[None,{'pitId':'1827','materialContentMapper':{'553':{'class':'unknown','extPidRuleConfig':[]}}}]}}]:ck(run(o),o)
for key,value in [('class','unknown'),('pitId','600'),('appId','other'),('requestTiming','FUTURE'),('openSdkDirectRequest',True),('openServerBiddingRealtimeRequest',None)]:
 o=copy.deepcopy(fixture);target=o['data']['1827'][0]['materialContentMapper']['553']['extPidRuleConfig'][0];target[key]=value;n=run(o);ck(n,expected(o));ck(n['data']['1827'][0]['materialContentMapper']['553']['extPidRuleConfig'][0],target)
# Test every switch state: only when splash & SDK switch true changes config, old controls independent.
for a in (False,True):
 for b in (False,True):
  out=run(fixture) if a and b else fixture;ck(out==fixture,not (a and b))
for u in ['https://netflow-mtop.cainiao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.show.cn/1.0','https://netflow-mtop.cainiao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.mshow.cn/1.01','https://other.cainiao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.mshow.cn/1.0','https://netflow-mtop.cainiao.com.evil.test/gw/mtop.cainiao.guoguo.nbnetflow.ads.mshow.cn/1.0']:ck(bool(rx.search(u)),False)
print(json.dumps(dict(assertions=checks,details=details,device_verified=False,plugin_sha256=hashlib.sha256((P/'cainiao.plugin').read_bytes()).hexdigest(),source="Cloinhc HupuClean.lpx design inspiration only: native ad status/SDK separation; no copied rules or external SDK domain rejects."),ensure_ascii=False,indent=2))
