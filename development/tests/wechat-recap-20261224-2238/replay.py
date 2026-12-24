import json,glob,base64,subprocess,copy,pathlib,hashlib,urllib.parse
raw=pathlib.Path(glob.glob('../har2236/*.har')[0]).read_bytes();es=json.loads(raw)['log']['entries']
n=0;matched=0
for i,e in enumerate(es):
 u=urllib.parse.urlsplit(e['request']['url'])
 if u.hostname!='mp.weixin.qq.com' or u.path!='/mp/author':continue
 d=json.loads(base64.b64decode(e['response']['content']['text']));r=subprocess.run(['jq','-c','-f','reward.jq'],input=json.dumps(d,ensure_ascii=False),text=True,capture_output=True);assert r.returncode==0
 expected=copy.deepcopy(d);expected['reward_money']=[];assert json.loads(r.stdout)==expected;matched+=1;n+=1
for x in [{},None,{'base_resp':{'ret':0},'reward_money':['1']},{'base_resp':{'ret':1},'reward_money':['1']*6,'articles':[],'min_price':'1','max_price':'2'}]:
 r=subprocess.run(['jq','-c','-f','reward.jq'],input=json.dumps(x),text=True,capture_output=True);assert r.returncode==0;assert json.loads(r.stdout)==x;n+=1
hits=[]
for i,e in enumerate(es):
 if urllib.parse.urlsplit(e['request']['url']).path=='/mp/getainfo':
  d=json.loads(base64.b64decode(e['response']['content']['text']));hits.append({'entry':i,'matched':bool(e['_loon']['rewrite']),'returned_ainfos_count':len(d['ainfos'])})
assert len(hits)==2 and all(x['matched'] and x['returned_ainfos_count']==0 for x in hits)
print('reward_metadata_replay',n,'matched',matched,'v1_device',hits)
pathlib.Path('evidence.json').write_text(json.dumps({'har':'1436_1798122896939.har','upload_beijing':'2026-12-24 22:36:30','total_requests':len(es),'sha256':hashlib.sha256(raw).hexdigest(),'v1_device_rule_hits':hits,'reward_responses':matched,'reward_replay_assertions':n,'html_actual_responses':0,'html_tests':'synthetic only','public_article_access':'403, no bypass','limits':'HTML experiment does not hit the observed native fast-read requests; no claims of actual UI removal.'},ensure_ascii=False,indent=2)+'\n')
