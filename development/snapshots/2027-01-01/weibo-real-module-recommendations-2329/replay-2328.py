import json,base64,pathlib,subprocess,copy,collections,re,hashlib
P=pathlib.Path
s=P('candidate-2328.plugin').read_text();b=P('before-2328.plugin').read_text()
def expr(switch,endpoint=None):
 for l in s.splitlines():
  if l.startswith('response if ${'+switch+'}') and (endpoint is None or endpoint in l):
   return json.loads(l.split(' then response.json.jq(')[1][:-1])
 raise ValueError(switch,endpoint)
rules={'container_timeline_hot':expr('weibo_feed_interest_labels','container_timeline_hot'),'container_timeline':expr('weibo_feed_interest_labels','container_timeline_hot'),'container_positive':expr('weibo_feed_interest_labels','container_positive'),'container_timeline_topicpage':expr('weibo_feed_interest_labels','container_timeline_topicpage'),'asyn':expr('weibo_feed_interest_labels','container\\/asyn'),'searchall':expr('weibo_search_ai_answer')+' | '+expr('weibo_search_related_sections'),'container_detail':expr('weibo_detail_everyone_search')}
def run(expr,o):
 return json.loads(subprocess.check_output(['jq','-c',expr],input=json.dumps(o,ensure_ascii=False).encode()))
def reason(ep,x):
 if not isinstance(x,dict):return None
 d=x.get('data') or {};d=d if isinstance(d,dict) else {}
 if ep in ('container_timeline_hot','container_timeline'):
  if x.get('category')!='feed' or d.get('item_category')!='status':return None
  if d.get('timestamp_text')=='根据你的搜索推荐':return 'search_recommend'
  if any(v.get('content_auth_info',{}).get('content_auth_title')=='热点' for v in d.get('content_auth_list',[]) if isinstance(v,dict)):return 'hot'
  if any(v.get('mblog_statement')==1 for v in d.get('content_auth_list',[]) if isinstance(v,dict)):return 'ai_statement'
  if any(isinstance(v,dict) and str(k).startswith('1034:') and v.get('type') in (1,2) for k,v in (d.get('ai_tag_info') or {}).items()):return 'ai_tag'
 if ep=='container_positive' and x.get('category')=='group' and x.get('header',{}).get('title',{}).get('content')=='你可能感兴趣':return 'interest_positive_group'
 if ep=='container_timeline_topicpage' and d.get('card_type')==1010 and re.search(r'_-_infeed_may_interest_in_\d+$',d.get('itemid','')):return 'interest_topic_placeholder'
 if ep=='asyn' and re.search(r'_-_infeed_may_interest_in_\d+$',x.get('itemId','')):return 'interest_async_group'
 if ep=='searchall':
  ch=x.get('items',[])
  if x.get('category')=='group' and ch:
   dd=ch[0].get('data',{})
   if str(dd.get('card_type'))=='236' and 'c3enfrfqc3' in dd.get('wboxScheme','') and 'globalCardV1' in dd.get('wboxScheme',''):return 'ai_answer_group'
   if dd.get('desc') in ('相关用户','超话社区'):return 'related_user' if dd['desc']=='相关用户' else 'super_topic'
  if str(d.get('card_type'))=='236' and 'c3enfrfqc3' in d.get('wboxScheme','') and 'globalCardV1' in d.get('wboxScheme',''):return 'ai_answer_group'
 if ep=='container_detail' and str(d.get('card_type'))=='248' and d.get('hint')=='大家都在搜':return 'everyone_search'
 return None
results=[];totals=collections.Counter();counts=collections.Counter();bad=[]
for p in sorted(P('captures').glob('156*.har')):
 a=json.load(open(p));es=a['log']['entries'];print('capture',p.name,len(es))
 for n,e in enumerate(es):
  u=e['request']['url'].split('?')[0];ep=u.split('/')[-1]
  if not u.startswith('https://api.weibo.cn/') or ep not in rules:continue
  for kind,v in [('original',e['response'].get('_loonOriginal')),('rewritten',e['response'])]:
   if not v or v.get('status')!=200:continue
   c=v.get('content',{});t=c.get('text','')
   if c.get('encoding')=='base64':t=base64.b64decode(t).decode(errors='replace')
   try:o=json.loads(t)
   except:continue
   out=run(rules[ep],o)
   expected=copy.deepcopy(o);top=expected.get('pageHeader',{}).get('data',{}) if ep=='container_detail' else expected
   targets=[]
   if isinstance(top.get('items'),list):
    for i,x in enumerate(top['items']):
     why=reason(ep,x)
     if why: targets.append((i,why))
    idx={i for i,_ in targets}
    top['items']=[x for i,x in enumerate(top['items']) if i not in idx]
   # jq numeric types can safely alter large IDs with this local version? compare Python full decoded equality
   if out!=expected:
    bad.append((p.name,n,kind,ep,targets,len(out.get('items',[])),len(expected.get('items',[]))))
   else:
    assert run(rules[ep],out)==out
    totals.update([ep]);counts.update([x[1] for x in targets]);results.append(dict(file=p.name,entry=n,view=kind,endpoint=ep,removed=[{'index':i,'module':why} for i,why in targets],normal_preserved=True))
print('matched',dict(counts),'responses',dict(totals),'bad',bad)
P('audit-2328.json').write_text(json.dumps(dict(files=[{'name':p.name,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in sorted(P('captures').glob('156*.har'))],responses=dict(totals),matches=dict(counts),cases=results,errors=bad,device_verified=False),ensure_ascii=False,indent=2)+'\n')
assert not bad
