"""Reads metadata and only a bounded reply header on the existing exact marketing script route.
Never prints URLs, unknown method names, bodies, or identifiers.
"""
import json, pathlib, sys, urllib.parse, collections, re, base64
TARGET = {b'getMarketingPromotionCardV4':'banner', b'getMarketingPromotionActivityListV3':'badge-list', b'getMarketingPromotionActivityEntry':'badge-entry'}
def scan(path):
 data=json.loads(path.read_bytes()); e=data['log']['entries']; n=collections.Counter()
 for item in e:
  q=item.get('request',{}); r=item.get('response',{}); u=urllib.parse.urlsplit(q.get('url',''))
  if u.hostname != 'app.yinxiang.com': continue
  n['host']+=1
  if u.scheme!='https' or u.netloc.lower() != 'app.yinxiang.com' or u.path.lower()!='/edam/user' or q.get('method')!='POST' or r.get('status')!=200:
   n['outside_route']+=1
   continue
  n['route']+=1
  for label, h in [('original',r.get('_loonOriginal')),('captured',r)]:
   c=h.get('content',{}) if isinstance(h,dict) else {}
   t=c.get('text'); enc=c.get('encoding')
   if not isinstance(t,str) or not t: continue
   try:
    if enc=='base64': head=base64.b64decode(t[:192],validate=True)
    else: n['unusable_header_'+label]+=1;break
    if len(head)<13 or head[:4]!=b'\x80\x01\x00\x02':
     n['unusable_header_'+label]+=1;break
    l=int.from_bytes(head[4:8],'big')
    if not 0<l<=128 or len(head)<12+l: n['unusable_header_'+label]+=1;break
    method=TARGET.get(head[8:8+l])
    if method is None:n['other_method_'+label]+=1;break
    n[method+'_'+label]+=1
    yield (method,label,None,t)
    break
   except ValueError: n['unusable_header_'+label]+=1;break
  else:n['missing_body']+=1
 yield (None,None,len(e),dict(n))
if __name__=='__main__':
 for f in sorted(pathlib.Path(sys.argv[1]).glob('*.har')):
  for k,_,n,c in scan(f):
   if k is None: print(f.name,n,c)
