import json,subprocess,itertools,copy,re
from pathlib import Path
import sys
i=json.loads(Path(sys.argv[2]).read_text()); p=Path(sys.argv[1]).read_text(); prev=i['prior']; fresh=i['newer']
names=['vip','wallet','activity','share_earn']
r={}
for l in p.splitlines():
 m=re.match(r'response if \$\{cainiao_profile_(\w+)\} == true.*?response\.json\.jq\((".*")\)$',l)
 if m and m[1] in names:r[m[1]]=json.loads(m[2])
assert set(r)==set(names)
n=0
def check(x):
 global n
 assert x
 n+=1
def jq(s,body):
 a=subprocess.run(['jq','-c',s],input=json.dumps(body,ensure_ascii=False),text=True,capture_output=True,check=True)
 return json.loads(a.stdout)
def run(body,on):
 for x in names:
  if x in on:body=jq(r[x],body)
 return body
for raw in [prev,fresh]:
 for mask in itertools.product([False,True],repeat=4):
  on={x for x,v in zip(names,mask)if v}
  out=run(raw,on); exp=copy.deepcopy(raw)
  for s,ks in [('vip',['vip','banner']),('wallet',['wallet']),('activity',['activity'])]:
   if s in on:
    for k in ks: exp['data']['data'][k]=None
  if 'share_earn' in on:exp['data']['data']['packageArea']['data'].pop('packageArea-share',None)
  check(out==exp)
  check(run(out,on)==out)
  cache={**prev['data']['data'],**out['data']['data']}
  for s,ks in [('vip',['vip','banner']),('wallet',['wallet']),('activity',['activity'])]:
   if s in on:
    for k in ks:check(cache[k] is None)
  check(cache['header']==out['data']['data']['header'])
  check(cache['order']==out['data']['data']['order'])
  check(cache['asset']==out['data']['data']['asset'])
  check('packageArea-report' in cache['packageArea']['data'])
for malformed in [{}, {'api':'unrelated','data':{'data':{'vip':{'normal':1}}}}, {'api':prev['api'],'data':{'data':[]}}, {'api':prev['api'],'data':{'data':None}}, 'text']:
 check(run(malformed,names)==malformed)
print(f'{n} cache-merge / jq assertions passed (2 representative payloads, 16 switch combinations each)')
