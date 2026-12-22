import json,copy,re,subprocess
from pathlib import Path
old=Path("rollback.plugin").read_text()
new=Path("candidate.plugin").read_text()
old_lines=old.splitlines(); new_lines=new.splitlines()
diff=[x for x in new_lines if x not in old_lines]
assert len(diff)==5
assert sum(x.startswith("#!date=") for x in diff)==1
assert all(x in new_lines for x in old_lines if not x.startswith("#!date="))
rules={k:next(x for x in diff if x.startswith("response if ${"+k+"}")) for k in ["weibo_detail_ai_poll","weibo_search_related"]}
def run(k,obj,url=None,enabled=True,status=200):
 rule=rules[k]
 regex=rule.split(" ~= /",1)[1].split("/ &&",1)[0].replace(r"\/", "/")
 expr=json.loads(rule.split("response.json.jq(",1)[1][:-1])
 if url is None:url="https://api.weibo.cn"+("/2/statuses/container_detail" if k=="weibo_detail_ai_poll" else "/2/searchall")+"?q=1"
 if not enabled or status!=200 or not re.search(regex,url):return copy.deepcopy(obj)
 return json.loads(subprocess.run(["jq","-c",expr],input=json.dumps(obj,ensure_ascii=False).encode(),capture_output=True,check=True).stdout)
ak="weibo_detail_ai_poll";sk="weibo_search_related"
vote={"category":"card","data":{"card_type":122,"is_detail":True,"vote_object":{"top_title":"观点总结","user_nick":"评论罗伯特","bottom_desc":"@评论罗伯特 根据AI智能生成","create_source":16,"vote_list":[{"text":"选项1"},{"text":"选项2"}]}},"style":{"a":1}}
normal=copy.deepcopy(vote);normal["data"]["vote_object"]["user_nick"]="博主";normal["data"]["vote_object"]["bottom_desc"]="本人发起"
other={"category":"detail","type":"status","data":{"text":"正常内容","pic_infos":[{"id":12345678901234567890}],"comments_count":5,"buttons":[{"name":"评论"}]}}
def gp(xs):return {"category":"group","type":"vertical","items":xs,"style":{"x":1}}
def detail(items):return {"pageHeader":{"type":"detail_nestFlow","data":{"items":items,"pageData":{"cursor":2}}},"detailInfo":{"status":{"text":"正文","id":12345678901234567890}}}
h={"category":"card","data":{"card_type":42,"desc":"相关搜索"}}
g={"category":"card","data":{"card_type":17,"group":[{"title_sub":"关键词"}],"anchorId":"相关搜索_1","itemid":"相关搜索_2"}}
rel=gp([h,g]);ordinary=gp([{"category":"card","data":{"card_type":42,"desc":"普通结果"}},g])
def results(items):return {"items":items,"channelInfo":{"id":4},"pageData":{"cursor":"abc"}}
n=0
for c,exp in [
(detail([other,gp([vote]),gp([normal])]),detail([other,gp([normal])])),
(detail([other,gp([vote,normal])]),detail([other,gp([normal])])),
(detail([gp([vote,vote]),other]),detail([other])),
(detail([gp([]),other]),detail([gp([]),other])),
(detail([gp([normal]),other]),detail([gp([normal]),other]))]:
 assert run(ak,c)==exp;n+=1
 assert run(ak,exp)==exp;n+=1
 assert run(ak,c,enabled=False)==c;n+=1
 assert run(ak,c,status=404)==c;n+=1
 for url in ["https://api.weibo.cn/2/statuses/container_detail_comment","https://api.weibo.cn/2/searchall","https://other.invalid/2/statuses/container_detail"]:
  assert run(ak,c,url=url)==c;n+=1
for c,exp in [(results([other,rel,ordinary]),results([other,ordinary])),(results([gp([h,g,other]),other]),results([gp([h,g,other]),other])),(results([rel,rel,other]),results([other])),(results([ordinary,other]),results([ordinary,other]))]:
 assert run(sk,c)==exp;n+=1
 assert run(sk,exp)==exp;n+=1
 assert run(sk,c,enabled=False)==c;n+=1
 assert run(sk,c,status=500)==c;n+=1
 for url in ["https://api.weibo.cn/2/search/finder","https://api.weibo.cn/2/cardlist","https://other.invalid/2/searchall"]:
  assert run(sk,c,url=url)==c;n+=1
for k in rules:
 for obj in [None,{},[],1,"bad",{"items":{}},{"pageHeader":{"data":{"items":"bad"}}}]:
  assert run(k,obj)==obj;n+=1
# Actual old detail Rewrite expressions applied in unchanged relative order to the
# preserved normal content; insertion before existing ones must not alter survivors.
def run_expr(line,obj):
 expr=json.loads(line.split("response.json.jq(",1)[1][:-1])
 return json.loads(subprocess.run(["jq","-c",expr],input=json.dumps(obj,ensure_ascii=False).encode(),capture_output=True,check=True).stdout)
all_detail=[x for x in old_lines if "response.json.jq(" in x and "container_detail" in x and "container_detail_comment" not in x]
f=detail([other,gp([vote]),gp([normal])]);a=run(ak,f);b=detail([other,gp([normal])])
for line in all_detail:a=run_expr(line,a);b=run_expr(line,b)
assert a==b;n+=1
print(f"{n} synthetic jq checks, exact old rules preserved")
