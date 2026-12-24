import json,base64,glob,subprocess,copy,hashlib,pathlib,urllib.parse
p=pathlib.Path
raw=p(glob.glob('../har2200/*.har')[0]).read_bytes()
entries=json.loads(raw)['log']['entries']
def body(e):
 c=e['response']['content']; return base64.b64decode(c['text']).decode() if c.get('encoding')=='base64' else c['text']
def jq(x):
 r=subprocess.run(['jq','-c','-f','goods.jq'],input=json.dumps(x,ensure_ascii=False),encoding='utf-8',capture_output=True)
 assert r.returncode==0,r.stderr
 return json.loads(r.stdout)
def js(b,star=True,enabled=False,ai=True,url='https://api.weibo.cn/2/profile/me',status=200,old=False):
 file='profile-before.js' if old else 'weibo-profile-compat-v202612242206.js'
 code=f'const fs=require("fs"); const x=require("./{file}"); process.stdout.write(x.transform({json.dumps(url)},{status},fs.readFileSync(0,"utf8"),null,{str(enabled).lower()},false,false,{str(ai).lower()},{str(star).lower()}));'
 r=subprocess.run(['node','-e',code],input=b,encoding='utf-8',capture_output=True)
 assert r.returncode==0,r.stderr
 return r.stdout
details=profiles=goods=stars=preserved=tests=0
for i,e in enumerate(entries):
 u=urllib.parse.urlsplit(e['request']['url'])
 if u.hostname!='api.weibo.cn' or e['response']['status']!=200:continue
 if u.path=='/2/statuses/container_detail':
  d=json.loads(body(e));want=copy.deepcopy(d)
  if i==559:
   want['pageHeader']['data']['items'].pop(2);goods+=1
  got=jq(d);assert got==want,(i,'detail');assert jq(got)==got
  details+=1;preserved+=len(want['pageHeader']['data']['items']);tests+=2
 if u.path=='/2/profile/me':
  b=body(e); d=json.loads(b);want=copy.deepcopy(d)
  if i==189:want['items'].pop(1);stars+=1
  assert json.loads(js(b))==want
  assert js(b,star=False)==js(b,star=False,old=True)
  # Existing switch combinations with new switch off are byte-identical.
  for enabled in [False,True]:
   for ai in [False,True]:
    assert js(b,star=False,enabled=enabled,ai=ai)==js(b,star=False,enabled=enabled,ai=ai,old=True)
  assert json.loads(js(js(b)))==want
  assert js(b,url='https://api.weibo.cn/2/profile/me_other')==b and js(b,status=500)==b
  profiles+=1;preserved+=len(want['items']);tests+=9
assert goods==stars==1
# Synthetic, not published raw private content.
star={'itemId':'100505_-_xb','category':'mine','type':'card5','header':{'title':{'content':'微博星宝'}},'body':{'click':{'modules':[{'type':'scheme','scheme':'sinaweibo://wbox?id=ztd1dy84vc&page=pages/index/index'}]}}}
header={'itemId':'profileme_mine','count':9007199254740993123}
for k,v in [('itemId','other'),('category','group'),('type','unknown')]:
 x=copy.deepcopy(star);x[k]=v
 d={'items':[header,x]}; b=json.dumps(d);assert js(b)==b;tests+=1
x=copy.deepcopy(star);x['body']['click']['modules'][0]['scheme']='sinaweibo://wbox?id=other';b=json.dumps({'items':[header,x]});assert js(b)==b;tests+=1
x=copy.deepcopy(star);x['header']['title']['content']='其他';b=json.dumps({'items':[header,x]});assert js(b)==b;tests+=1
b=json.dumps({'items':[header,star]});assert json.loads(js(b,ai=False))=={'items':[header]};tests+=1
goods_card={'category':'card','data':{'card_type':3,'scheme':'sinaweibo://wbox?extparam=from%3Afeed_ad&oricardid=wbg_goodsadvise','pics':[{}]}}
group={'category':'group','type':'vertical','header':{'title':{'content':'示例的橱窗热卖'}},'items':[goods_card]}
def env(g):return {'pageHeader':{'data':{'items':[{'category':'detail','type':'status'},g]}}}
for mod in [lambda g:g.update(type='horizontal'),lambda g:g['header']['title'].update(content='普通模块'),lambda g:g['items'].append({'category':'detail'}),lambda g:g['items'][0]['data'].update(card_type=4),lambda g:g['items'][0]['data'].update(scheme='sinaweibo://wbox?oricardid=wbg_goodsadvise'),lambda g:g['items'][0]['data'].update(pics=[])]:
 x=copy.deepcopy(group);mod(x);d=env(x);assert jq(d)==d;tests+=1
assert jq(env(group))=={'pageHeader':{'data':{'items':[{'category':'detail','type':'status'}]}}};tests+=1
for x in [None,{},[],{'pageHeader':{'data':{'items':None}}}]:assert jq(x)==x;tests+=1
evidence={'har':'1434_1798120579274.har','upload_beijing':'2026-12-24 22:00:04','bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest(),'total_requests':len(entries),'detail_responses':details,'profile_responses':profiles,'goods_removed':goods,'star_baby_removed':stars,'preserved_page_items':preserved,'assertions':tests,'fixture_note':'只在本地读取原始HAR；公开档案仅结构证据、测试代码；真机待验。'}
p('evidence.json').write_text(json.dumps(evidence,ensure_ascii=False,indent=2)+'\n');print(evidence)
