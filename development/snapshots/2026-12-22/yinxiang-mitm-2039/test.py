import json,re,subprocess,copy
from pathlib import Path
base=Path('rollback.plugin').read_text(); cand=Path('candidate.plugin').read_text()
assert base.split('[Argument]')[1].split('[Rewrite]')[0]==cand.split('[Argument]')[1].split('[Rewrite]')[0]
assert base.split('[Rewrite]')[1].split('[Script]')[0]==cand.split('[Rewrite]')[1].split('[Script]')[0]
assert base.split('[Script]')[1].split('[Mitm]')[0]==cand.split('[Script]')[1].split('[Mitm]')[0]
assert base.replace('#!date=2026-12-22 19:44','#!date=2026-12-22 20:39').replace('hostname = app.yinxiang.com\n','hostname = app.yinxiang.com, config.app.yinxiang.com\n')==cand
line=cand.split('[Rewrite]\n')[1].splitlines()[0]
expr=json.loads(line.split('response.json.jq(')[1][:-1])
def run(x):
 r=subprocess.run(['jq','-c',expr],input=json.dumps(x,ensure_ascii=False),text=True,capture_output=True,check=True)
 return json.loads(r.stdout)
public=json.loads(Path('public-config.json').read_bytes())
out=run(public);keys={'homepage_topbar','home_promotion_for_eight_years'}
assert set(public)==set(out)
assert {k for k in public if public[k]!=out[k]}==keys
assert all(out[k]=='{}' for k in keys)
assert run(out)==out
sample=json.loads(public['homepage_topbar'])
def pack(v):return json.dumps(v,ensure_ascii=False,separators=(',',':'))
# synthetic independent varied campaign URLs preserving display identity
count=0
for campaign in ('20270101','other-season','future_42'):
 s=copy.deepcopy(sample)
 for sz,v in s['icon'].items():
  for k in v:v[k]='https://cdn.yinxiang.com/market/'+campaign+'/top/'+k+sz+'.png'
 v=pack(s)
 for k in keys:
  x={k:v,'other':'unchanged','show_knowledge_graph':'true','member':'false'}
  assert run(x)=={**x,k:'{}'};count+=1
  for mutation in ('bad','missing','host','wrong','type','unknown'):
   t=copy.deepcopy(s)
   if mutation=='bad':vv='{bad'
   else:
    if mutation=='missing':del t['icon']['3x']
    elif mutation=='host':t['icon']['2x']['dark']='https://other.example/market/ad/top/a.png'
    elif mutation=='wrong':t['icon']['2x']['dark']='https://cdn.yinxiang.com/market/ad/other/a.png'
    elif mutation=='type':t['activity_type']='0'
    elif mutation=='unknown':t['url']=None
    vv=pack(t)
   y={**x,k:vv}
   assert run(y)==y;count+=1
  y={**x,'float':12345678901234567890}
  assert run(y)==y;count+=1
for x in (None,True,False,0,[],['a'],{}, {'homepage_topbar':'{}'},{'homepage_topbar':[]},{'homepage_topbar':'null'}):
 assert run(x)==x;count+=1
# validate route and method/switch boundary independently
r=re.search(r'~= /(.*?)/ &&',line).group(1).replace(r'\/','/')
urls=['https://config.app.yinxiang.com/configfiles/json/com.yinxiang.ios/default/YXFrontEnd.mobile.common','https://config.app.yinxiang.com/configfiles/json/com.yinxiang.ios/default/YXFrontEnd.mobile.common?x=1','https://config.app.yinxiang.com/configfiles/json/com.yinxiang.ios/default/application','https://app.yinxiang.com/edam/user','https://config.app.yinxiang.com.evil.example/configfiles/json/com.yinxiang.ios/default/YXFrontEnd.mobile.common']
for i,u in enumerate(urls):
 assert bool(re.fullmatch(r,u))==(i<2);count+=1
assert '${hide_banner} == true' in line and '${request.method} == "GET"' in line and '${response.status} == 200' in line
assert 'hostname = app.yinxiang.com, config.app.yinxiang.com\n' in cand
print('public config replay changed 2 keys, protected',len(public)-2,'; synthetic groups',count,'; existing switches and script unchanged; one exact MITM hostname added')
