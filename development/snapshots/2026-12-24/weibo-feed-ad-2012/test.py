import json,base64,gzip,subprocess,copy,pathlib,urllib.parse,re,hashlib
P=pathlib.Path('.')
raw=(P/'input/1433_1798113896993.har').read_bytes()
entries=json.loads(raw)['log']['entries']
count=0
def run(expr,obj):
 global count
 count+=1
 p=subprocess.run(['jq','-c','-f',str(expr)],input=json.dumps(obj,ensure_ascii=False),text=True,capture_output=True)
 assert p.returncode==0,p.stderr[:200]
 return json.loads(p.stdout)
def body(e):
 c=e['response']['content'];s=c.get('text','');b=base64.b64decode(s) if c.get('encoding')=='base64' else s.encode();return json.loads(gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b)
def eligible(x):
 d=x.get('data',{}) if isinstance(x,dict) else {}
 return isinstance(d,dict) and x.get('category')=='feed' and d.get('item_category')=='status' and type(d.get('is_ad')) is int and d['is_ad']==1 and isinstance(d.get('promotion'),dict) and isinstance(d.get('ad_object'),dict) and type(d.get('ad_state')) is int and d['ad_state']==1 and type(d.get('mblogtype')) is int and d['mblogtype']==1 and d.get('mblogtypename')=='广告' and d.get('readtimetype')=='adMblog' and x.get('itemExt',{}).get('adCountInfo',{}).get('isAd') is True
old,new=P/'old.jq',P/'new.jq'
matches=[];preserved=0;real=0
for i,e in enumerate(entries):
 u=urllib.parse.urlsplit(e['request']['url'])
 if u.hostname!='api.weibo.cn' or u.path not in ('/2/statuses/container_timeline_hot','/2/statuses/container_timeline') or e['response']['status']!=200:continue
 x=body(e);before=run(old,x);after=run(new,x)
 expected=copy.deepcopy(before);expected['items']=[it for it in before['items'] if not eligible(it)]
 assert after==expected
 assert run(new,after)==after
 removed=[j for j,it in enumerate(x['items']) if eligible(it) and it in before['items']]
 matches.append({'request_index':i,'time':e['startedDateTime'],'path':u.path,'before_items':len(before['items']),'after_items':len(after['items']),'new_removed_indices':removed})
 real+=1;preserved+=len(after['items'])
assert real==5 and sum(len(x['new_removed_indices']) for x in matches)==5
sample={'category':'feed','data':{'item_category':'status','is_ad':1,'ad_state':1,'mblogtype':1,'mblogtypename':'广告','readtimetype':'adMblog','promotion':{},'ad_object':{},'ad_marked':False,'content_auth_info':{'content_auth_title':''},'content_auth_info_dark':{'content_auth_title':''},'source':'微博网页版','text':'测试文本'},'itemExt':{'adCountInfo':{'isAd':True}}}
assert run(old,{'items':[sample]})=={'items':[sample]}
assert run(new,{'items':[sample]})=={'items':[]}
for key in ['is_ad','ad_state','mblogtype','mblogtypename','readtimetype','promotion','ad_object','item_category']:
 z=copy.deepcopy(sample);del z['data'][key];assert run(new,{'items':[z]})=={'items':[z]}
for v in [False,1,'true',None]:
 z=copy.deepcopy(sample);z['itemExt']['adCountInfo']['isAd']=v;assert run(new,{'items':[z]})=={'items':[z]}
for v in [None,{},[],{'items':None},{'items':[None,1,'text',{},sample]}]:
 assert run(new,v)==({'items':[None,1,'text',{}]} if isinstance(v,dict) and isinstance(v.get('items'),list) else v)
# legacy brand and two-theme ads still filtered
for key,val in [('source','微博品牌推荐'),('page_info',{})]:
 z=copy.deepcopy(sample);del z['itemExt'];z['data'][key]=val
 assert run(new,{'items':[z]})==run(old,{'items':[z]})=={'items':[]}
oldlines=(P/'formal-before.plugin').read_text().splitlines();newlines=(P/'formal.plugin').read_text().splitlines()
assert len(oldlines)==len(newlines)
changed=[i for i,(a,b) in enumerate(zip(oldlines,newlines)) if a!=b];assert len(changed)==2 and oldlines[changed[0]].startswith('#!date=') and 'weibo_feed_brand_ad' in oldlines[changed[1]]
report={'source_file':'1433_1798113896993.har','uploaded_beijing':'2026-12-24 20:07:27','size_bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest(),'request_count':len(entries),'real_feed_responses':real,'new_removed':sum(len(x['new_removed_indices']) for x in matches),'unchanged_surviving_items':preserved,'jq_calls':count,'matches':matches,'scope':'仅原生jq品牌广告开关的精准分支，无正文、用户或凭证写出；真机待验','source_schema_example':sample}
(P/'evidence.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='source_schema_example'},ensure_ascii=False))
