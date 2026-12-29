import json,subprocess,itertools,copy,re
from pathlib import Path
counts={}
def ck(group,v):
 assert v,group
 counts[group]=counts.get(group,0)+1
def jq(q,d):
 p=subprocess.run(['jq','-c',q],input=json.dumps(d,ensure_ascii=False).encode(),stdout=subprocess.PIPE,stderr=subprocess.PIPE)
 assert p.returncode==0,p.stderr.decode()[:200]
 return json.loads(p.stdout)
def get(f,key,route,after=True):
 p=Path(('after' if after else 'before')+'/'+f)
 l=[x for x in p.read_text().splitlines() if x.startswith('response if') and key in x.split('then response.json.jq',1)[0] and route in x and 'response.json.jq(' in x]
 assert len(l)==1,(key,route,len(l))
 raw=l[0].split('response.json.jq(',1)[1][:-1]
 return raw[1:-1] if raw.startswith('`') else json.loads(raw)
# 游民星空: exact dedicated config modules and official directory identity. 
g='gamersky.plugin';q=get(g,'${post_ad}','tempAdConfig')
d=json.load(open('/tmp/w1537/196.json'));expected=copy.deepcopy(d);expected['config']['postRecommendAd']['iOSEnable']=False;expected['config']['postRecommendAd']['isEnable']=False
o=jq(q,d);ck(g,o==expected);ck(g,jq(q,o)==o)
for x in [{},{'config':None},{'config':{'postRecommendAd':{'iOSEnable':1,'isEnable':True},'normal':{'iOSEnable':True,'isEnable':True}}}]:ck(g,jq(q,x)==x)
ev=json.load(open('evidence.json'));d={'code':0,'listElements':ev['page_before'],'sibling':1};old=get(g,'${official_notice}','notificationPage',False);new=get(g,'${official_notice}','notificationPage');ck(g,jq(old,d)==jq(new,d));d['listElements'][3]['title']='更新活动';ck(g,len(jq(new,d)['listElements'])==4)
d['listElements'][3]['contentUrl']='https://app.gamersky.com/oth/versionupgrade/?gsAppPageName=tongZhi_HuiFu';ck(g,jq(new,d)==d)
# 小黑盒: re-use actual prior phase6 validated program, compare new literal to frozen candidate and rerun synthetic core.
import nested
f=Path('before/heybox.plugin').read_text()
for route in nested.KEYS:
 old,new=nested.programs(f,route)
 q=get('heybox.plugin','${search}',r'link\/tree\/v2' if route==nested.TREE else r'app\/feeds')
 ck('heybox.plugin',q==new)
 counts['heybox.plugin']=counts.get('heybox.plugin',0)+nested.core((old,q),route)
# 直播吧: explicit route module, no global keyword delete, all positions. Preserve group & quiz prior rules.
z='zhibo8.plugin';q=get(z,'${livepromo}','page_')
ad={'live_id':11,'text_url':'https://m.zhibo8.com/appurl/?type=ai_workshop_game&foo=1','payload':'promotion'}
controls=[{'live_id':2,'text_url':'https://m.zhibo8.com/appurl/?type=quiz_live'},{'live_id':3,'text_url':'https://m.zhibo8.com/appurl/?foo=type=ai_workshop_game'},{'live_id':4,'text_url':'https://m.zhibo8.com/appurl/?type=ai_workshop_game&type=quiz_live'}, {'live_id':5,'text_url':'https://m.zhibo8.com/appurl/?type=ai_workshop_game#foo'},{'live_id':6,'text_url':'https://example.com/appurl/?type=ai_workshop_game'},{'live_id':7,'text_url':'https://m.zhibo8.com/appurl/?type=ai_workshop_gameX'},{'foo':'ai_workshop_game'},{'live_id':None,'text_url':ad['text_url']},{'live_id':9007199254740993123,'text':'正常内容'}]
for i in range(len(controls)+1):
 d=controls[:i]+[ad,{**ad,'live_id':'12'}]+controls[i:]
 ck(z,jq(q,d)==controls);ck(z,jq(q,jq(q,d))==controls)
for x in [controls,[],{},None]:ck(z,jq(q,x)==x)
# IT之家: preserve previous sequential semantics for all 16 options, real HAR and frozen fixture and ad/pinned controls.
it='ithome.plugin';keys=['removeHongbao','removeFocus','removeAds','removePinned']
old=[get(it,'${'+x+'}','getfeeds',False) for x in keys];new=get(it,'${removeHongbao}','getfeeds')
samples=[json.load(open('ithome-44.json')),json.load(open('ithome-fixture.json')),{'data':{'list':[{'feedType':10002},{'feedType':10023,'feedContent':{'templateName':'hongbao'}},{'feedType':10000,'feedContent':{'smallTags':[{'text':'广告'}]}},{'feedType':10000,'feedContent':{'smallTags':[{'text':'置顶'}]}},{'feedType':10000,'feedContent':{'title':'普通正文','smallTags':[]}}], 'cursor':'keep'}}]
for sample in samples:
 for vals in itertools.product([False,True],repeat=4):
  d=copy.deepcopy(sample);q=new
  for key,flag,expr in zip(keys,vals,old):
   if flag:d=jq(expr,d)
   q=q.replace('${'+key+'}',str(flag).lower())
  out=jq(q,sample);ck(it,out==d);ck(it,jq(q,out)==out)
# Ensure switches, routes outside target, scripts, mitm and icon exact. 
for f in Path('before').glob('*.plugin'):
 old=f.read_text();new=(Path('after')/f.name).read_text()
 for pattern in [r'(?m)^\w+\s*=\s*switch,.*$',r'(?m)^#!icon\s*=.*$',r'(?m)^hostname\s*=.*$',r'(?m)^(?:http-request |http-response |response if .* then script\(|request if .* then script\().*$']:
  ck(f.name,re.findall(pattern,old)==re.findall(pattern,new))
print(json.dumps(counts,ensure_ascii=False));print('total',sum(counts.values()))
