import json,urllib.request,urllib.parse,hashlib,concurrent.futures,sys,time
files=json.load(open('files.json'));after=sys.argv[1]=='after'
if after:
 for f in files:
  if f['path']=='src/hupu.plugin':f['uid']=hashlib.sha1(open('hupu.plugin','rb').read()).hexdigest()
def f(x):
 p=x['path'][4:];u='https://loon-sunsun.vercel.app/'+urllib.parse.quote(p,safe='/')+'?verify='+str(int(time.time()))
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=20) as r:b=r.read();code=r.status
  sha=hashlib.sha1(b).hexdigest();return dict(path=x['path'],uid=x['uid'],actual=sha,size=len(b),http=code,ok=sha==x['uid'] and code==200)
 except Exception as e:return dict(path=x['path'],ok=False,error=str(e))
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex: a=list(ex.map(f,files))
json.dump(a,open(sys.argv[1]+'-assets.json','w'),ensure_ascii=False,indent=2)
print('verified',sum(x['ok'] for x in a),'/',len(a));print([x for x in a if not x['ok']]);assert all(x['ok'] for x in a)
