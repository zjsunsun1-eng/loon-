"""Replay only already accessible promotion-display controls; no network I/O."""
import base64,collections,json,pathlib,re,subprocess,sys,urllib.parse
SAFE={('app-cdn.2q10.com','/app/idays/popups'):'page_popups',('idays-cdn.2q10.com','/app/idays/app_ad'):'app_ad'}
def replay(paths):
 c=collections.Counter()
 for f in paths:
  entries=json.loads(f.read_bytes())['log']['entries'];c['exchanges']+=len(entries)
  for x in entries:
   u=urllib.parse.urlsplit(x['request']['url']); route=SAFE.get((u.hostname,u.path)); r=x['response']
   if not route or u.scheme!='https' or u.netloc!=u.hostname or r.get('status')!=200: continue
   for o,l in [(r.get('_loonOriginal'),'original'),(r,'captured')]:
    d=o.get('content',{}) if isinstance(o,dict) else {}; t=d.get('text')
    if not isinstance(t,str) or not t or len(t)>1048576:continue
    try:
     if d.get('encoding')=='base64':t=base64.b64decode(t,validate=True).decode()
     elif d.get('encoding') is not None:break
     v=json.loads(t)
    except (ValueError,UnicodeError):break
    c[route+'_responses']+=1;c['source_'+l]+=1
    if route=='page_popups':
     if not isinstance(v,dict) or not isinstance(v.get('page_popups'),list) or v['page_popups']:
      c['unknown_or_nonempty']+=1;break
     expr='.page_popups = []'
    else:
     if v is not False:c['unknown_or_nonempty']+=1;break
     expr='false'
    # Frozen legacy jq on empty/false controls only, candidate is untouched without evidence.
    z=subprocess.run(['jq','-c',expr],input=t,text=True,capture_output=True,timeout=4,check=True)
    assert json.dumps(json.loads(z.stdout),sort_keys=True)==json.dumps(v,sort_keys=True)
    c['scoped_noop_controls']+=1
    break
 return {'archives':len(paths),'results':dict(c)}
if __name__=='__main__':
 if len(sys.argv)<2:sys.exit('Supply owned local target HARs only.')
 print(json.dumps(replay(list(map(pathlib.Path,sys.argv[1:]))),indent=2))
