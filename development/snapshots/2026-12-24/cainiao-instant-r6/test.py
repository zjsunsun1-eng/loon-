import pathlib, json, re, hashlib,sys,base64,itertools,subprocess
P=pathlib.Path(__file__).parent
a=(P/'previous.plugin').read_text().splitlines();b=(P/'cainiao.plugin').read_text().splitlines()
sw=next(l for l in b if l.startswith('cainiao_splash_instant_mock ='))
rule=next(l for l in b if 'response.body.mock' in l)
N=0
def ck(x,y):
 global N
 assert x==y,(str(x)[:300],str(y)[:300]); N+=1
ck([l for l in a if l.strip() and not l.startswith('#!date=')],[l for l in b if l.strip() and not l.startswith('#!date=') and l not in [sw,rule]])
ck(len([l for l in b if ' = switch,' in l]),18);ck(len([l for l in b if l.startswith(('request if ','response if '))]),24)
ck('[Script]' in b,False)
ck('request.body' in rule,False);ck('request.header.set' in rule,False);ck('response.status' in rule,False)
ck('response.header[' in rule,False);ck('Content-Type' in rule,False)
m=re.search(r' ~= /(.*?)/ then response.body.mock\("json", `(.*?)`, 200\)',rule)
assert m
rx=re.compile(m[1].replace(r'\/', '/'));body=json.loads(m[2]);ck(body,json.loads((P/'mock.json').read_text()))
ck(body,{"api":"mtop.cainiao.guoguo.nbnetflow.ads.show.cn","data":{"result":[]},"ret":["SUCCESS::调用成功"],"v":"1.0"})
def match(url,method,headers,master=True,warm=True,mock=True):
 h={k.lower():v for k,v in headers.items()}
 return bool(master and warm and mock and method=='POST' and h.get('nbnetflow-pit')=='553' and rx.search(url))
details=[];total=0;targets=0;native_controls=0;latest_empty=None
for f in sys.argv[1:]:
 p=pathlib.Path(f);raw=p.read_bytes();es=json.loads(raw)['log']['entries'];total+=len(es);hits=[];non_target=[]
 for i,e in enumerate(es):
  q=e['request'];h={x['name'].lower():x['value'] for x in q['headers']}
  expected=q['url'].split('?')[0]=='https://netflow-mtop.cainiao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.show.cn/1.0' and q['method']=='POST' and h.get('nbnetflow-pit')=='553'
  ck(match(q['url'],q['method'],h),expected)
  if not expected:
   if 'nbnetflow.ads.show.cn' in q['url'] and 'mshow.cn' not in q['url']:non_target.append(i)
   continue
  targets+=1; c=e['response']['content'];rs=None;equal=False;cache=False
  try:
   o=json.loads(base64.b64decode(c['text']) if c.get('encoding')=='base64' else c['text'])
   rs=o['data']['result'];equal=o==body
   cache=any(z.get('materialContentMapper',{}).get('adxContentTag')=='invalid_preloaded_ads' for z in rs if isinstance(z,dict))
  except Exception: pass
  native_controls+=cache
  hits.append(dict(entry=i,http=e['response']['status'],observed_ms=e['time'],original_rows=len(rs) if isinstance(rs,list) else None,has_dynamic_cache_row=cache,original_exact_empty=equal))
  if p.name.startswith('1423') and i==47:latest_empty=o
 details.append(dict(capture=p.name,sha256=hashlib.sha256(raw).hexdigest(),requests=len(es),matched=hits,non_target_show_preserved=non_target))
ck(total,794);ck(targets,20);ck(latest_empty,body)
last=details[-1];ck([x['entry'] for x in last['matched']],[37,47,85]);ck([x['original_rows'] for x in last['matched']],[2,0,2])
url='https://netflow-mtop.cainiao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.show.cn/1.0?x=1'
for comb in itertools.product((False,True),repeat=3):ck(match(url,'POST',{'NbNetflow-Pit':'553'},*comb),all(comb))
for bad in ('GET','PUT','HEAD'):ck(match(url,bad,{'nbnetflow-pit':'553'}),False)
for h in ({},{'nbnetflow-pit':'1028'},{'nbnetflow-pit':'2117'},{'nbnetflow-pit':'5530'},{'nbnetflow-pit':'553,1028'}):ck(match(url,'POST',h),False)
for bad in [url.replace('show.cn','mshow.cn'),url.replace('netflow-mtop.cainiao.com','evil.netflow-mtop.cainiao.com'),url.replace('1.0?','1.01?'),url.replace('1.0?','1.0/extra?'),url.replace('https:','http:')]:ck(match(bad,'POST',{'nbnetflow-pit':'553'}),False)
# The old jq branches cannot introduce records into actual empty response.
for l in a:
 if 'nbnetflow\\.ads\\.show\\.cn' in l and 'response.json.jq(' in l:
  j=json.loads(l.split('response.json.jq(',1)[1][:-1]);r=subprocess.run(['jq','-c',j],input=json.dumps(body),text=True,capture_output=True,check=True);ck(json.loads(r.stdout),body)
print(json.dumps(dict(assertions=N,requests=total,exact_matches=targets,observed_dynamic_cache_rows= native_controls,device_verified=False,latest_fixture='1423 entry 47',captures=details,plugin_sha256=hashlib.sha256((P/'cainiao.plugin').read_bytes()).hexdigest(),caution='Static response does not carry server dynamic cache invalidation; diagnostic only, switch off restores V5; actual native parser/on-device behavior not tested.'),ensure_ascii=False,indent=2))
