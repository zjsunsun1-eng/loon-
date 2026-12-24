import json,subprocess,itertools,copy
from pathlib import Path
root=Path(__file__).parent
old=(root/'formal.plugin').read_text()
s=(root/'hupu-hot-start-test.plugin').read_text()
def rule(s,sw):
 return next(l for l in s.splitlines() if l.startswith('response if ') and '${'+sw+'}' in l and 'nav\\/detail' in l)
def jq_of(s):
 return json.loads(s.split('response.json.jq(',1)[1][:-1])
line=rule(s,'home_christmas_tab')
assert line==rule(old,'home_christmas_tab')
assert 'home_christmas_tab = switch,true,' in s
rows=json.loads((root/'christmas-evidence.json').read_text())['nav']['navs']
def run(f,x):
 return json.loads(subprocess.run(['jq','-c',f],input=json.dumps(x,ensure_ascii=False),text=True,capture_output=True,check=True).stdout)
def obj(rows):
 return {'result':{'topNav':{'navs':rows,'navVersion':123,'navConfig':{'preserve':True}},'untouched':'yes'},'other':{'sentinel':22}}
def not_xmas(r):
 return not(r.get('en')=='gamexmas' and r.get('name')=='圣诞大战')
expected=[r for r in rows if not_xmas(r)]
assert len(rows)==38 and len(expected)==37
assert run(jq_of(line),obj(rows))==obj(expected)
rules=[jq_of(rule(s,'hide_video')),jq_of(next(l for l in s.splitlines() if l.startswith('response if ${hide_video} == false && ${swap_video}'))),jq_of(line)]
checks=1
variants=[rows,expected,list(reversed(rows)),rows+[{'en':'other','name':'圣诞大战'},{'en':'gamexmas','name':'正常频道'}],[],[{'en':'gamexmas','name':'圣诞大战','navId':77}],[{'en':'hotRank'},{'en':'videofeed'},{'en':'gamexmas','name':'圣诞大战'}]]
for v in variants:
 for hide,swap,christmas in itertools.product([False,True],repeat=3):
  x=obj(copy.deepcopy(v));z=copy.deepcopy(x);arr=z['result']['topNav']['navs']
  if hide:
   x=run(rules[0],x);arr[:]=[r for r in arr if r.get('en')!='videofeed']
  elif swap:
   x=run(rules[1],x);nn=[r.get('en') for r in arr]
   if 'hotRank' in nn and 'videofeed' in nn:
    i,j=nn.index('hotRank'),nn.index('videofeed');arr[i],arr[j]=arr[j],arr[i]
  if christmas:
   x=run(rules[2],x);arr[:]=[r for r in arr if not_xmas(r)]
  assert x==z;checks+=1
print('PASS',checks,'Christmas/nav assertions')
