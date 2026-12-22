#!/usr/bin/env python3
"""Isolated search-card replay on locally saved, already readable HAR. No network."""
import base64, collections, json, pathlib, re, subprocess, sys
from urllib.parse import urlsplit
TREE="/bbs/app/link/tree/v2"
FEED="/bbs/app/feeds"
WEB="/bbs/app/link/web/view"
NEW=r'. as $original | try (fromjson | if type=="array" then . as $before | map(select(if type=="object" then ((.type=="simple_card") and ((.simple_card|type)=="object") and .simple_card.title=="相关搜索")|not else true end)) | if .==$before then $original else tojson end else $original end) catch $original'
OLD=' . as $original | try (fromjson | if type == "array" then map(select(.simple_card?.title? != "相关搜索")) else . end | tojson) catch $original'
KEYS={TREE:["activity_card","search","tags","lottery"],FEED:["activity_card","search","tags","notify","feed_ads"]}
def abort(msg):
    raise RuntimeError(msg)
def programs(plugin,route):
    tag={TREE:r"link\/tree\/v2",FEED:r"app\/feeds"}[route]
    f={}
    for name in KEYS[route]:
        lines=[l for l in plugin.splitlines() if l.startswith('response if ${'+name+'} == true') and tag in l and "response.json.jq(" in l]
        if len(lines)!=1: abort("frozen route ambiguity")
        f[name]=json.loads(lines[0].split("then response.json.jq(",1)[1][:-1])
    base=f["search"]
    if base.count(OLD)!=1: abort("frozen search expression changed")
    updated=base.replace(OLD,NEW)
    if updated.count("if (.result.")!=1: abort("frozen outer guard changed")
    updated=updated.replace("if (.result.","if .status==\"ok\" and (.result.")
    return f,updated
def command(expr,data):
    p=subprocess.run(["jq","-c",expr],input=json.dumps(data,ensure_ascii=False).encode(),
                     stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=8)
    if p.returncode or not p.stdout: abort("jq transform failure (private input)")
    return json.loads(p.stdout)
def obj(a): return a if isinstance(a,dict) else {}
def nested(d,route):
    posts=[obj(obj(d.get("result")).get("link"))] if route==TREE else [
        obj(obj(y.get("link_content")).get("preload_detail"))
        for y in obj(d.get("result")).get("links",[]) if isinstance(y,dict)]
    return [obj(x.get("body")) for x in posts if isinstance(obj(x.get("body")).get("text"),str)]
def no_nan(_): raise ValueError()
def parse(s): return json.loads(s,parse_constant=no_nan)
def exact_card(x,k):
    return isinstance(x,dict) and x.get("type")=="simple_card" and obj(x.get("simple_card")).get("title")==k
def normalize(d,route):
    import copy
    d=copy.deepcopy(d)
    for x in nested(d,route):
        try: x["text"]=parse(x["text"])
        except (TypeError,ValueError): pass
    return d
def compare(old,candidate,route,doc):
    checked=0
    for mask in range(1<<len(old)):
        lhs=rhs=doc
        for i,(key,expr) in enumerate(old.items()):
            if mask & (1<<i):
                lhs=command(expr,lhs)
                rhs=command(candidate if key=="search" else expr,rhs)
        if json.dumps(normalize(lhs,route),sort_keys=True,allow_nan=False)!=json.dumps(normalize(rhs,route),sort_keys=True,allow_nan=False):abort("real corpus difference")
        if mask==0 and (lhs is not doc or rhs is not doc):abort("disabled state")
        checked+=1
    return checked
def body_post(raw): return {"body":{"text":raw},"sibling":[1,2]}
def fixture(raw,r=TREE,status="ok"):
    return {"status":status,"result":({"link":body_post(raw)} if r==TREE else {"links":[{"link_content":{"preload_detail":body_post(raw)}},{"feedback_config":{"extra":{"feed_type":"ad"}}}],"cursor":"keep"}),"untouched":True}
