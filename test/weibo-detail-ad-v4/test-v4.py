"""Offline assertions of the shipped jq expression. No external data or traffic."""
from pathlib import Path
import copy,json,re,subprocess,sys
p=Path(sys.argv[1]).read_text()
rw=p.split('[Rewrite]\n',1)[1].split('\n\n',1)[0]
assert rw.count('\n')==0
f=json.loads(rw.split('response.json.jq(',1)[1][:-1])
src=r'https://api.weibo.cn/2/statuses/container_detail'
url_rx=re.search(r'\$\{url\} ~= /(.*)/ &&',rw)[1]
n=0
def pass_test(condition):
 global n
 assert condition,n+1
 n+=1
def run(o,url=src,status=200,enabled=True,hot=False,reverse=False):
 if not (enabled and status==200 and re.search(url_rx,url)) and not hot:return o
 funcs=[]
 if enabled and status==200 and re.search(url_rx,url):funcs.append(f)
 if hot:funcs.append('.pageHeader.data.items |= map(select(.data.itemid != "top_searching"))')
 if reverse:funcs.reverse()
 data=json.dumps(o,separators=(',',':')).encode()
 for fun in funcs:data=subprocess.check_output(['jq','-c',fun],input=data)
 return json.loads(data)
marker=dict(promotion={},is_ad_card=1,is_detail=True)
image={'category':'wboxcard','data':dict(marker,card_type=236,wboxParam={'cardData':{'card_type':224,'is_ad_card':1,'promotion':{},'feedback_button':{},'pic':'fixture-only'}})}
video={'category':'wboxcard','data':dict(marker,card_type=236,wboxParam={'cardData':{'ad_video':{}}})}
legacy={'category':'card','data':dict(marker,card_type=222,feedback_button={})}
trend={'category':'card','data':{'itemid':'top_searching'}}
plain={'category':'detail','data':{'card_type':236,'title':'fixture'}}
def fixture(*cards):
 return {'ids':[9223372036854775806,9223372036854775807], 'pageHeader':{'data':{'items':list(cards),'cursor':'fixture'}},'detailInfo':{'text':'fixture'},'share':{'ok':True},'comments':[1]}
for positive in (image,video,legacy):
 pass_test(run(fixture(plain,positive))==fixture(plain))
for key,val in [('card_type',225),('is_ad_card',0),('promotion',None),('feedback_button',[]),('pic',''),('pic',123)]:
 t=copy.deepcopy(image)
 t['data']['wboxParam']['cardData'][key]=val
 pass_test(run(fixture(plain,t))==fixture(plain,t))
for key,val in [('card_type',235),('is_detail',False),('is_ad_card','1'),('promotion',[])]:
 t=copy.deepcopy(image)
 t['data'][key]=val
 pass_test(run(fixture(t))==fixture(t))
pass_test(run(fixture({**image,'category':'card'}))==fixture({**image,'category':'card'}))
for url in (src+'_comment',src+'_v2',src+'/',src.replace('api.weibo.cn','m.weibo.cn')):
 pass_test(run(fixture(image),url=url)==fixture(image))
pass_test(run(fixture(image),status=304)==fixture(image))
pass_test(run(fixture(image,trend,plain),enabled=False,hot=True)==fixture(image,plain))
pass_test(run(fixture(image,trend,plain))==fixture(trend,plain))
pass_test(run(fixture(image,trend,plain),hot=True)==run(fixture(image,trend,plain),hot=True,reverse=True)==fixture(plain))
pass_test(run(fixture(image),url=src+'?fixture=1')==fixture())
pass_test(run(fixture(image,video,legacy,plain))==fixture(plain))
pass_test(run(run(fixture(image,plain)))==fixture(plain))
for o in ({'unrelated':True},{'pageHeader': {'data': {'items': {}}}}, {'pageHeader':None}, fixture(None,plain)):
 pass_test(run(o)==o)
pass_test('detail_ad = switch,true' in p and '#!loon_version=3.5.4(1028)' in p and '[MITM]\nhostname = api.weibo.cn' in p and '[Script]' not in p)
print(f'{n}/{n} offline checks passed')
