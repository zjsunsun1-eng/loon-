import json,subprocess,copy,base64,urllib.parse,sys
from pathlib import Path
JQ=Path(__file__).parent/'banner.jq'
def run(j):return json.loads(subprocess.check_output(['jq','-c','-f',str(JQ)],input=json.dumps(j).encode()))
def get(c):
 try:return json.loads(base64.b64decode(c['text']) if c.get('encoding')=='base64' else c['text'])
 except:return None
real=changed=rawchanged=0;target=None
for name in sys.argv[1:]:
 h=json.load(open(name))
 for i,e in enumerate(h['log']['entries']):
  if urllib.parse.urlparse(e['request']['url']).path!='/2/statuses/container_detail':continue
  for raw,c in [(False,e['response']['content']),(True,e['response'].get('_loonOriginal',{}).get('content',{}))]:
   j=get(c)
   if j is None:continue
   o=run(j);real+=1;assert run(o)==o
   if j!=o:
    expected=copy.deepcopy(j);g=expected['pageHeader']['data']['items'];removed=[a for a in g if a not in o['pageHeader']['data']['items']];assert len(removed)==1 and removed[0]['items'][1]['data']['card_type']==22
    g.remove(removed[0]);assert o==expected
    assert '1482' in name and i==20
    changed+=1;rawchanged+=raw
    if not raw:target=j
assert (real,changed,rawchanged)==(30,2,1)
j=target
mutators=[lambda x:x['header']['dot'].__setitem__('iconUrl','https://h5.sinaimg.cn/other.png'),lambda x:x['header']['dot']['click'].__setitem__('removeSection',False),lambda x:x['items'][1]['data'].__setitem__('card_ad_style',0),lambda x:x['items'][1]['data'].__setitem__('card_type',10),lambda x:x['items'][1]['data'].__setitem__('is_detail',False),lambda x:x['items'][1]['data']['actionlog'].__setitem__('ext','type:different|other:a'),lambda x:x['items'][1]['data']['pic_items'][0].__setitem__('scheme','https://example.com/other'),lambda x:x['items'].append({'category':'card','data':{'card_type':10}})]
for m in mutators:
 q=copy.deepcopy(j);m(q['pageHeader']['data']['items'][2]);assert run(q)==q
for k in ['header','card']:
 for v in [None,'','click_type:close|bloguid:1','type:','bad']:
  q=copy.deepcopy(j);g=q['pageHeader']['data']['items'][2];d=g['header']['dot']['click']['actionlog'] if k=='header' else g['items'][1]['data']['actionlog'];d['ext']=v;assert run(q)==q
q=copy.deepcopy(j);q['pageHeader']['data']['items'][2]['header']['title']['content']='另一标题';assert len(run(q)['pageHeader']['data']['items'])==2
q=copy.deepcopy(j);x=q['pageHeader']['data']['items'][2];x['header']['dot']['click']['actionlog']['ext']='click_type:close|type:newcampaign|bloguid:1';x['items'][1]['data']['actionlog']['ext']='type:newcampaign|bloguid:1';assert len(run(q)['pageHeader']['data']['items'])==2
for x in [{},None,{'pageHeader':{'data':{'items':[{'category':'group','type':'vertical'}]}}}]:assert run(x)==x
print('30 actual originals/rewrites: 2 target only, 28 unchanged, 30 idempotent. 18 protective, 2 rotation, 3 malformed passed.')
