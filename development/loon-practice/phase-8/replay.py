"""Read selected authorized local HARs offline. Emits counters only, never request URLs or bodies."""
import base64, collections, itertools, json, pathlib, re, sys, urllib.parse
import lab
FEED='/api/topmenu/getfeeds'
GRADE='/api/newsgrade/getnewsgrade'
FOOT='/ithome/money/acd.json'
OBJ=dict
def body(response):
 c=response.get('content',{})
 s=c.get('text')
 if not isinstance(s,str):return None
 try:
  if c.get('encoding')=='base64':return base64.b64decode(s,validate=True).decode('utf8')
  return s if not c.get('encoding') else None
 except (UnicodeError,ValueError):return None
def tags(row):
 content=row.get('feedContent') if isinstance(row,OBJ) else None
 raw=content.get('smallTags') if isinstance(content,OBJ) else None
 if not isinstance(raw,list):return ()
 return tuple(t['text'] for t in raw if isinstance(t,OBJ) and isinstance(t.get('text'),str))
def tags_hb(row):
 return isinstance(row,OBJ) and row.get('feedType')==10023 and isinstance(row.get('feedContent'),OBJ) and row['feedContent'].get('templateName')=='hongbao'
def expected(rows, hb, ads):
 keep=[]
 for row in rows:
  t=tags(row)
  if '置顶' in t or '推荐' in t or not ((hb and tags_hb(row)) or (ads and '广告' in t)):keep.append(row)
 return keep or rows
def expectsame(a,b):
 assert lab.canon(a)==lab.canon(b)
def replay(files):
 ex=lab.frozen(); c=collections.Counter(); origins=collections.Counter(); boundaries=collections.Counter()
 for f in files:
  entries=json.loads(f.read_bytes())['log']['entries']; c['exchanges']+=len(entries)
  for entry in entries:
   url=entry['request']['url']; u=urllib.parse.urlsplit(url); path=u.path.casefold(); host=u.hostname
   if host not in ('napi.ithome.com','dat.ruanmei.com'):continue
   rsp=entry['response']; status=rsp.get('status')
   if host=='dat.ruanmei.com':
    if path==FOOT and u.scheme=='https': c['footerExchanges']+=1
    continue
   if path not in (FEED,GRADE):
    family='article' if re.fullmatch(r'/api/news/getlastdetail/[0-9]+/[0-9]+',path) else 'related' if re.fullmatch(r'/api/news/getrelatednews/[0-9]+',path) else 'live' if path=='/api/douyin/getliveinfo' else None
    if family is None:continue
   else:family='feed' if path==FEED else 'grade'
   s=body(rsp.get('_loonOriginal') or {}); original=s is not None
   if not original:s=body(rsp)
   if s is None: c['missing_'+family]+=1;continue
   origins[family+('_original' if original else '_captured')]+=1
   if family in ('article','related','live'):
    for values in itertools.product((False,True),repeat=5):
     assert lab.candidate(s,url,status,dict(zip(lab.KEYS,values)))==s
     boundaries[family]+=1
    continue
   if status!=200:continue
   data=lab.decode(s)
   if family=='grade':
    assert isinstance(data,dict)
    transformed=lab.decode(lab.wire(ex['removeGrade'],s))
    expectsame(transformed,dict(data,success=False,data=None))
    assert lab.candidate(s,url,status,dict.fromkeys(lab.KEYS,True))==s
    c['gradeChecks']+=1;continue
   rows=data['data']['list']; assert isinstance(rows,list)
   c['feedRows']+=len(rows)
   c['feedWithImageField']+=sum(bool(isinstance(row.get('feedContent'),dict) and any(k in row['feedContent'] for k in ('images','image','imageList','thumbnail','pic','img','imgUrl'))) for row in rows if isinstance(row,dict))
   c['feedAdTags']+=sum('广告' in tags(r) for r in rows)
   c['feedPinnedTags']+=sum('置顶' in tags(r) for r in rows)
   c['feedFocus']+=sum(isinstance(r,dict) and r.get('feedType')==10002 for r in rows)
   c['feedHongbao']+=sum(tags_hb(r) for r in rows)
   c['mixedEditorialAd']+=sum('广告' in tags(r) and ('置顶' in tags(r) or '推荐' in tags(r)) for r in rows)
   for mask in itertools.product((False,True),repeat=5):
    opts=dict(zip(lab.KEYS,mask)); out=lab.candidate(s,url,status,opts)
    target=expected(rows,opts['removeHongbao'],opts['removeAds'])
    expectsame(lab.decode(out),dict(data,data=dict(data['data'],list=target)))
    if len(target)==len(rows):assert out==s;c['byteExactNoop']+=1
    assert lab.candidate(out,url,status,opts)==out
    c['feedChecks']+=1;c['idempotentChecks']+=1
    stable_opts=dict(opts,removePinned=False,removeFocus=False)
    old=lab.decode(lab.baseline(ex,s,stable_opts))
    if lab.canon(old)==lab.canon(lab.decode(out)):c['stablePolicyAligned']+=1
    else:c['stablePolicyDivergence']+=1
    if all(mask):
     full=lab.decode(lab.baseline(ex,s,opts))
     c['frozenDefaultRemoved']+=len(rows)-len(full['data']['list'])
     c['candidateAllOnRemoved']+=len(rows)-len(target)
 return {'results':dict(c),'harBodies':dict(origins),'crossRouteByteExact':dict(boundaries),'archives':len(files)}
if __name__=='__main__':
 if len(sys.argv)<2:sys.exit('Supply authorized local .har file paths; no uploads.')
 print(json.dumps(replay([pathlib.Path(x) for x in sys.argv[1:]]),indent=2))
