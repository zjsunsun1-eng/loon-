import json,re,copy,subprocess
from pathlib import Path
old=Path("rollback.plugin").read_text().splitlines();new=Path("candidate.plugin").read_text().splitlines()
assert all(x in new for x in old if not x.startswith("#!date="))
diff=[x for x in new if x not in old];assert len(diff)==7
keys=["weibo_search_ads","weibo_search_lottery","weibo_search_realtime_floor"]
lines=[next(x for x in diff if x.startswith("response if ${"+k+"}")) for k in keys]
exprs=[json.loads(x.split("response.json.jq(",1)[1][:-1]) for x in lines]
regex=lines[0].split(" ~= /",1)[1].split("/ &&",1)[0].replace(r"\/", "/")
def run(o,mask=7,url="https://api.weibo.cn/2/searchall?page=2",status=200):
 if status!=200 or not re.search(regex,url):return copy.deepcopy(o)
 data=json.dumps(o,ensure_ascii=False).encode()
 for i,e in enumerate(exprs):
  if mask&(1<<i):data=subprocess.run(["jq","-c",e],input=data,capture_output=True,check=True).stdout
 return json.loads(data)
def feed(**kw):return {"category":"feed","data":{"item_category":"status","text":"正文","page_info":{"media_info":{"id":12345678901234567890}},"buttons":[{"name":"评论"}],**kw}}
ad=feed(is_ad=1,ad_state=1,mblogtype=1,promotion={"object":1},ad_object={"a":1},content_auth_info={"content_auth_title":"广告"},content_auth_info_dark={"content_auth_title":"广告"})
organic=feed(is_ad=0,ad_state=1,mblogtype=1,promotion={},ad_object={},content_auth_info={"content_auth_title":"广告"})
lot={"name":"微博抽奖公示","desc":"微博抽奖平台全程监督","type":0,"origin_object_type":"common","url":"sinaweibo://notice","buttons":[{"name":"查看结果"}],"img":"pic"}
other={"name":"正常业务","type":0,"origin_object_type":"common","buttons":[]}
disc={"title_contents":[{"content":"还有52条实时微博"}],"floor_head_contents":[{"content":"实时微博"}],"buttons":[{"title":"讨论"},{"title":"问智搜"}]}
card={"category":"card","data":{"card_type":291,**disc}}
footer={"type":"searchResult","data":{"menus":[{"name":"参与讨论"},{"name":"正常隐藏项"},{"name":"问智搜问答"}],"has_post_menu":1}}
def scene(items,cid="100103type=1&q=x",df=True,ft=True):
 d={"items":items,"pageData":{"containerid":cid,"params":{"next":"a"}},"channelInfo":{"channels":[{"name":"综合"},{"name":"智搜"},{"name":"实时"}],"channelConfig":{"selectInfo":{"tabKey":"all"}}},"loadedInfo":{"serviceMap":{"other":{"x":1}}},"moreInfo":{"params":{"cursor":12345678901234567890}}}
 if df:d["loadedInfo"]["serviceMap"]["discuss_floor"]=disc
 if ft:d["footer"]=footer
 return d
base=scene([ad,organic,feed(common_struct=[lot,other],url_struct=[{"url_title":"微博抽奖公示"}]),feed(common_struct=[lot]),card,feed(text="广告和抽奖公示只是正文文字"),{"category":"card","data":{"card_type":291,"title_contents":[{"content":"普通卡"}],"buttons":[],"floor_head_contents":[]}}])
def expected(mask,x):
 p=copy.deepcopy(x)
 if mask&1:p["items"]=[i for i in p["items"] if i!=ad]
 if mask&2:
  for it in p["items"]:
   d=it.get("data",{})
   if d.get("common_struct") and lot in d["common_struct"]:
    d["common_struct"]=[x for x in d["common_struct"] if x!=lot]
    if not d["common_struct"]:del d["common_struct"]
 if mask&4 and p["pageData"]["containerid"].startswith("100103type=1&"):
  p["items"]=[i for i in p["items"] if i!=card]
  p["loadedInfo"]["serviceMap"].pop("discuss_floor",None)
  p.pop("footer",None)
 return p
n=0
for cid in ["100103type=1&q=x","100103type=2&q=x","100103type=10&q=x"]:
 for mask in range(8):
  a=copy.deepcopy(base);a["pageData"]["containerid"]=cid;b=expected(mask,a)
  assert run(a,mask)==b;n+=1
  assert run(b,mask)==b;n+=1
  for url in ("https://api.weibo.cn/2/searchallx","https://api.weibo.cn/2/statuses/container_timeline_hot","https://other.invalid/2/searchall"):
   assert run(a,mask,url=url)==a;n+=1
  assert run(a,mask,status=404)==a;n+=1
for x in [None,{},[],3,"bad",{"items":{}},{"pageData":{"containerid":"100103type=1"},"items":"bad"}]:
 assert run(x)==x;n+=1
mal=scene([feed(common_struct=[{"name":"微博抽奖公示","desc":"其他用途","type":0,"origin_object_type":"common","url":"x","buttons":[]}]),feed(is_ad=True,promotion={},ad_object={},ad_state=1,mblogtype=1),{"category":"card","data":{"card_type":291,"title_contents":[]}}],df=False,ft=False)
assert run(mal)==mal;n+=1
print(f"{n} synthetic checks including 3 switch combos, protected normal card/media/links/pagination/noncomprehensive footer")
