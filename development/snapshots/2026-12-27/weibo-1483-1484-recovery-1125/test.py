import json,base64,re,subprocess,copy,sys
from pathlib import Path
root=Path('/tmp/wbpic')
old=(root/'splash/after.plugin').read_text()
needle='(.category == \\"card\\" and .data.card_type == 222 and (.data.feedback_button | type) == \\"object\\")'
# jq literal escaped for plugin
newbranch='(.category == \\"card\\" and .data.card_type == 230 and (.data.close_button | type) == \\"object\\" and (.data.video_info.video | type) == \\"object\\" and (.data.promotion.mark | type) == \\"string\\" and (.data.promotion.mark | contains(\\"_reallog_mark_ad:\\")))'
assert old.count(needle)==1
cand=old.replace(needle,needle+' or '+newbranch).replace('2026-12-27 11:07','2026-12-27 11:24')
# compare only exact expected content delta
assert cand.replace(newbranch+' or ','') != old # exact branch is appended instead
assert cand.count('[Script]')==1
assert cand.split('[Script]')[1].split('[Rewrite]')[0]==old.split('[Script]')[1].split('[Rewrite]')[0]
assert cand.split('[Mitm]')[1]==old.split('[Mitm]')[1]
def jqbody(p):
 l=next(x for x in p.splitlines() if x.startswith('response if ${detail_ad}'))
 return json.loads(l.split('response.json.jq(',1)[1][:-1])
def run(j,code):
 return json.loads(subprocess.check_output(['jq','-c',code],input=json.dumps(j,ensure_ascii=False).encode()))
a=jqbody(old);b=jqbody(cand)
real=removed=0;shape=None
for n in range(1480,1485):
 es=json.load(open(root/f'{n}.har'))['log']['entries']
 for i,e in enumerate(es):
  if not re.match(r'^https://api\.weibo\.cn/2/statuses/container_detail(?:\?|$)',e['request']['url']) or e['response']['status']!=200:continue
  for c in [e['response']['content'],e['response'].get('_loonOriginal',{}).get('content',{})]:
   try:j=json.loads(base64.b64decode(c['text']) if c.get('encoding')=='base64' else c['text'])
   except:continue
   x=run(j,a);y=run(j,b);real+=1
   expect=copy.deepcopy(x)
   items=expect.get('pageHeader',{}).get('data',{}).get('items',[])
   if isinstance(items,list):
    for entry in items:
     d=entry.get('data',{}) if isinstance(entry,dict) else {}
     if isinstance(d,dict) and entry.get('category')=='card' and d.get('card_type')==230 and d.get('is_ad_card')==1 and d.get('is_detail') is True and isinstance(d.get('close_button'),dict) and isinstance(d.get('video_info',{}).get('video'),dict) and '_reallog_mark_ad:' in d.get('promotion',{}).get('mark',''):
      removed+=1;shape=copy.deepcopy(entry);items.remove(entry);break
   assert y==expect,(n,i)
   assert run(y,b)==y
assert removed==6,(removed,real)
assert shape
# 8 protection counterexamples from real shape; normal video, wrong card type, etc.
for k,val in [('is_ad_card',0),('is_detail',False),('card_type',231),('close_button',None),('video_info',{}),('promotion',{}),('promotion',{'mark':'ordinary'}),('is_ad_card','1')]:
 x=copy.deepcopy(shape);x['data'][k]=val;j={'pageHeader':{'data':{'items':[x]}}};assert run(j,b)==run(j,a)
(root/'reg/after.plugin').write_text(cand)
(root/'reg/detail.jq').write_text(b+'\n')
print('real copies',real,'new removed',removed,'idempotence',real,'negative',8,'scripts byte-identical; MitM byte-identical')
