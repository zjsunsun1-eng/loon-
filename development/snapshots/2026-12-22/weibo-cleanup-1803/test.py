import copy,json,re,subprocess
from pathlib import Path
old=Path("rollback.plugin").read_text()
new=Path("candidate.plugin").read_text()
changes=[(a,b) for a,b in zip(old.splitlines(),new.splitlines()) if a!=b]
assert len(old.splitlines())==len(new.splitlines()) and len(changes)==3
assert changes[0][0].startswith("#!date=")
assert changes[1][0].startswith("weibo_feed_activity_chips = switch,true,")
assert changes[1][1].startswith("weibo_feed_activity_chips = switch,true,")
assert changes[2][0].split(" then ")[0]==changes[2][1].split(" then ")[0]
assert old.split("[Mitm]",1)[-1]==new.split("[Mitm]",1)[-1] if "[Mitm]" in old else True
rule=changes[2][1]
expr=json.loads(rule.split("response.json.jq(",1)[1][:-1])
regex=rule.split(" ~= /",1)[1].split("/ &&",1)[0].replace(r"\/", "/")
def run(obj,url="https://api.weibo.cn/2/statuses/container_timeline_hot?x=1",enabled=True,status=200):
 if not enabled or status!=200 or not re.search(regex,url): return copy.deepcopy(obj)
 return json.loads(subprocess.run(["jq","-c",expr],input=json.dumps(obj,ensure_ascii=False).encode(),capture_output=True,check=True).stdout)
variants=[{"origin_object_type":"","tag_name":"搭舞台赢红包","promotion":{"x":1},"tag_scheme":"sinaweibo://browser?abc"},
 {"origin_object_type":"","tag_name":"2026年度电影角色","promotion":{"x":1},"tag_scheme":"sinaweibo://other"},
 {"origin_object_type":"video_content_rank_darwin","tag_type":4,"tag_name":"微博视频号续航计划","tag_scheme":""},
 {"tag_type":2,"tag_name":"other"},
 {"future_unknown":True},None,42,"tag"]
def feed(tags):
 return {"category":"feed","data":{"item_category":"status","tag_struct":tags,"text":"正常博文", "comment_count":50,"buttons":[{"type":"comment"}],"pics":[{"id":"image"}],"page_info":{"media_info":{"id":"video"}},"retweeted_status":{"tag_struct":[{"name":"nested preserved"}]},"id":12345678901234567890},"unknown":3}
def expected(obj):
 q=copy.deepcopy(obj)
 for item in q.get("items",[]):
  if isinstance(item,dict) and item.get("category")=="feed" and isinstance(item.get("data"),dict) and item["data"].get("item_category")=="status" and isinstance(item["data"].get("tag_struct"),list):
   del item["data"]["tag_struct"]
 return q
count=0
for v in variants+[variants,[]]:
 tags=v if isinstance(v,list) else [v]
 base={"items":[feed(tags),{"category":"other","data":feed(tags)["data"]},{"category":"feed","data":{"item_category":"other","tag_struct":tags}},None,12,"bad"],"cursor":{"next":1},"tag_struct":tags}
 cleaned=run(base)
 assert cleaned==expected(base)
 assert run(cleaned)==cleaned
 assert run(base,enabled=False)==base
 assert run(base,status=502)==base
 for url in ("https://api.weibo.cn/2/statuses/container_timeline_hot_more?x","https://api.weibo.cn/2/statuses/container_detail","https://api.weibo.cn/2/statuses/container_timeline","https://evil.example/2/statuses/container_timeline_hot"):
  assert run(base,url=url)==base
 count+=8
for obj in [None,[],3,"x",{},{"items":{}},{"items":[{"category":"feed","data":None}]},{"items":[{"category":"feed","data":{"item_category":"status","tag_struct":{"unknown":"shape"}}}]}]:
 assert run(obj)==obj
 count+=1
print(f"{count} cases passed; exact unrelated rule/default/MitM diff, native jq CLI synthetic, not iPhone")
