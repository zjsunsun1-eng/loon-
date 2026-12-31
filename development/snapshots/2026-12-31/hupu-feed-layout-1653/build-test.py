import json,base64,subprocess,re,copy,hashlib,datetime
from pathlib import Path
before=Path('before.plugin').read_text()
jq='if type!="object" or (.CLIENT|type)!="object" or (.CLIENT.content|type)!="array" then . elif .CLIENT.entryNum!=(.CLIENT.content|length) then . elif ([.CLIENT.content[]|select(type=="object" and .k=="bufferstyle2025")]|length)!=1 then . else .CLIENT.content |= map(if type=="object" and .k=="bufferstyle2025" and .v=="0" and (.pgs|type)=="string" and (keys==["k","pgs","v"]) then .v="1" else . end) end'
regex=r'^https:\/\/themis\.hupu\.com\/ab\?(?:[^#]*&)?app_version=8\.2\.81(?:&[^#]*)?$'
rule='response if ${compact_feed_layout} == true && ${request.method} == "GET" && ${response.status} == 200 && ${url} ~= /'+regex+'/i then response.json.jq('+json.dumps(jq,ensure_ascii=False)+')'
now=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime('%Y-%m-%d %H:%M')
after=before.replace('#!date=2026-12-31 05:54','#!date='+now,1).replace('#!version=0.2.6','#!version=0.2.7',1).replace('[Argument]\n','[Argument]\ncompact_feed_layout = switch,true,tag=首页图片布局缩小（实验）\n',1).replace('[Rewrite]\n','[Rewrite]\n# 实验：仅切换已观察到的缓冲流布局候选配置，不修改图片、帖子或其他AB。\n'+rule+'\n',1).replace('hostname = goblin.hupu.com, bbs.mobileapi.hupu.com, games.mobileapi.hupu.com','hostname = goblin.hupu.com, bbs.mobileapi.hupu.com, games.mobileapi.hupu.com, themis.hupu.com',1)
Path('after.plugin').write_text(after);Path('layout.jq').write_text(jq+'\n')
assert after.replace('compact_feed_layout = switch,true,tag=首页图片布局缩小（实验）\n','',1).replace('# 实验：仅切换已观察到的缓冲流布局候选配置，不修改图片、帖子或其他AB。\n'+rule+'\n','',1).replace('#!date='+now,'#!date=2026-12-31 05:54',1).replace('#!version=0.2.7','#!version=0.2.6',1).replace(', themis.hupu.com','',1)==before
def transform(x):
 q=subprocess.run(['jq','-c',jq],input=json.dumps(x,ensure_ascii=False),text=True,capture_output=True,check=True);return json.loads(q.stdout)
reports=[];count=0
for f,i in [('1463.har',316),('1549.har',246)]:
 raw=Path(f).read_bytes();es=json.loads(raw)['log']['entries'];a=es[i];c=a['response']['content'];j=json.loads(base64.b64decode(c['text']) if c.get('encoding')=='base64' else c['text'])
 assert re.match(regex,a['request']['url'],re.I) and a['request']['method']=='GET' and a['response']['status']==200
 expected=copy.deepcopy(j);t=next(x for x in expected['CLIENT']['content'] if x['k']=='bufferstyle2025');assert t['v']=='0';t['v']='1'
 b=transform(j);assert b==expected; assert transform(b)==b;count+=2
 for k in [0,1,2]:
  z=copy.deepcopy(j)
  if k==0:z['CLIENT']['content'].append(copy.deepcopy(next(x for x in z['CLIENT']['content'] if x['k']=='bufferstyle2025')));z['CLIENT']['entryNum']+=1
  elif k==1:z['CLIENT']['entryNum']-=1
  else:next(x for x in z['CLIENT']['content'] if x['k']=='bufferstyle2025')['v']=0
  assert transform(z)==z;count+=1
 for k in [None,[],{}, {'CLIENT':{'content':None}}]:assert transform(k)==k;count+=1
 matches=[n for n,x in enumerate(es) if re.match(regex,x['request']['url'],re.I) and x['request']['method']=='GET' and x['response']['status']==200]
 assert matches==[i];count+=len(es)
 reports.append(dict(har=f,bytes=len(raw),request_count=len(es),index=i,ab_count=len(j['CLIENT']['content']),target_before='0',target_after='1',all_other_fields_unchanged=True,matched_indices=matches))
print(now, 'assertions',count, reports)
Path('result.json').write_text(json.dumps(dict(timestamp=now,assertions=count,real_replays=reports,scope='candidate layout experiment; no device-rendering proof; old config and image quality untouched',switch_off='rule disabled',rollback='disable compact_feed_layout or restore 0.2.6'),ensure_ascii=False,indent=2)+'\n')
