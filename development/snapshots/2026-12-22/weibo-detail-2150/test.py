import json,subprocess,re,copy
from pathlib import Path
d=Path(__file__).parent
def rules(p):
 r={}
 for l in p.read_text().splitlines():
  if l.startswith('response if') and 'response.json.jq(' in l:
   k=l.split('${',1)[1].split('}')[0]
   if k in ['detail_ad','weibo_detail_related_author','weibo_feed_hot_comment']:r[k]=json.loads(l.split('response.json.jq(',1)[1][:-1])
 return r
r=rules(d/'candidate.plugin')
def jq(k,v):return json.loads(subprocess.check_output(['jq','-c',r[k]],input=json.dumps(v).encode()))
def card(n,**kw):return {'category':'card','data':{'card_type':n,**kw}}
def group(*items):return {'category':'group','type':'vertical','items':list(items)}
def detail(*items):return {'pageHeader':{'data':{'items':list(items)}},'detailInfo':{'status':{'text':'normal','id':9223372036854775807}},'next':'preserve'}
ad={'category':'wboxcard','data':{'card_type':236,'is_ad_card':1,'is_detail':True,'promotion':{},'wboxParam':{'cardData':{'card_type':222,'ad_source':'汇川','is_ad_card':1,'promotion':{},'feedback_button':{},'pic':'image'}}}}
# jq numeric precision behavior: normal text/fields identical, current runtime jq may preserve lexeme in installed jq 1.7
normal={'category':'detail','type':'status'}
a=detail(normal,ad);expected=detail(normal);assert jq('detail_ad',a)==expected
for change in ['ad_source','is_ad_card','promotion','feedback_button','pic']:
 b=copy.deepcopy(ad);b['data']['wboxParam']['cardData'].pop(change);assert jq('detail_ad',detail(normal,b))==detail(normal,b)
g=group(card(4,is_detail=True,desc='推荐关注博主'),card(143,is_detail=True),card(30,is_detail=True,user={},buttons=[]))
assert jq('weibo_detail_related_author',detail(normal,g))==detail(normal)
for i in range(3):
 b=copy.deepcopy(g);b['items'][i]['data']['card_type']=9;assert jq('weibo_detail_related_author',detail(normal,b))==detail(normal,b)
s={'comment_list':[{'item_category':'comment'}],'comment_info':{},'comment_like_type':2,'comment_like_icon':'i','scheme':'s'}
feed={'category':'feed','data':{'item_category':'status','comment_summary':s,'text':'normal','pic_infos':{'a':1},'id':9223372036854775807}}
v={'items':[feed],'page':'next'};out=jq('weibo_feed_hot_comment',v);exp=copy.deepcopy(v);del exp['items'][0]['data']['comment_summary'];assert out==exp
for k in ('comment_list','comment_info','comment_like_icon','scheme'):
 b=copy.deepcopy(v);del b['items'][0]['data']['comment_summary'][k];assert jq('weibo_feed_hot_comment',b)==b
print('jq target+negative 15 groups passed')
