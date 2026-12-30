import json,re,subprocess,base64,pathlib,copy
P=pathlib.Path
old=P('current.plugin').read_text(); lines=old.splitlines(); ix=next(i for i,l in enumerate(lines) if l.startswith('weibo_feed_activity_chips ='))
lines.insert(ix,'weibo_feed_header_campaign = switch,true,tag=隐藏首页顶部限时活动发布卡片（保留底部发表入口）')
ix=next(i for i,l in enumerate(lines) if l.startswith('response if ${weibo_feed_activity_chips}'))
expr='''def campaign: type=="object" and .type==1024 and (.data|type)=="object" and .data.readtimetype=="header_card" and (.data.start_time|type)=="string" and (.data.end_time|type)=="string" and (.data.buttons|type)=="array" and (.data.content|type)=="object" and (.data.content|has("background_url_whole") and has("background_url_whole_dark") and has("close_btn_actionlog")); . as $root | try (if (.loadedInfo|type)=="object" and (.loadedInfo.headers|type)=="array" then .loadedInfo.headers |= map(select(campaign|not)) else . end) catch $root'''
rule=lines[ix].split('response.json.jq(',1)[0].replace('weibo_feed_activity_chips','weibo_feed_header_campaign')+'response.json.jq('+json.dumps(expr,ensure_ascii=False)+')'
lines.insert(ix+1,rule)
# only metadata plus one independent switch and route
lines[1]='#\u0021date=2026-12-31 03:45 北京时间'
new='\n'.join(lines)+('\n' if old.endswith('\n') else '')
P('candidate.plugin').write_text(new)
def jq(e,x):
 return json.loads(subprocess.run(['jq','-c',e],input=json.dumps(x,ensure_ascii=False),capture_output=True,text=True,check=True).stdout)
def parse(r):
 c=r['content'];return json.loads(base64.b64decode(c['text']) if c.get('encoding')=='base64' else c['text'])
entries=json.load(open('capture.har'))['log']['entries']; rows=[]; assertions=0; sample=None
for n in (32,43,62):
 e=entries[n-1];a=parse(e['response']['_loonOriginal']);b=parse(e['response']);pre=a
 for l in e['_loon']['rewrite']:
  m=re.search(r'response\.json\.jq\((".*")\)',l)
  if m:pre=jq(json.loads(m[1]),pre)
 assert pre==b
 target=[h for h in b['loadedInfo'].get('headers',[]) if h.get('type')==1024 and h.get('data',{}).get('readtimetype')=='header_card']
 if target:sample=target[0]
 expected=copy.deepcopy(b)
 if target:expected['loadedInfo']['headers']=[h for h in b['loadedInfo']['headers'] if h not in target]
 out=jq(expr,b)
 assert expected==out;assert jq(expr,out)==out;assert out['items']==b['items'];assert out['loadedInfo'].get('bottomTab')==b['loadedInfo'].get('bottomTab');assert a['loadedInfo'].get('headers')==b['loadedInfo'].get('headers')
 assertions+=6
 rows.append(dict(entry=n,raw_items=len(a['items']),filtered_items=len(b['items']),advertising_raw=sum(x.get('data',{}).get('is_ad')==1 for x in a['items']),advertising_after=sum(x.get('data',{}).get('is_ad')==1 for x in b['items']),campaign_removed=len(target)))
assert sample
# independent structural variants, no account or text match
for path,value in [(('type',),1025),(('data','readtimetype'),'ordinary'),(('data','start_time'),None),(('data','content','close_btn_actionlog'),None)]:
 q=copy.deepcopy(sample);z=q
 for k in path[:-1]:z=z[k]
 if value is None:z.pop(path[-1],None)
 else:z[path[-1]]=value
 x={'loadedInfo':{'headers':[q]}};assert jq(expr,x)==x;assertions+=1
for x in ({'loadedInfo':{'headers':None}},{'loadedInfo':{}},{'items':[]}):
 assert jq(expr,x)==x;assertions+=1
print('PASS',assertions,rows)
audit=dict(har='1545_1798659590837.har',uploaded_beijing='2026-12-31 03:41:10',bytes=P('capture.har').stat().st_size,requests=len(entries),rows=rows,assertions=assertions,template='loadedInfo.headers[] type=1024 data.readtimetype=header_card; timed campaign content with background and close action',brand_home_card='not captured; detail and brand_ai_comments present, no additional home ad rule justified',device_verified=False)
P('audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n')
