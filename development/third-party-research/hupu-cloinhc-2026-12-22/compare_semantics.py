"""Offline synthetic contract examples. No imported third-party rules, apps, HAR, or network.
Uses small original jq expressions to demonstrate generic assignment/type behavior and
Python models to compare business decision boundaries. Not Loon runtime tests."""
import json,subprocess
def jq(src, expr):
    p=subprocess.run(["jq","-c",expr],input=json.dumps(src,ensure_ascii=False),text=True,capture_output=True,timeout=2)
    return {"exit":p.returncode,"value":json.loads(p.stdout) if p.returncode==0 and p.stdout.strip() else None,
            "error":bool(p.stderr)}
samples=[]
# Generic jq behavior shown on neutral synthetic keys, not copied from plugins.
for typ,example in [("array",{"slot":{"items":["ad"],"list":[1,2]}}),("missing",{"slot":{"list":[1,2]}}),("null",{"slot":{"items":None}}),("object",{"slot":{"items":{"unknown":1}}}),("scalar-parent",{"slot":"error"})]:
    a=jq(example,'.slot.items = null')
    b=jq(example,'if (.slot|type) == "object" and (.slot.items|type) == "array" then .slot.items = [] else . end')
    samples.append({"example":"array-vs-null","shape":typ,"input":example,"unconditional_null_model":a,"typed_array_model":b})
assert samples[0]["unconditional_null_model"]["value"]["slot"]["items"] is None
assert samples[0]["typed_array_model"]["value"]["slot"]["items"] == []
assert samples[1]["unconditional_null_model"]["value"]["slot"]["items"] is None
assert samples[1]["typed_array_model"]["value"]==samples[1]["input"]
assert samples[4]["unconditional_null_model"]["exit"] != 0
assert samples[4]["typed_array_model"]["value"]==samples[4]["input"]
# Illustrate query and write scope independently using parsed URL, no upstream regex execution.
from urllib.parse import urlsplit,parse_qsl
base="https://bbs.mobileapi.hupu.com/3/8.2.77/topics/getTopicThreads"
def list_scope(url):
    u=urlsplit(url); q=parse_qsl(u.query,keep_blank_values=True)
    return {"external_declared_route":u.hostname=="bbs.mobileapi.hupu.com" and u.path.endswith("/topics/getTopicThreads"),
            "own_wet_exception_intended":not any(k=="topic_id" and v=="177" for k,v in q)}
for query in ["?topic_id=177&page=1","?page=1&topic_id=177","?topic_id=1770","?topic_id=192","?page=1"]:
    samples.append({"example":"wet-passthrough-intended-model","query":query,**list_scope(base+query)})
assert list_scope(base+"?topic_id=177&page=1")["own_wet_exception_intended"] is False
assert list_scope(base+"?topic_id=1770")["own_wet_exception_intended"] is True
# Independent conceptual selector model: broad content URL substring vs full typed semantic proof.
records=[
 {"id":"paid-marker","label":"AI工坊","kind":"LINK","url":"https://activity-static.hupu.com/shaper/example","encoded":"huputiyu://webview/openencodeurl?url=https%3A%2F%2Factivity-static.hupu.com%2Fshaper%2Fpublished%2Fexample"},
 {"id":"ordinary-news-with-link","label":"赛事报道","kind":"ARTICLE","url":"https://activity-static.hupu.com/shaper/community","encoded":""},
 {"id":"ordinary-mentions-ai","label":"AI工坊","kind":"ARTICLE","url":"https://news.example/ordinary","encoded":""},
 {"id":"encoded-funded-link","label":"推广","kind":"LINK","url":"https://news.example/promo","encoded":"https://activity-static.hupu.com%2Fshaper%2Fpublished%2Fexample"},
 {"id":"ordinary","label":"比赛资讯","kind":"ARTICLE","url":"https://news.example/score","encoded":""}
]
# Models only the particular documented branches in line33 and self122, not every condition.
for row in records:
    broad=row["label"]=="AI工坊" or "activity-static.hupu.com/shaper" in row["url"]
    narrow=row["kind"]=="LINK" and "activity-static.hupu.com%2Fshaper%2Fpublished%2F" in row["encoded"]
    samples.append({"example":"news-selector-difference-model","input":row,"broad_branch_removes":broad,"narrow_branch_removes":narrow})
assert len([x for x in samples if x.get("example")=="news-selector-difference-model" and x["broad_branch_removes"] and not x["narrow_branch_removes"]])==2
# A value can be normal navigation even when a broad host/path substring matches; this model does not label actual content.
nav=[{"id":"paid","url":"https://activity-static.hupu.com/shaper/promo"},{"id":"normal-match","url":"huputiyu://match?id=123"},{"id":"normal-activity","url":"https://activity-static.hupu.com/community/event"}]
selective=[x["id"] for x in nav if not ("shaper" in x["url"] or "activity-static" in x["url"])]
samples.append({"example":"nav-event-scope-model","input":nav,"clear_all_preserved":[],"substring_preserved":selective,"strict_business_proof_desired":["normal-match","normal-activity"]})
assert selective==["normal-match"]
# Generic jq map error hazards; no direct external jq code executed.
for arr in [None,{"a":{"kind":"news"}},["value",{"kind":"ordinary"}],[{"kind":2}]]:
    r=jq({"collection":arr},'.collection |= map(select((.kind | startswith("paid"))|not))')
    samples.append({"example":"map-without-type-guard","input":arr,"jq":r})
assert any(x["jq"]["exit"] for x in samples if x.get("example")=="map-without-type-guard")
print(json.dumps({"engine":subprocess.check_output(["jq","--version"],text=True).strip(),"sample_count":len(samples),"scope":"synthetic semantics and independent decision models only; no third-party code imported/executed, no current HAR or iPhone; no equivalence or ad truth asserted","samples":samples,"assertions":"pass"},ensure_ascii=False,indent=2))
