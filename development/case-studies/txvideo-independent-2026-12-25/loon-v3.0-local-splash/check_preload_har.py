import json,base64,gzip,zlib,glob,collections,hashlib
from urllib.parse import urlsplit
keys=[b'iqad_video_preload_pre_ad_enable',b'iqad_video_quick_play_preload_enable',b'iqad_video_preload_order_valid_time_by_second',b'iqad_splash_enable_ui10_clear_cache_orders',b'iqad_video_start_preload_time_by_second_end_of_the_video']
def variants(c):
 t=c.get('text','')
 if not isinstance(t,str):return
 raw=t.encode();yield raw
 if c.get('encoding')=='base64' or c.get('_encoding')=='base64':
  try:raw=base64.b64decode(t,validate=False);yield raw
  except Exception:return
 elif len(t)>4 and len(t)%4==0:
  try:raw=base64.b64decode(t,validate=True);yield raw
  except Exception:pass
 if raw[:2]==b'\x1f\x8b':
  try:yield gzip.decompress(raw)
  except Exception:pass
 elif raw[:1]==b'x':
  try:yield zlib.decompress(raw)
  except Exception:pass
for f in sorted(glob.glob('har-check/*.har')):
 j=json.load(open(f));es=j['log']['entries'];h=collections.Counter();m=collections.defaultdict(list);cfg=[];body_count=0
 for i,e in enumerate(es):
  u=urlsplit(e['request']['url']);host=u.hostname or ''
  if host.endswith('qq.com'):
   h[host]+=1
  if ('config.ab.qq.com' in host or 'rdelivery.qq.com' in host):
   cfg.append((i,host,u.path,e.get('response',{}).get('status'),e.get('response',{}).get('content',{}).get('size')))
  for side,c in [('request',e['request'].get('postData',{})),('response',e['response'].get('content',{}))]:
   body_count+=bool(c.get('text'))
   for blob in variants(c):
    for k in keys:
     if k in blob and (i,host,side) not in m[k.decode()]:m[k.decode()].append((i,host,side))
 print(f,'entries',len(es),'bodies',body_count,'key_hits',dict(m),'config_requests',cfg,'iacc rec',h['iacc.rec.qq.com'])