def core(runner,route):
    old,new=runner
    target='{"type":"simple_card","simple_card":{"title":"相关搜索"}}'
    activity='{"type":"simple_card","simple_card":{"title":"活动"}}'
    ordinary='{"type":"text","title":"广告文字只是正文","n":123}'
    good='[ '+target+', '+ordinary+', '+activity+' ]'
    checks=0
    def assert_it(v):
        nonlocal checks
        if not v: abort("synthetic regression")
        checks+=1
    for raw in ['  [ '+ordinary+' ]  ','   {"n":1}  ',' broken ', ' [null, "normal", 9] ', ' [ {"type":"article","simple_card":{"title":"相关搜索"}} ] ',' [ {"big":9007199254740993123} ] ']:
        d=fixture(raw,route); out=command(new,d)
        assert_it(out==d)
    d=fixture(good,route)
    out=command(new,d)
    assert_it([parse(x["text"]) for x in nested(out,route)]==[[parse(ordinary),parse(activity)]])
    assert_it(command(new,out)==out)
    assert_it(command(new,fixture(good,route,"error"))==fixture(good,route,"error"))
    assert_it(command(new,{})=={})
    longid=9007199254740993123
    mixed="["+target+","+json.dumps({"type":"text","id":longid})+"]"
    changed=command(new,fixture(mixed,route))
    assert_it(parse(nested(changed,route)[0]["text"])==[{"type":"text","id":longid}])
    out=command(old["activity_card"],out)
    assert_it([parse(x["text"]) for x in nested(out,route)]==[[parse(ordinary)]])
    if route==FEED:
        ad={"feedback_config":{"extra":{"feed_type":"ad"}}}
        normal={"note":"ad","feedback_config":{"extra":{"feed_type":"normal"}}}
        d={"result":{"links":[normal,ad,{"type":"text","title":"广告"}],"cursor":"keep"}}
        assert_it(command(old["feed_ads"],d)=={"result":{"links":[normal,{"type":"text","title":"广告"}],"cursor":"keep"}})
    return checks
def extract_body(response):
    for name,p in [("original",obj(response.get("_loonOriginal"))),("captured",response)]:
        c=obj(obj(p).get("content"))
        if not isinstance(c.get("text"),str) or len(c["text"])>3*1024*1024:continue
        try:
            raw=c["text"]
            if c.get("encoding")=="base64":raw=base64.b64decode(raw,validate=True)
            elif c.get("encoding") is not None:continue
            d=parse(raw)
            if isinstance(d,dict) and d.get("status")=="ok":return name,d
        except (TypeError,ValueError,UnicodeError):pass
    return "none",None
def main():
    p=pathlib.Path("heybox.plugin").read_text()
    rules={r:programs(p,r) for r in KEYS}
    checks=sum(core(rules[r],r) for r in rules)
    print("MOCK",json.dumps({"assertions":checks,"jq":subprocess.check_output(["jq","--version"],text=True).strip()}))
    if len(sys.argv)==1:return
    entries=parse(pathlib.Path(sys.argv[1]).read_bytes())["log"]["entries"]
    c=collections.Counter(total_exchanges=len(entries))
    for e in entries:
        url=urlsplit(e["request"]["url"])
        if url.hostname!="api.xiaoheihe.cn" or url.path not in {*KEYS,WEB,"/game/all_recommend/v2"}:continue
        c["target_route_exchanges"]+=1
        if e["response"].get("status")!=200 or url.path not in KEYS:continue
        route=url.path; kind,doc=extract_body(e["response"])
        if doc is None:continue
        c[kind]+=1;c["tree" if route==TREE else "feed"]+=1
        old,new=rules[route]; c["case_responses"]+=compare(old,new,route,doc)
        before=nested(doc,route); after=nested(command(new,doc),route)
        if len(before)!=len(after):abort("nested cardinality changed")
        for a,b in zip(before,after):
            x=a["text"]; y=b["text"]; c["nested_strings"]+=1
            try:d=parse(x)
            except (ValueError,TypeError):d=None
            count=sum(exact_card(v,"相关搜索") for v in d) if isinstance(d,list) else 0
            if isinstance(d,list): c["activity"]+=sum(exact_card(v,"活动") for v in d)
            if count==0:
                if y!=x:abort("untargeted inner body modified")
                c["unchanged_non_target_strings"]+=1
            else:
                if parse(y)!=[v for v in d if not exact_card(v,"相关搜索")]:abort("inner card selector")
                c["exact_search_cards"]+=count
        if route==FEED:
            f=obj(doc.get("result")).get("links",[])
            c["feed_rows"]+=len(f)
            c["feed_ads"]+=len(f)-len(obj(command(old["feed_ads"],doc).get("result")).get("links",[]))
    if c["original"]<1 or c["exact_search_cards"]<1:abort("no actual original search case")
    print("HAR",json.dumps(dict(c),sort_keys=True))
if __name__=="__main__":
    try:main()
    except Exception:
        raise SystemExit("isolated check failed (original content withheld)")
