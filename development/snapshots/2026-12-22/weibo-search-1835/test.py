import copy,json,re,subprocess
from pathlib import Path
old=Path("rollback.plugin").read_text().splitlines()
new=Path("candidate.plugin").read_text().splitlines()
assert all(x in new for x in old if not x.startswith("#!date="))
diff=[x for x in new if x not in old]; assert len(diff)==3
line=next(x for x in diff if x.startswith("response if"))
expr=json.loads(line.split("response.json.jq(",1)[1][:-1])
assert expr==Path("candidate.jq").read_text().strip()
regex=line.split(" ~= /",1)[1].split("/ &&",1)[0].replace(r"\/", "/")
def run(x,enabled=True,status=200,url="https://api.weibo.cn/2/searchall?page=1"):
 if not enabled or status!=200 or not re.search(regex,url):return copy.deepcopy(x)
 return json.loads(subprocess.run(["jq","-c",expr],input=json.dumps(x,ensure_ascii=False).encode(),capture_output=True,check=True).stdout)
def card(n,**d):return {"category":"card","data":{"card_type":n,**d}}
def gp(t,items):return {"category":"group","type":t,"items":items,"style":{"keep":1}}
def main(items,cid="100103type=1&q=anything",labels=True):
 x={"items":items,"pageData":{"containerid":cid,"params":{"cursor":17}},"channelInfo":{"channels":[{"name":"综合"},{"name":"智搜"},{"name":"实时"},{"name":"图片"}],"channelConfig":{"selectInfo":{"tabKey":"all","flowId":"secret-placeholder"}}},"navigationBar":{"type":"search","data":{"title":"q"}},"navInfo":{"cardlist_menus":[{"type":"main","name":"收藏"}]},"loadedInfo":{"serviceMap":{"other":{"value":2}}},"footer":{"type":"load","next":12345678901234567890},"moreInfo":{"params":{"p":2}}}
 if labels:x["loadedInfo"]["serviceMap"]["filter_label_data"]={"labels":[{"content":"全部"},{"content":"AAA"}],"style":{}}
 return x
ai=card(236,wboxParam={"titleCardData":{"user":{"screen_name":"微博智搜"},"category_title_tips":"任何文案"},"text":"任意问题"})
ag=gp("vertical",[ai,card(197),card(6)])
direct=gp("grid",[{"category":"dynamic","type":"search_direct_item","data":{"title":"超话"}}])
account=gp("vertical",[card(10,user={"screen_name":"whatever"},buttons=[]),{"category":"dynamic","type":"searchLine","data":{"line":1}}])
q={"category":"cell","type":"arrayText","arrayText":{"title":"问题"},"click":{},"cate_id":"x"}
span={"category":"cell","type":"span","span":{}}
normal={"category":"feed","data":{"item_category":"status","user":{"screen_name":"微博智搜"},"text":"正文AI关键词","pics":[{"id":12345678901234567890}]}}
other=gp("vertical",[card(10,user={"screen_name":"someone"},buttons=[]),{"category":"feed","data":{"text":"正常"}}])
unknown=card(236,wboxParam={"titleCardData":{"user":{"screen_name":"普通作者"}}})
mixed=gp("vertical",[ai,normal,card(6)])
normalCard=card(236,wboxParam={"titleCardData":{"user":{"screen_name":"其他"}},"other":{"titleCardData":{"user":{"screen_name":"微博智搜"}}}})
tests=[([direct,ag,normal],[normal]),([account,direct,ag,normal],[normal]),([span,q,ai,normal],[normal]),([normal,q,ai,normal],[normal,normal]),([normal,q,unknown,span],[normal,q,unknown,span]),([unknown,mixed,other,normal,normalCard],[unknown,mixed,other,normal,normalCard]),([q,span,normal],[q,span,normal]),([gp("grid",[]),normal],[gp("grid",[]),normal]),([gp("grid",[{"category":"dynamic","type":"search_direct_item","data":{}},normal]),normal],[gp("grid",[{"category":"dynamic","type":"search_direct_item","data":{}},normal]),normal])]
count=0
for items,expected_items in tests:
 for labels in (True,False):
  a=main(items,labels=labels); b=main(expected_items,labels=False)
  assert run(a)==b;count+=1
  assert run(b)==b;count+=1
  assert run(a,enabled=False)==a;count+=1
  assert run(a,status=500)==a;count+=1
  for cid in ("100103type=2&q=x","100103type=10&q=x","different","100103type=1wrong",None):
   t=main(items,cid=cid,labels=labels);assert run(t)==t;count+=1
  for u in ("https://api.weibo.cn/2/searchall_more","https://api.weibo.cn/2/cardlist","https://different.example/2/searchall"):
   assert run(a,url=u)==a;count+=1
for cid in ("100103type%3D1%26q=x","100103type=1"):
 a=main([direct,normal],cid=cid); assert run(a)==main([normal],cid=cid,labels=False);count+=1
for x in [None,[],{},{"items":{}},{"pageData":{"containerid":"100103type=1"},"items":"bad"}]:
 assert run(x)==x;count+=1
print(f"{count} synthetic checks; main navigation, pagination, normal results and non-comprehensive tabs preserved")
