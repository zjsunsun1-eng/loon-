"""Opt-in local archive metadata reader. Does not access content or write capture data."""
import collections,json,pathlib,re,sys,urllib.parse
LIMIT=40*1024*1024
hupu=re.compile(r"/[0-9]+/[0-9.]+/topics/getTopicThreads\Z")
def audit(wfile,hfile):
 out={}
 for path,key in [(wfile,'weibo'),(hfile,'hupu')]:
  if path.stat().st_size>LIMIT:raise ValueError('archive exceeds local budget')
  e=json.loads(path.read_bytes())['log']['entries'];n=collections.Counter(total_exchanges=len(e))
  for x in e:
   req=x.get('request',{});u=urllib.parse.urlsplit(req.get('url',''));res=x.get('response',{})
   if u.scheme!='https':continue
   if key=='weibo':
    if not (u.hostname=='api.weibo.cn' and u.path=='/2/statuses/container_detail' and req.get('method')=='POST' and res.get('status')==200): continue
   else:
    if not (u.hostname=='bbs.mobileapi.hupu.com' and hupu.fullmatch(u.path)):continue
    q=urllib.parse.parse_qs(u.query,max_num_fields=120)
    if q.get('topic_id')!=['177'] or q.get('page')!=['1'] or q.get('tab_type')!=['2']:continue
   n['target']+=1;n['http200']+=(res.get('status')==200)
   m=x.get('_loon') or res.get('_loon') or {}
   if not isinstance(m,dict):continue
   wr=m.get('rewrite');sc=m.get('script')
   if isinstance(wr,list) and wr:
    n['rewrite_nonempty']+=1
    n['hot_label_in_rewrite']+=any('热搜' in json.dumps(z,ensure_ascii=False) or 'top_searching' in json.dumps(z,ensure_ascii=False) for z in wr)
   if isinstance(sc,list):
    n['script_empty' if not sc else 'script_nonempty']+=1
   if m.get('modifiedResponse') is True:n['modified_flag']+=1
  out[key]=dict(n)
 return out
if __name__=='__main__':
 try:
  if len(sys.argv)!=3:raise ValueError('supply two authorized local archives')
  print(json.dumps(audit(*[pathlib.Path(s) for s in sys.argv[1:]]),indent=2))
 except (ValueError,TypeError,OSError,KeyError):
  sys.exit('Unusable scoped archive; metadata not emitted.')
