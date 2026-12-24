import json,pathlib,urllib.parse as u,base64,hashlib,re,sys,statistics
target=re.compile(r'^/\d+/[\d.]+/interfaceAd/getOther/v3$')
other=re.compile(r'^/\d+/[\d.]+/interfaceAd/getOther/')
mock={"ad_code":-41,"show_type":0,"ads":[]}
fallback={"request_id":"","ad_code":1,"ads":[],"stage_timestamp_map":{}}
def read(f):
 p=pathlib.Path(f);b=p.read_bytes();entries=json.loads(b)['log']['entries'];hits=[];others=0;allget=0;wet=0;otherhost=0
 for i,e in enumerate(entries):
  q=e['request'];url=u.urlsplit(q['url']);qs=u.parse_qs(url.query,keep_blank_values=True)
  if url.hostname=='bbs.mobileapi.hupu.com' and url.path.endswith('/topics/getTopicThreads') and qs.get('topic_id')==['177']:wet+=1
  if url.hostname!='goblin.hupu.com' or not other.match(url.path):continue
  allget+=1
  if not (target.fullmatch(url.path) and url.scheme=='https' and q['method']=='POST' and qs.get('pid')==['999']):others+=1;continue
  c=e['response']['content']
  try:
   t=c.get('text','');o=json.loads(base64.b64decode(t) if c.get('encoding')=='base64' else t)
  except:o=None
  hits.append(dict(index=i,method=q['method'],pid='999',status=e['response']['status'],time_ms=e['time'],matches_global_mock=o==mock,matches_exact_fallback=o==fallback,body_keys=list(o) if isinstance(o,dict) else [],timing={k:v for k,v in e.get('timings',{}).items() if k in ('blocked','dns','connect','ssl','send','wait','receive')}))
 return dict(file=p.name,sha256=hashlib.sha256(b).hexdigest(),bytes=len(b),requests=len(entries),exact_999=hits,other_getOther=others,wet_177_lists=wet,http415=sum(e['response']['status']==415 for e in entries))
out=[read(f) for f in sys.argv[1:]]
hits=[h for o in out for h in o['exact_999']]
print(json.dumps(dict(captures=out,total_requests=sum(o['requests'] for o in out),exact_999=len(hits),other_getOther=sum(o['other_getOther'] for o in out),wet_177_lists=sum(o['wet_177_lists'] for o in out),all_global_mock=sum(h['matches_global_mock'] for h in hits),exact_fallback=sum(h['matches_exact_fallback'] for h in hits),confirmed_unmodified_server_responses=0,observed_ms=[h['time_ms'] for h in hits],decision='no production change; request matched and original current warm-start HAR; timing does not demonstrate upstream wait under mock'),ensure_ascii=False,indent=2))
