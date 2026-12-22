import json, pathlib, urllib.parse, base64, collections, hashlib
NAMES={'1188_1796995927915.har':'2026-12-11 21:33:20','1189_1796996079290.har':'2026-12-11 21:37:12','1306_1797239088276.har':'2026-12-14 17:07:13','1209_1797035914461.har':'2026-12-12 08:39:44','1322_1797311272795.har':'2026-12-15 13:09:13'}
NAMES.update({'1210_1797036096411.har':'2026-12-12 08:44:24','1308_1797239518208.har':'2026-12-14 17:15:10','1291_1797232352847.har':'2026-12-14 15:13:51','1302_1797235744352.har':'2026-12-14 16:09:56'})
NAMES.update({'1152_1796973886355.har':'2026-12-11 15:26:46','1151_1796973750769.har':'2026-12-11 15:22:54'})
def shape(x):
 if isinstance(x,list):return {'kind':'array','count':len(x),'item_types':dict(collections.Counter(type(y).__name__ for y in x))}
 if isinstance(x,dict):return {'kind':'object'}
 return {'kind':type(x).__name__}
def dig(x,*keys):
 for k in keys:
  if not isinstance(x,dict) or k not in x:return None
  x=x[k]
 return x
def redact_shape(obj,route):
 if route=='recommend':
  result=dig(obj,'result')
  if not isinstance(result,dict):return {'result':shape(result)}
  return {k:shape(result[k]) if k in result else {'kind':'missing'} for k in ('ad_flow','ad_poster','ad_inside_pop','data','list','items','threads')}
 if route=='nav':
  result=dig(obj,'result')
  cs=dig(result,'components')
  out={'page':dig(result,'adPageId') if dig(result,'adPageId') in ('nba.news','football.fifa.news') else 'other','components':shape(cs),'match':[]}
  if isinstance(cs,list):
   for a in cs:
    if isinstance(a,dict) and a.get('code')=='match':
     e=dig(a,'data','eventInfo')
     rows=[]
     if isinstance(e,list):
      for x in e:
       if isinstance(x,dict):
        # only evidence attributes, no URL, no item IDs/text
        j=x.get('jumpLink')
        rows.append({'fields':sorted(k for k in x if k in ('jumpLink','title','type','isAd','is_ad','adId','adPageId','label','id','code','matchId','eventType','adTag')),'jump_class':'candidate-substring' if isinstance(j,str) and ('activity-static' in j or 'shaper' in j) else ('other' if isinstance(j,str) else 'missing-or-nonstring')})
       else: rows.append({'kind':type(x).__name__})
     out['match'].append({'eventInfo':shape(e),'row_indicators':rows})
  return out
 if route=='live-tabs':
  cats=dig(obj,'result','categoryList');default=dig(obj,'result','defaultCategoryId')
  return {'list':shape(cats),'default_present':isinstance(cats,list) and any(isinstance(x,dict) and x.get('categoryId')==default for x in cats),'known_removal_id_count':sum(isinstance(x,dict) and (x.get('categoryId') in ('live_lottery','live_insight','live_odds','live_game') or str(x.get('categoryId','')).startswith('live_custom_')) for x in cats) if isinstance(cats,list) else None}
 if route=='wet':
  return {'ad_flow':shape(dig(obj,'data','ad_flow')),'data':shape(dig(obj,'data'))}
 return {}
def classify(u):
 host=u.hostname;path=u.path.rstrip('/')
 if host=='bbs.mobileapi.hupu.com' and path.endswith('/bbsallapi/recommend/v2/getRecommendList'):return 'recommend'
 if host=='games.mobileapi.hupu.com' and path.endswith('/bplbffapi/device/v1/nav/content'):return 'nav'
 if host=='match-api.hupu.com' and path.endswith('/matchallapi/liveTabList'):return 'live-tabs'
 if host=='goblin.hupu.com' and path.endswith('/reward-free-ad/popup'):return 'reward-metadata-only'
 if host=='bbs.mobileapi.hupu.com' and path.endswith('/topics/getTopicThreads') and urllib.parse.parse_qs(u.query).get('topic_id')==['177']:return 'wet'
 return None
out=[]
for name,upload in NAMES.items():
 p=pathlib.Path('raw')/name; b=p.read_bytes(); doc=json.loads(b); entries=doc['log']['entries']
 n=0; obs=[]
 for x in entries:
  try:u=urllib.parse.urlsplit(x['request']['url'])
  except:continue
  if u.hostname and (u.hostname=='hupu.com' or u.hostname.endswith('.hupu.com')):n+=1
  route=classify(u)
  if not route:continue
  res=x.get('response',{}); content=res.get('content',{});rec={'route':route,'status':res.get('status'),'method':x['request'].get('method'),'mime':str(content.get('mimeType','')).split(';')[0],'body_size_reported':content.get('size')}
  if route!='reward-metadata-only' and isinstance(content.get('text'),str):
   try:
    rt=base64.b64decode(content['text'],validate=True).decode('utf-8') if content.get('encoding')=='base64' else content['text']
    d=json.loads(rt)
    rec['json']=True;rec['shape']=redact_shape(d,route);rec['utf8_bytes']=len(rt.encode())
   except Exception as e:rec['json']=False;rec['parse_error_type']=type(e).__name__
  obs.append(rec)
 out.append({'file':name,'uploaded_at_beijing':upload,'bytes':len(b),'entries':len(entries),'hupu_requests':n,'target_counts':dict(collections.Counter(x['route'] for x in obs)),'observations':obs})
print(json.dumps({'scope':'read-only private originals, public display routes only; no request/response raw, IDs, arbitrary URLs, account, entitlement or cookies archived','files':out},ensure_ascii=False,indent=2))
