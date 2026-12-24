import json,base64,glob,copy,hashlib,subprocess,pathlib,urllib.parse
p=pathlib.Path
raw=p(glob.glob('../har2222/*.har')[0]).read_bytes()
es=json.loads(raw)['log']['entries']
def jq(x):
 r=subprocess.run(['jq','-c','-f','filter.jq'],input=json.dumps(x,ensure_ascii=False),text=True,capture_output=True)
 assert r.returncode==0,r.stderr
 return json.loads(r.stdout)
n=0
def eq(a,b):
 global n
 assert a==b
 n+=1
real=es[115]
assert urllib.parse.urlsplit(real['request']['url']).path=='/mp/getainfo'
d=json.loads(base64.b64decode(real['response']['content']['text']))
expected=copy.deepcopy(d);expected['ainfos']=[]
eq(jq(d),expected);eq(jq(expected),expected)
# Verify original data is metadata obtained for six pre-existing article URLs.
q=urllib.parse.parse_qs(base64.b64decode(real['request']['postData']['text']).decode())
links=json.loads(q['req'][0])['url']
eq(len(links),6)
eq([urllib.parse.parse_qs(urllib.parse.urlsplit(x).query)['mid'] for x in links],[urllib.parse.parse_qs(urllib.parse.urlsplit(x['url']).query)['mid'] for x in d['ainfos']])
# Negative controls: synthetic (no private URLs or account details).
s={'subject_name':'如风爱梦幻','link_type':'LINK_TYPE_MP_APPMSG','item_show_type':0,'service_type':0,'title':'示例','url':'https://mp.weixin.qq.com/s?sample=1'}
sample={'base_resp':{'ret':0},'ainfos':[copy.deepcopy(s) for _ in range(6)],'other':'unchanged'}
eq(jq(sample),{'base_resp':{'ret':0},'ainfos':[],'other':'unchanged'})
for k,v in [('subject_name','other'),('service_type',1),('item_show_type',1),('link_type','other'),('title',''),('url','https://example.com/s?sample=1')]:
 x=copy.deepcopy(sample);x['ainfos'][0][k]=v;eq(jq(x),x)
for q in [None,{},[],{'base_resp':{'ret':1},'ainfos':sample['ainfos']},{'base_resp':{'ret':0},'ainfos':sample['ainfos'][:5]},{'base_resp':{'ret':0},'ainfos':None}]:eq(jq(q),q)
# Actual other 56 mp responses, scope excludes them. jq also leaves their bodies unchanged if JSON.
other=0
for e in es:
 u=urllib.parse.urlsplit(e['request']['url'])
 if u.hostname!='mp.weixin.qq.com' or u.path=='/mp/getainfo':continue
 other+=1
 c=e['response'].get('content',{})
 if 'json' not in c.get('mimeType',''):continue
 try:x=json.loads(base64.b64decode(c['text']) if c.get('encoding')=='base64' else c['text'])
 except:continue
 eq(jq(x),x)
print({'assertions':n,'other_mp_requests_out_of_scope':other,'removed_metadata_entries':6})
p('evidence.json').write_text(json.dumps({'har':'1435_1798122042600.har','upload_beijing':'2026-12-24 22:22:28','size_bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest(),'total_requests':len(es),'matched_responses':1,'removed_metadata_entries':6,'other_mp_requests_out_of_scope':other,'assertions':n,'important_limit':'getainfo request itself contains 6 article URLs; it returns metadata, not article HTML. Device may display the original authored links regardless of response rewrite; only test candidate. Other circled modules lack inspectable data.'},ensure_ascii=False,indent=2)+'\n')
