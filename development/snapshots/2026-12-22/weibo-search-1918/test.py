import json, copy, re, subprocess
from pathlib import Path
src=Path("replay.py").read_text().split('try:\n    directory=Path(sys.argv[2])')[0]
exec(src)
def c(n,**d):return {"category":"card","data":{"card_type":n,**d}}
def g(xs):return {"category":"group","type":"vertical","items":xs,"unknown_group":99}
def dynamic(**d):return {"category":"dynamic","data":d}
def row(s):return dynamic(arrow={},icon={},title={"contents":[{"content":s}]})
a=c(236,wboxParam={"titleCardData":{"user":{"screen_name":"微博智搜"}}})
ad=g([a,c(197)])
oldad=g([a,c(197),c(6)])
d={"title_contents":[{"content":"918人正在讨论"}],"floor_head_contents":[{"content":"测试"}],"buttons":[{"title":"参与讨论"},{"title":"问智搜"}]}
o=c(236,wboxParam={"discussion_opinions":[{"text":"意见"}],"opinion_change":1})
feed={"category":"feed","data":{"item_category":"status","text":"微博智搜 热搜TOP5 正在讨论", "page_info":{"media_info":{"id":12345678901234567890}}}}
mixed=g([c(291,**d),o,feed]);empty=g([c(291,**d),o])
rank=g([dynamic(icons=[],text="标题"),{"category":"cell","type":"arrayText","arrayText":{"contents":[]}},{"category":"cell","type":"span"},row("热搜TOP1"),row("社会TOP2"),c(6,desc="查看更多"),c(197)])
other=copy.deepcopy(rank);other["items"][3]=row("热门话题");mixedrank=copy.deepcopy(rank);mixedrank["items"].insert(-2,feed)
ordinary=c(236,wboxParam={"titleCardData":{"user":{"screen_name":"普通用户"}}})
wrong=g([ordinary,c(197)]); unrelated=g([o,feed]); malformed={"category":"card","data":{"card_type":291,"buttons":[]}}
def scene(cid):return {"pageData":{"containerid":cid,"cursor":999},"channelInfo":{"channels":["综合","智搜","实时"]},"navInfo":{"x":1},"loadedInfo":{"serviceMap":{"discuss_floor":d,"unknown":{"x":1}}},"items":[ad,oldad,mixed,empty,rank,other,mixedrank,wrong,unrelated,malformed,feed],"unknown":987}
def run(obj,mask,url="https://api.weibo.cn/2/searchall?q=x",status=200):
 if status!=200 or not re.match(r"^https://api\.weibo\.cn/2/searchall(?:\?|$)",url):return copy.deepcopy(obj)
 raw=json.dumps(obj,ensure_ascii=False).encode()
 for bit in range(2):
  if mask&(1<<bit):raw=apply(raw,EXPRS[bit+2])
 return json.loads(raw)
n=0
for cid in ("100103type=1&q=x","100103type%3D1%26q=x","100103type=10&q=x","100103type=2&q=x"):
 for mask in range(4):
  x=scene(cid);exp=copy.deepcopy(x)
  if cid in ("100103type=1&q=x","100103type%3D1%26q=x"):
   if mask&1:
    exp["loadedInfo"]["serviceMap"].pop("discuss_floor")
    exp["items"][2]["items"]=[feed];exp["items"].pop(3)
   if mask&2:
    exp["items"]=[v for v in exp["items"] if v not in (ad,oldad,rank)]
  got=run(x,mask);assert got==exp,(cid,mask);n+=1
  assert run(got,mask)==got;n+=1
  for u in ("https://api.weibo.cn/2/searchallx","https://api.weibo.cn/2/statuses/container_detail","https://elsewhere.com/2/searchall"):
   assert run(x,mask,u)==x;n+=1
  assert run(x,mask,status=500)==x;n+=1
for v in (None,[],3,"invalid",{},{"pageData":{"containerid":"100103type=1"},"items":{}}, {"pageData":{"containerid":"100103type=1"},"items":[None,1,"none"]}):
 assert run(v,3)==v;n+=1
print(n,"synthetic checks passed")

