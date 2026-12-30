import json,base64,re,subprocess,glob,datetime,zoneinfo,copy
from pathlib import Path
src=Path('current.plugin').read_text()
uid='2028810631'
account='def target: type=="object" and .category=="feed" and (.data|type)=="object" and .data.item_category=="status" and (.data.user|type)=="object" and ((.data.user.idstr=="2028810631" and (.data.user.id==null or .data.user.id==2028810631 or .data.user.id=="2028810631")) or (.data.user.idstr==null and (.data.user.id==2028810631 or .data.user.id=="2028810631"))); . as $root | try (if type=="object" and (.items|type)=="array" then .items|=map(select(target|not)) else . end) catch $root'
comments='if type=="object" and .msg=="success" and (.data|type)=="array" and all(.data[];type=="string") then .data=[] else . end'
url=r'/^https:\/\/api\.weibo\.cn\/2\/statuses\/(?:container_timeline_hot|container_timeline)(?:\?|$)/'
url2=r'/^https:\/\/api\.weibo\.cn\/2\/!\/advertisement\/brand_ai_comments(?:\?|$)/'
rule=lambda arg,url,expr: 'response if ${'+arg+'} == true && ${url} ~= '+url+' && ${response.status} == 200 then response.json.jq('+json.dumps(expr,ensure_ascii=False)+')'
v=src.replace('[Argument]\n','[Argument]\nweibo_feed_hide_sina_news = switch,true,tag=隐藏首页新浪新闻账号整条微博（含非广告）\n\nweibo_brand_ai_comments = switch,true,tag=去除品牌广告AI评论模块（保留正常评论）\n\n',1)
v=v.replace('[Rewrite]\n','[Rewrite]\n'+rule('weibo_feed_hide_sina_news',url,account)+'\n'+rule('weibo_brand_ai_comments',url2,comments)+'\n',1)
v=re.sub(r'^#!date=.*$', '#!date='+datetime.datetime.now(zoneinfo.ZoneInfo('Asia/Shanghai')).strftime('%Y-%m-%d %H:%M')+' 北京时间',v,flags=re.M)
def jq(expr,data):
 # Use jq only to evaluate the array objects; jq 1.6 number precision can affect unrelated 64-bit identifiers.
 q=subprocess.run(['jq','-c',expr],input=json.dumps(data,ensure_ascii=False),text=True,capture_output=True,check=True);return json.loads(q.stdout)
def stable(data):
 return jq('.',data)
def dec(c):return json.loads(base64.b64decode(c['text']) if c.get('encoding')=='base64' else c['text'])
checks=0;actual=0;targets=0
for f in glob.glob('*.har'):
 E=json.load(open(f))['log']['entries']
 for e in E:
  if not re.search(r'https://api\.weibo\.cn/2/statuses/container_timeline(?:_hot)?(?:\?|$)',e['request']['url']):continue
  for c in [e['response'].get('content'),e['response'].get('_loonOriginal',{}).get('content')]:
   if not c:continue
   try:d=dec(c)
   except:continue
   if not isinstance(d,dict) or not isinstance(d.get('items'),list):continue
   actual+=1
   expected=copy.deepcopy(d)
   expected['items']=[a for a in d['items'] if not (isinstance(a,dict) and a.get('category')=='feed' and isinstance(a.get('data'),dict) and a['data'].get('item_category')=='status' and isinstance(a['data'].get('user'),dict) and (a['data']['user'].get('idstr')==uid or (a['data']['user'].get('idstr') is None and str(a['data']['user'].get('id'))==uid)))]
   targets+=len(d['items'])-len(expected['items'])
   y=jq(account,d);assert y==stable(expected);checks+=1
   assert jq(account,y)==y;checks+=1
   if d['items'] and isinstance(d['items'][0],dict):
    a={'category':'feed','data':{'item_category':'status','user':{'id':int(uid),'idstr':uid,'screen_name':'新浪新闻'}}}
    mixed=copy.deepcopy(d);mixed['items']=[a]+mixed['items'];assert jq(account,mixed)==y;checks+=1
    a['data']['user']['id']=123;a['data']['user']['idstr']='123';mixed['items'][0]=a;z=jq(account,mixed);assert z['items'][0]==a;checks+=1
e=json.load(open('capture.har'))['log']['entries'][114];d=dec(e['response']['content']);assert d['msg']=='success' and len(d['data'])>0
y=jq(comments,d);assert y=={**d,'data':[]};checks+=1
for case in [None,{},[],{'msg':'error','data':['x']},{'msg':'success','data':[{'normal':True}]}]:assert jq(comments,case)==case;checks+=1
assert v.replace(v.splitlines()[1],src.splitlines()[1],1).replace('weibo_feed_hide_sina_news = switch,true,tag=隐藏首页新浪新闻账号整条微博（含非广告）\n\nweibo_brand_ai_comments = switch,true,tag=去除品牌广告AI评论模块（保留正常评论）\n\n','',1).replace(rule('weibo_feed_hide_sina_news',url,account)+'\n'+rule('weibo_brand_ai_comments',url2,comments)+'\n','',1)==src
Path('formal.plugin').write_text(v)
a={'actual_timeline_responses':actual,'actual_sina_account_cards':targets,'checks':checks,'brand_ai_response_strings':len(d['data']),'account_uid':uid,'source':'https://www.sina.cn/media/2028810631','capture_upload_beijing':'2026-12-30 14:52:01','scope':'home feed only; ordinary account posts hidden too; dedicated brand AI comment response separate; target card not observed; tested with simulated target inserted into real responses','live_device':'pending'}
Path('audit.json').write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n')
print(a)
