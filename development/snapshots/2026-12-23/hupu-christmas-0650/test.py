import json,re,subprocess,itertools,copy,pathlib,hashlib
P=pathlib.Path(__file__).parent
before=(P/'before/hupu.plugin').read_text()
after=(P/'hupu.plugin').read_text()
ev=json.loads((P/'evidence.json').read_text())
assert len(ev['nav']['navs'])==38 and ev['replay']['survivors_exact']
ls=after.splitlines()
def line(sw):return next(l for l in ls if l.startswith('response if ') and '${'+sw+'}' in l and 'nav\\/detail' in l)
def jq_of(s):return json.loads(s.split('response.json.jq(',1)[1][:-1])
new=line('home_christmas_tab')
assert jq_of(new)==ev['replay']['jq']
assert after.replace('#!date=2026-12-23 06:50','#!date=2026-12-20 10:09').replace('home_christmas_tab = switch,true,tag=隐藏首页圣诞大战活动栏目（实验）\n','').replace(new+'\n','')==before
rules=[jq_of(line('hide_video')),jq_of(next(l for l in ls if l.startswith('response if ${hide_video} == false && ${swap_video}'))),jq_of(new)]
def run(f,a):
 p=subprocess.run(['jq','-c',f],input=json.dumps(a,ensure_ascii=False),text=True,capture_output=True,check=True)
 return json.loads(p.stdout)
def obj(rows):return {'result':{'topNav':{'navs':rows,'navVersion':123,'navConfig':{'preserve':True}},'untouched':'yes'},'other':{'sentinel':22}}
rows=[dict(x,resource={'normal':x['navId']},extra=[1,2]) for x in ev['nav']['navs']]
fixtures=[rows,[x for x in rows if x['en']!='gamexmas'],rows+[{'en':'gamexmas','name':'正常频道','type':'H5'},{'en':'other','name':'圣诞大战','type':'CONTENT'}],[],list(reversed(rows)),[{'en':'gamexmas','name':'圣诞大战','navId':77}],[{'en':'hotRank'},{'en':'videofeed'},{'en':'gamexmas','name':'圣诞大战','navId':77}]]
checks=0
for fixture in fixtures:
 for hide,swap,christmas in itertools.product([False,True],repeat=3):
  a=obj(copy.deepcopy(fixture));r=copy.deepcopy(a);v=r['result']['topNav']['navs']
  if hide:
   a=run(rules[0],a);v[:]=[x for x in v if x.get('en')!='videofeed']
  elif swap:
   a=run(rules[1],a);n=[x.get('en') for x in v]
   if 'hotRank' in n and 'videofeed' in n:
    i,j=n.index('hotRank'),n.index('videofeed');v[i],v[j]=v[j],v[i]
  if christmas:
   a=run(rules[2],a);v[:]=[x for x in v if not(x.get('en')=='gamexmas' and x.get('name')=='圣诞大战')]
  assert a==r;checks+=1
for fixture in [{},{'result':{}},{'result':{'topNav':{'navs':None}}},obj([None,1,'text',{'en':'gamexmas','name':'圣诞大战'}])]:
 a=run(rules[2],fixture);expected=copy.deepcopy(fixture)
 if fixture==obj([None,1,'text',{'en':'gamexmas','name':'圣诞大战'}]):expected['result']['topNav']['navs'].pop()
 assert a==expected;checks+=1
pat=new.split('~= /',1)[1].split('/i then',1)[0].replace('\\/','/')
targets=[('https://games.mobileapi.hupu.com/3/8.2.78/bpldeviceapi/device/v1/nav/detail?topNavVersion=0','GET',200,True),('https://games.mobileapi.hupu.com/3/8.2.78/bpldeviceapi/device/v1/nav/detail?topNavVersion=0','POST',200,False),('https://games.mobileapi.hupu.com/3/8.2.78/bpldeviceapi/device/v1/nav/detail?topNavVersion=0','GET',404,False),('https://games.mobileapi.hupu.com/3/8.2.78/bpldeviceapi/device/v1/nav/detailOther?topNavVersion=0','GET',200,False),('https://games.mobileapi.hupu.com/3/8.2.78/bplapi/device/v1/nav/getTargetTopNav?x=1','GET',200,False),('https://evil.example/3/8.2.78/bpldeviceapi/device/v1/nav/detail?x=1','GET',200,False)]
for u,m,s,w in targets:
 assert bool(re.search(pat,u,re.I) and m=='GET' and s==200)==w;checks+=1
assert after.split('[MITM]')[1]==before.split('[MITM]')[1]
print('PASS',checks,'synthetic/nav-structure assertions, 8 masks; exact prior rules/switches/MitM preserved')
print('Real unmodified HAR replay:',ev['replay']['before'],ev['replay']['after'],ev['replay']['survivors_exact'])
print('SHA256',hashlib.sha256(after.encode()).hexdigest())

