# 本地私有回放，原始HAR不得提交。
import json,base64,subprocess,copy,urllib.parse,sys
from pathlib import Path
root=Path(__file__).parent
def run(j):return json.loads(subprocess.check_output(['jq','-c','-f',str(root/'compact.jq')],input=json.dumps(j).encode()))
total=changed=unchanged=0;target=False
for name in sys.argv[1:]:
 h=json.load(open(name))
 for i,e in enumerate(h['log']['entries']):
  if urllib.parse.urlparse(e['request']['url']).path!='/2/statuses/container_detail':continue
  c=e['response']['content'];j=json.loads(base64.b64decode(c['text']) if c.get('encoding')=='base64' else c['text']);o=run(j);total+=1;s=j['detailInfo']['status']
  if o!=j:
   ident=s['pic_ids'][0];expected=copy.deepcopy(j);old=expected['detailInfo']['status']['pic_infos'][ident]['large'];before=(old['width'],old['height']);old['width']=round(old['width']*2/3);old['height']=round(old['height']*2/3)
   assert expected==o and s['pic_num']==1;changed+=1
   if '1481' in name and i==50:assert before==(960,1023) and (old['width'],old['height'])==(640,682);target=True
  else:unchanged+=1
  assert run(o)==o
assert (total,changed,unchanged,target)==(12,8,4,True)
for j in [{},[],{"detailInfo":{"status":{"pic_num":1}}},None]:assert run(j)==j
print('12 real details, 8 only width/height, 4 unchanged, 12 idempotence, 4 malformed passed')
