import json,re,pathlib,subprocess,base64,hashlib,urllib.parse,collections
P=pathlib.Path
old=P('current.plugin').read_text(encoding='utf8')
lines=old.splitlines(keepends=True)
idx=next(i for i,l in enumerate(lines) if l.startswith('response if ${weibo_feed_brand_ad}'))
line=lines[idx];m=re.search(r'response\.json\.jq\((".*")\)\s*$',line);assert m
expr=json.loads(m.group(1))
# Two independent structural signals augment the existing brand-ad switch. Respect separate recommendation switch.
needle=' or (.data.ad_state==1 and .data.mblogtype==1 and .data.mblogtypename=="广告"'
assert expr.count(needle)==1
extra=' or (.data.readtimetype=="adMblog" and (.itemExt|type)=="object" and (.itemExt.adCountInfo|type)=="object" and .itemExt.adCountInfo.isAd==true and ((.data.content_auth_info|type)!="object" or .data.content_auth_info.content_auth_title!="荐读") and ((.data.content_auth_info_dark|type)!="object" or .data.content_auth_info_dark.content_auth_title!="荐读"))'
newexpr=expr.replace(needle,extra+needle)
lines[idx]=line[:m.start(1)]+json.dumps(newexpr,ensure_ascii=False)+line[m.end(1):]
new=''.join(lines)
assert len([1 for a,b in zip(old.splitlines(),new.splitlines()) if a!=b])==1
P('formal.plugin').write_text(new,encoding='utf8')
def jq(e,obj):
 r=subprocess.run(['jq','-c',e],input=json.dumps(obj,ensure_ascii=False,separators=(',',':')),text=True,capture_output=True,check=True);return json.loads(r.stdout)
def parse(r):
 c=r['content'];return json.loads(base64.b64decode(c['text']) if c.get('encoding')=='base64' else c['text'])
evidence=[];total=0;before_removed=0;new_removed=0;normal=0;assertions=0
j=json.load(open('capture.har'))
for n,e in enumerate(j['log']['entries'],1):
 if urllib.parse.urlsplit(e['request']['url']).path!='/2/statuses/container_timeline_hot':continue
 a=parse(e['response']['_loonOriginal']);b=parse(e['response'])
 exact=lambda x:isinstance(x,dict) and x.get('category')=='feed' and isinstance(x.get('data'),dict) and x['data'].get('item_category')=='status' and x['data'].get('is_ad')==1 and isinstance(x['data'].get('promotion'),dict) and isinstance(x['data'].get('ad_object'),dict)
 ads=[x for x in a['items'] if exact(x)]
 remain=[x for x in b['items'] if exact(x)]
 out=jq(newexpr,b)
 expected=dict(b,items=[x for x in b['items'] if not exact(x)])
 assert out==expected,(n,len(b['items']),len(out['items']))
 assert jq(newexpr,out)==out
 assert jq(expr,b)==b
 assertions+=3
 # Apply only actual matched rule sequence, old vs new; compare all fields.
 pre=a;post=a
 for l in e['_loon']['rewrite']:
  q=re.search(r'response\.json\.jq\((".*")\)',l)
  if not q:continue
  q=json.loads(q.group(1));pre=jq(q,pre);post=jq(newexpr if 'weibo_feed_brand_ad' in l else q,post)
 assert pre==b,(n,'original replay mismatch')
 assert post==out,(n,'new chain mismatch')
 assertions+=2
 total+=len(ads);before_removed+=len(ads)-len(remain);new_removed+=len(ads);normal+=len(out['items']);evidence.append(dict(entry=n,raw_items=len(a['items']),old_items=len(b['items']),new_items=len(out['items']),raw_ads=len(ads),old_remaining=len(remain),new_remaining=sum(exact(x) for x in out['items'])))
# Synthetic protect normal/unknown and independent switches. One target template sanitized from actual ad: no user/source IDs.
target={'category':'feed','data':{'item_category':'status','is_ad':1,'mblogtype':1,'readtimetype':'adMblog','promotion':{},'ad_object':{},'content_auth_info':{'content_auth_title':'广告'},'content_auth_info_dark':{'content_auth_title':'广告'}},'itemExt':{'adCountInfo':{'isAd':True}}}
def case(x,remove):
 global assertions
 root={'items':[x],'other':{'preserve':True}};assert jq(newexpr,root)==dict(root,items=[] if remove else [x]);assertions+=1
import copy
case(target,True)
for field,value in [('is_ad',0),('readtimetype','mblog'),('promotion',None),('ad_object',None),('item_category','normal')]:
 x=copy.deepcopy(target);x['data'][field]=value;case(x,False)
x=copy.deepcopy(target);x['itemExt']['adCountInfo']['isAd']=False;case(x,False)
x=copy.deepcopy(target);x['category']='card';case(x,False)
x=copy.deepcopy(target);x['data']['content_auth_info']['content_auth_title']='荐读';x['data']['content_auth_info_dark']['content_auth_title']='荐读';case(x,False)
case({'category':'feed','data':{'item_category':'status','text':'广告','ad_state':1}},False)
case(None,False)
assert jq(newexpr,{'items':None})=={'items':None};assertions+=1
print('PASS',assertions,'raw ads',total,'old removed',before_removed,'new removed',new_removed,'normal',normal)
audit={'har':'1541_1798617863456.har','uploaded_beijing':'2026-12-30 16:06:56','bytes':P('capture.har').stat().st_size,'requests':len(j['log']['entries']),'endpoint':'/2/statuses/container_timeline_hot','rows':evidence,'total_ad':total,'prior_removed':before_removed,'new_removed':new_removed,'normal_preserved':normal,'assertions':assertions,'source_sha1':hashlib.sha1(old.encode()).hexdigest(),'candidate_sha1':hashlib.sha1(new.encode()).hexdigest(),'only_one_rule_changed':True,'real_device_after_update':'pending'}
P('audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n')
