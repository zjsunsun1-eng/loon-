import base64,copy,json,pathlib,re,sys
# Diagnostic only: no new shipping rules. Review three candidate response shapes.
pattern=re.compile(r'^https://netflow-mtop\.cainiao\.com/gw/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.show\.cn/1\.0(?:\?|$)')
out=[]
for arg in sys.argv[1:]:
 p=pathlib.Path(arg); es=json.loads(p.read_bytes())['log']['entries']; matches=[]; rejected=[]
 for i,e in enumerate(es):
  q=e['request']; h={v['name'].lower():v['value'] for v in q['headers']}
  if not pattern.search(q['url']):continue
  is_target=q['method']=='POST' and h.get('nbnetflow-pit')=='553'
  if not is_target:rejected.append(i);continue
  c=e['response']['content'];s=c.get('text','')
  try:o=json.loads(base64.b64decode(s) if c.get('encoding')=='base64' else s)
  except: o={}
  entries=o.get('data',{}).get('result',[])
  if o.get('api')!='mtop.cainiao.guoguo.nbnetflow.ads.show.cn' or not isinstance(entries,list):
   matches.append({'entry':i,'http':e['response']['status'],'protocol_json':False});continue
  def cache(x):return x.get('pitId')=='553' and x.get('materialContentMapper',{}).get('adxContentTag')=='invalid_preloaded_ads'
  def forbid(x):return x.get('pitId')=='553' and 'forbidSplashAdInfo' in x.get('materialContentMapper',{})
  # Variant A retains native control rows; sets real forbid if present. V3 synthesis not replicated here.
  A=[copy.deepcopy(x) for x in entries if cache(x) or forbid(x)]
  for x in A:
   if forbid(x):x['materialContentMapper']['forbidSplashAdInfo']['forbid']='true'
  # B removes forbid-only rows, preserving all dynamic cache invalidation rows.
  B=[copy.deepcopy(x) for x in entries if cache(x)]
  # C fixed complete success/empty response, only structurally corresponding to the genuine observed no-ad envelope.
  C={'api':o['api'],'data':{'result':[]},'ret':o.get('ret'),'v':o.get('v')}
  assert [x for x in A if cache(x)]==B
  assert C['data']['result']==[]
  matches.append({'entry':i,'http':e['response']['status'],'time_ms':e['time'],'original_rows':len(entries),'A_cache_and_native_forbid':len(A),'B_cache_only':len(B),'C_fixed_empty':0,'C_drops_dynamic_cache_rows':len(B),'C_drops_native_forbid':sum(forbid(x) for x in entries)})
 out.append({'capture':p.name,'total_requests':len(es),'target_post_553':len(matches),'non_target_show_preserved':len(rejected),'matched':matches})
print(json.dumps({'status':'offline_shapes_only_no_mock_deployed','notes':'A/B/C separate variables; B cannot preserve a forbid row and simultaneously make the full result array empty; C bypasses dynamic cache control and is not assumed safe across all modes. V4 only changes 1827 upstream SDK controls.', 'captures':out},ensure_ascii=False,indent=2))
