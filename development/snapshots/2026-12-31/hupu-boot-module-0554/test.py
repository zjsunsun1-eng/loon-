import json,base64,subprocess,copy,re,hashlib,urllib.parse,pathlib
a=json.load(open('1463.har'))['log']['entries']
def body(e):
 c=e['response']['content'];s=c.get('text','')
 return json.loads(base64.b64decode(s) if c.get('encoding')=='base64' else s)
raw=body(a[319]);j=pathlib.Path('boot.jq').read_text();n=0
def check(x,want):
 global n
 r=subprocess.run(['jq','-c',j],input=json.dumps(x),text=True,capture_output=True,check=True)
 assert json.loads(r.stdout)==want
 n+=1
old=raw['data']['page_pid'];target=[x for x in old if x.get('page_id')=='boot'];assert len(target)==1
expected=copy.deepcopy(raw);expected['data']['page_pid']=[x for x in old if x.get('page_id')!='boot']
check(raw,expected)
check(expected,expected)
boot=copy.deepcopy(target[0]);fixture={'code':1,'message':'ok','data':{'page_pid':[{'page_id':'nba.news','feed':[{'pid':1001}]},boot,{'page_id':'bbs.topic.177','feed':[{'pid':16673}]}],'cache_limit_list':[{'placement_type':1,'limit':3}],'tt_timeout_boot':1800,'unknown':{'keep':True}}}
# Replace actual third-party slot IDs with dummy values for public fixture
boot['boot']['tt_slotId_list']=['test-slot-1'];boot['boot']['ylh_slotId_list']=['test-slot-2']
want=copy.deepcopy(fixture);want['data']['page_pid'].pop(1)
check(fixture,want)
for value in [None,[],{},'a',1,{'code':1},{'code':1,'data':None},{'code':0,'data':fixture['data']},{'code':1,'data':{'page_pid':None}},{'code':1,'data':{'page_pid':[None,1,'x',{}]} }]:check(value,value)
for key,value in [('page_id','boot2'),('boot',None),('extra',True)]:
 v=copy.deepcopy(fixture);v['data']['page_pid'][1][key]=value;check(v,v)
for key,value in [('pid',1001),('pid','999'),('position',1),('tt_slotId_list',None),('ylh_slotId_list',{})]:
 v=copy.deepcopy(fixture);v['data']['page_pid'][1]['boot'][key]=value;check(v,v)
v=copy.deepcopy(fixture);v['data']['page_pid'].append(copy.deepcopy(boot));check(v,v)
v=copy.deepcopy(fixture);v['data']['page_pid'].append({'page_id':'boot','unknown':True});check(v,v)
# Whole original config array rotation, no position dependence.
for k in [0,1,5,42,174]:
 v=copy.deepcopy(raw);rows=v['data']['page_pid'];rows.remove(next(x for x in rows if x['page_id']=='boot'));rows.insert(k,copy.deepcopy(target[0]));w=copy.deepcopy(v);w['data']['page_pid'].pop(k);check(v,w)
p=pathlib.Path('hupu.plugin').read_text();b=pathlib.Path('before.plugin').read_text()
newrule=[x for x in p.splitlines() if 'splash_boot_module} == true' in x];assert len(newrule)==1
assert json.loads(newrule[0].split('response.json.jq(',1)[1][:-1])==j.strip()
regex=newrule[0].split('~= /',1)[1].split('/i then',1)[0].replace(r'\/', '/')
hits=[i for i,e in enumerate(a) if e['request']['method']=='GET' and e['response']['status']==200 and re.match(regex,e['request']['url'],re.I)]
assert hits==[319],hits;n+=len(a)
for u,m,s,expected_match in [('https://goblin.hupu.com/3/8.2.81/config/app','GET',200,True),('https://goblin.hupu.com/3/8.2.81/config/app?a=1','GET',200,True),('https://goblin.hupu.com/3/8.2.81/config/appx','GET',200,False),('https://goblin.hupu.com/3/8.2.81/config/app/','GET',200,False),('https://goblin.hupu.com/3/8.2.81/config/app','POST',200,False),('https://goblin.hupu.com/3/8.2.81/config/app','GET',500,False),('https://games.mobileapi.hupu.com/3/8.2.81/config/app','GET',200,False)]:
 assert (m=='GET' and s==200 and bool(re.match(regex,u,re.I)))==expected_match;n+=1
# Existing functional lines exact except one addition
new_clean=[x for x in p.splitlines() if not x.startswith(('#!date=','#!version=','splash_boot_module =','# 仅移除已证实的 boot')) and x not in newrule]
old_clean=[x for x in b.splitlines() if not x.startswith(('#!date=','#!version='))]
assert new_clean==old_clean;n+=1
for i in [8,318]:
 x=body(a[i]);assert x.get('ads')==[] and x.get('ad_code')==1;n+=1
result={'har':'1463_1798199016918.har','uploaded_at':'2026-12-25 19:44:18 Beijing','requests':len(a),'config_index':319,'boot_modules_before':len(old),'after':len(expected['data']['page_pid']),'other_modules_unchanged':174,'config_keys_preserved':len(raw['data']),'actual_config_request_ms':a[319]['time'],'actual_999_times_ms':[a[i]['time'] for i in [8,318]],'route_hits':hits,'assertions':n,'true_device':'pending','limitations':'offline jq; cache or app local view may still flash, not proof of causality'}
pathlib.Path('fixture.json').write_text(json.dumps(fixture,ensure_ascii=False,indent=2)+'\n')
pathlib.Path('result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(result)
