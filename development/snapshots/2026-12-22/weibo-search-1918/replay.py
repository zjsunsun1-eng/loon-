import base64, collections, hashlib, json, re, subprocess, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit, parse_qs, unquote

def demand(ok, label):
    if not ok:
        raise ValueError(label)
def read_request(path):
    req = json.loads(path.read_bytes())
    demand(type(req) is dict and set(req) == {"asset_id","sha256","mode","needles"}, "invalid request fields")
    demand(type(req["asset_id"]) is int and 0 < req["asset_id"] < 10**13, "invalid asset id")
    demand(type(req["sha256"]) is str and re.fullmatch("[0-9a-f]{64}", req["sha256"]), "invalid digest")
    demand(req["mode"] in ("structural", "feed_regression"), "invalid mode")
    n = req["needles"]
    demand(type(n) is list and len(n) <= 6, "invalid needles list")
    demand(all(type(x) is str and 2 <= len(x) <= 80 and x.isprintable() for x in n), "invalid needle length")
    return req
def read_body(response):
    try:
        c=response["content"]; t=c["text"]
        if type(t) is not str or len(t) > 12_000_000:
            return None
        if c.get("encoding") == "base64":
            t=base64.b64decode(t,validate=True)
        v=json.loads(t)
        return v if type(v) in (dict,list) else None
    except (KeyError,TypeError,ValueError,RecursionError):
        return None
def obj(x):
    return x if type(x) is dict else {}
def verified_file(d,request,meta):
    path=d/"input.har"
    demand(path.stat().st_size==meta["size"],"asset size verification failed")
    sha=hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda:f.read(1024*1024),b""):
            sha.update(chunk)
    demand(sha.hexdigest()==request["sha256"],"asset digest verification failed")
    return path
# jq streams the outer document; only needed entry keys reach Python.
# Oversized individual entries are counted but never materialized by the inspector.
EXTRACT = 'fromstream(3|truncate_stream(inputs|select(.[0][0:2]==["log","entries"]))) | if type=="object" then {request:{url:.request.url},response:{status:.response.status,content:.response.content,_loonOriginal:(.response._loonOriginal|if type=="object" then {content:.content} else null end)}} else . end'
def read_entries(path):
    proc=subprocess.Popen(["jq","--stream","-cn",EXTRACT,str(path)],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
    try:
        with proc.stdout as f:
            limit=24*1024*1024
            while True:
                line=f.readline(limit+1)
                if not line:
                    break
                if len(line)>limit:
                    while line and not line.endswith(b'\n'):
                        line=f.readline(limit+1)
                    yield None
                    continue
                yield json.loads(line)
        demand(proc.wait()==0,"invalid HAR stream")
    finally:
        if proc.poll() is None:
            proc.kill()
            proc.wait()
EXPRS=json.loads("[\"def comprehensive: (.pageData.containerid|type)==\\\"string\\\" and (.pageData.containerid|test(\\\"^100103type(?:=|%3[Dd])1(?:&|%26|$)\\\")); def discuss: type==\\\"object\\\" and (.title_contents|type)==\\\"array\\\" and (.floor_head_contents|type)==\\\"array\\\" and (.buttons|type)==\\\"array\\\" and any(.title_contents[];type==\\\"object\\\" and (.content|type)==\\\"string\\\" and (.content|contains(\\\"实时微博\\\"))); def lowerfooter: type==\\\"object\\\" and .type==\\\"searchResult\\\" and (.data|type)==\\\"object\\\" and (.data.menus|type)==\\\"array\\\" and any(.data.menus[];type==\\\"object\\\" and (.name|type)==\\\"string\\\" and (.name|contains(\\\"讨论\\\"))) and any(.data.menus[];type==\\\"object\\\" and (.name|type)==\\\"string\\\" and (.name|contains(\\\"问智搜\\\"))); def card291: type==\\\"object\\\" and .category==\\\"card\\\" and (.data|type)==\\\"object\\\" and .data.card_type==291 and (.data|discuss); . as $root | try (if comprehensive then (if (.footer|lowerfooter) then del(.footer) else . end | if (.loadedInfo.serviceMap.discuss_floor|discuss) then del(.loadedInfo.serviceMap.discuss_floor) else . end | if (.items|type)==\\\"array\\\" then .items|=map(select(card291|not)) else . end) else . end) catch $root\",\"def card($n): type==\\\"object\\\" and .category==\\\"card\\\" and (.data|type)==\\\"object\\\" and .data.card_type==$n; def ai: card(236) and (.data.wboxParam|type)==\\\"object\\\" and (.data.wboxParam.titleCardData|type)==\\\"object\\\" and (.data.wboxParam.titleCardData.user|type)==\\\"object\\\" and ((.data.wboxParam.titleCardData.user.screen_name==\\\"微博智搜\\\") or (.data.wboxParam.titleCardData.user.name==\\\"微博智搜\\\")); def direct: type==\\\"object\\\" and .category==\\\"group\\\" and .type==\\\"grid\\\" and (.items|type)==\\\"array\\\" and (.items|length)>0 and all(.items[]; type==\\\"object\\\" and .category==\\\"dynamic\\\" and .type==\\\"search_direct_item\\\" and (.data|type)==\\\"object\\\"); def account: type==\\\"object\\\" and .category==\\\"group\\\" and .type==\\\"vertical\\\" and (.items|type)==\\\"array\\\" and (.items|length)==2 and (.items[0]|card(10) and (.data.user|type)==\\\"object\\\" and (.data.buttons|type)==\\\"array\\\") and (.items[1]|type==\\\"object\\\" and .category==\\\"dynamic\\\" and .type==\\\"searchLine\\\"); def ai_group: type==\\\"object\\\" and .category==\\\"group\\\" and .type==\\\"vertical\\\" and (.items|type)==\\\"array\\\" and (.items|length)==3 and (.items[0]|ai) and (.items[1]|card(197)) and (.items[2]|card(6)); def comprehensive: (.pageData.containerid|type)==\\\"string\\\" and (.pageData.containerid|test(\\\"^100103type(?:=|%3[Dd])1(?:&|%26|$)\\\")); def question: type==\\\"object\\\" and .category==\\\"cell\\\" and .type==\\\"arrayText\\\" and (.arrayText|type)==\\\"object\\\" and (.click|type)==\\\"object\\\" and has(\\\"cate_id\\\"); def spacer: type==\\\"object\\\" and .category==\\\"cell\\\" and .type==\\\"span\\\" and has(\\\"span\\\"); . as $root | try (if comprehensive then (if (.items|type)==\\\"array\\\" then .items|=(. as $xs|[range(0;length) as $i|$xs[$i] as $x|select((($x|direct or account or ai_group or ai) or (($x|question) and ($i+1<($xs|length)) and ($xs[$i+1]|ai)) or (($x|spacer) and ($i+2<($xs|length)) and ($xs[$i+1]|question) and ($xs[$i+2]|ai)))|not)|$x]) else . end | if (.loadedInfo.serviceMap.filter_label_data|type)==\\\"object\\\" and (.loadedInfo.serviceMap.filter_label_data.labels|type)==\\\"array\\\" then del(.loadedInfo.serviceMap.filter_label_data) else . end) else . end) catch $root\",\"def comprehensive: (.pageData.containerid|type)==\\\"string\\\" and (.pageData.containerid|test(\\\"^100103type(?:=|%3[Dd])1(?:&|%26|$)\\\")); def discuss: type==\\\"object\\\" and (.title_contents|type)==\\\"array\\\" and (.floor_head_contents|type)==\\\"array\\\" and (.buttons|type)==\\\"array\\\" and (any(.title_contents[];type==\\\"object\\\" and (.content|type)==\\\"string\\\" and (.content|contains(\\\"实时微博\\\"))) or (any(.buttons[];type==\\\"object\\\" and (.title|type)==\\\"string\\\" and (.title|contains(\\\"讨论\\\"))) and any(.buttons[];type==\\\"object\\\" and (.title|type)==\\\"string\\\" and (.title|contains(\\\"问智搜\\\"))))); def lowerfooter: type==\\\"object\\\" and .type==\\\"searchResult\\\" and (.data|type)==\\\"object\\\" and (.data.menus|type)==\\\"array\\\" and any(.data.menus[];type==\\\"object\\\" and (.name|type)==\\\"string\\\" and (.name|contains(\\\"讨论\\\"))) and any(.data.menus[];type==\\\"object\\\" and (.name|type)==\\\"string\\\" and (.name|contains(\\\"问智搜\\\"))); def card291: type==\\\"object\\\" and .category==\\\"card\\\" and (.data|type)==\\\"object\\\" and .data.card_type==291 and (.data|discuss); def opinion: type==\\\"object\\\" and .category==\\\"card\\\" and (.data|type)==\\\"object\\\" and .data.card_type==236 and (.data.wboxParam|type)==\\\"object\\\" and (.data.wboxParam.discussion_opinions|type)==\\\"array\\\" and (.data.wboxParam|has(\\\"opinion_change\\\")); def groupfloor: type==\\\"object\\\" and .category==\\\"group\\\" and .type==\\\"vertical\\\" and (.items|type)==\\\"array\\\" and any(.items[];card291); . as $root | try (if comprehensive then (if (.footer|lowerfooter) then del(.footer) else . end | if (.loadedInfo.serviceMap.discuss_floor|discuss) then del(.loadedInfo.serviceMap.discuss_floor) else . end | if (.items|type)==\\\"array\\\" then .items|=map(if groupfloor then if all(.items[];card291 or opinion) then empty else .items|=map(select((card291 or opinion)|not)) end elif card291 then empty else . end) else . end) else . end) catch $root\",\"def card($n): type==\\\"object\\\" and .category==\\\"card\\\" and (.data|type)==\\\"object\\\" and .data.card_type==$n; def ai: card(236) and (.data.wboxParam|type)==\\\"object\\\" and (.data.wboxParam.titleCardData|type)==\\\"object\\\" and (.data.wboxParam.titleCardData.user|type)==\\\"object\\\" and ((.data.wboxParam.titleCardData.user.screen_name==\\\"微博智搜\\\") or (.data.wboxParam.titleCardData.user.name==\\\"微博智搜\\\")); def direct: type==\\\"object\\\" and .category==\\\"group\\\" and .type==\\\"grid\\\" and (.items|type)==\\\"array\\\" and (.items|length)>0 and all(.items[]; type==\\\"object\\\" and .category==\\\"dynamic\\\" and .type==\\\"search_direct_item\\\" and (.data|type)==\\\"object\\\"); def account: type==\\\"object\\\" and .category==\\\"group\\\" and .type==\\\"vertical\\\" and (.items|type)==\\\"array\\\" and (.items|length)==2 and (.items[0]|card(10) and (.data.user|type)==\\\"object\\\" and (.data.buttons|type)==\\\"array\\\") and (.items[1]|type==\\\"object\\\" and .category==\\\"dynamic\\\" and .type==\\\"searchLine\\\"); def ai_group: type==\\\"object\\\" and .category==\\\"group\\\" and .type==\\\"vertical\\\" and (.items|type)==\\\"array\\\" and ((.items|length)==2 or ((.items|length)==3 and (.items[2]|card(6)))) and (.items[0]|ai) and (.items[1]|card(197)); def comprehensive: (.pageData.containerid|type)==\\\"string\\\" and (.pageData.containerid|test(\\\"^100103type(?:=|%3[Dd])1(?:&|%26|$)\\\")); def question: type==\\\"object\\\" and .category==\\\"cell\\\" and .type==\\\"arrayText\\\" and (.arrayText|type)==\\\"object\\\" and (.click|type)==\\\"object\\\" and has(\\\"cate_id\\\"); def spacer: type==\\\"object\\\" and .category==\\\"cell\\\" and .type==\\\"span\\\" and has(\\\"span\\\"); def rankrow: type==\\\"object\\\" and .category==\\\"dynamic\\\" and (.data|type)==\\\"object\\\" and (.data.title.contents|type)==\\\"array\\\" and (.data|has(\\\"arrow\\\")) and (.data|has(\\\"icon\\\")); def ranked: rankrow and any(.data.title.contents[];type==\\\"object\\\" and (.content|type)==\\\"string\\\" and (.content|test(\\\"热搜\\\\\\\\s*TOP\\\\\\\\s*[0-9]+\\\"))); def hottopic: type==\\\"object\\\" and .category==\\\"group\\\" and .type==\\\"vertical\\\" and (.items|type)==\\\"array\\\" and (.items|length)>=6 and (.items[0]|type==\\\"object\\\" and .category==\\\"dynamic\\\" and (.data|type)==\\\"object\\\" and (.data|has(\\\"icons\\\")) and (.data|has(\\\"text\\\"))) and (.items[1]|type==\\\"object\\\" and .category==\\\"cell\\\" and .type==\\\"arrayText\\\" and (.arrayText.contents|type)==\\\"array\\\") and (.items[2]|type==\\\"object\\\" and .category==\\\"cell\\\" and .type==\\\"span\\\") and (.items[-2]|card(6) and (.data.desc|type)==\\\"string\\\" and (.data.desc|contains(\\\"查看更多\\\"))) and (.items[-1]|card(197)) and all(.items[3:-2][];rankrow) and any(.items[3:-2][];ranked); . as $root | try (if comprehensive then (if (.items|type)==\\\"array\\\" then .items|=(. as $xs|[range(0;length) as $i|$xs[$i] as $x|select((($x|direct or account or ai_group or ai or hottopic) or (($x|question) and ($i+1<($xs|length)) and ($xs[$i+1]|ai)) or (($x|spacer) and ($i+2<($xs|length)) and ($xs[$i+1]|question) and ($xs[$i+2]|ai)))|not)|$x]) else . end | if (.loadedInfo.serviceMap.filter_label_data|type)==\\\"object\\\" and (.loadedInfo.serviceMap.filter_label_data.labels|type)==\\\"array\\\" then del(.loadedInfo.serviceMap.filter_label_data) else . end) else . end) catch $root\"]")
import copy
def apply(raw,e):
    return subprocess.run(["jq","-c",e],input=raw,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=20,check=True).stdout
def card(x,n):return isinstance(x,dict) and x.get("category")=="card" and isinstance(x.get("data"),dict) and x["data"].get("card_type")==n
def group(x):return isinstance(x,dict) and x.get("category")=="group" and x.get("type")=="vertical" and isinstance(x.get("items"),list)
def has(a,k,label):return any(isinstance(x,dict) and isinstance(x.get(k),str) and label in x[k] for x in a)
def disc(x):
    if not isinstance(x,dict) or not all(isinstance(x.get(k),list) for k in ("title_contents","floor_head_contents","buttons")):return False
    return has(x["title_contents"],"content","实时微博") or (has(x["buttons"],"title","讨论") and has(x["buttons"],"title","问智搜"))
def dc(x):return card(x,291) and disc(x["data"])
def op(x):
    if not card(x,236):return False
    w=x["data"].get("wboxParam")
    return isinstance(w,dict) and "opinion_change" in w and isinstance(w.get("discussion_opinions"),list)
def ai(x):
    if not card(x,236):return False
    u=obj(obj(obj(x["data"].get("wboxParam")).get("titleCardData")).get("user"))
    return u.get("screen_name")=="微博智搜" or u.get("name")=="微博智搜"
def dyn(x,ks):return isinstance(x,dict) and x.get("category")=="dynamic" and isinstance(x.get("data"),dict) and all(k in x["data"] for k in ks)
def rankrow(x):return dyn(x,("arrow","icon","title")) and isinstance(obj(x["data"]["title"]).get("contents"),list)
def rankgroup(x):
    if not group(x):return False
    a=x["items"]
    if len(a)<6 or not dyn(a[0],("icons","text")) or not isinstance(a[1],dict) or a[1].get("category")!="cell" or a[1].get("type")!="arrayText" or not isinstance(obj(a[1].get("arrayText")).get("contents"),list) or not isinstance(a[2],dict) or a[2].get("category")!="cell" or a[2].get("type")!="span":return False
    if not card(a[-2],6) or "查看更多" not in str(a[-2]["data"].get("desc","")) or not card(a[-1],197):return False
    rows=a[3:-2]
    return all(rankrow(z) for z in rows) and any(isinstance(t,dict) and isinstance(t.get("content"),str) and re.search(r"热搜\s*TOP\s*[0-9]+",t["content"]) for z in rows for t in z["data"]["title"]["contents"])
def delta(o,mask):
    p=copy.deepcopy(o); stat=[0,0,0,0,0]
    cid=obj(p.get("pageData")).get("containerid")
    if not isinstance(cid,str) or not re.match(r"^100103type(?:=|%3[Dd])1(?:&|%26|$)",cid):return p,stat
    sm=obj(obj(p.get("loadedInfo")).get("serviceMap"))
    if mask&1:
        if disc(sm.get("discuss_floor")):del sm["discuss_floor"];stat[0]+=1
        if isinstance(p.get("items"),list):
            out=[]
            for it in p["items"]:
                if dc(it):stat[1]+=1;continue
                if group(it) and any(dc(z) for z in it["items"]):
                    stat[1]+=sum(dc(z) for z in it["items"]);stat[2]+=sum(op(z) for z in it["items"])
                    it["items"]=[z for z in it["items"] if not dc(z) and not op(z)]
                    if not it["items"]:continue
                out.append(it)
            p["items"]=out
    if mask&2 and isinstance(p.get("items"),list):
        out=[]
        for it in p["items"]:
            if group(it) and len(it["items"])==2 and ai(it["items"][0]) and card(it["items"][1],197):stat[3]+=1;continue
            if rankgroup(it):stat[4]+=1;continue
            out.append(it)
        p["items"]=out
    return p,stat
def inspect(d,req):
    meta=json.loads((d/"asset.json").read_bytes());path=verified_file(d,req,meta);n=0;rows=[];checks=0;totals={"current":[0]*5,"original":[0]*5}
    for i,e in enumerate(read_entries(path)):
        n=i+1;demand(n<=30000,"too many entries")
        if e is None:continue
        try:u=urlsplit(e["request"]["url"]);r=e["response"]
        except (KeyError,TypeError,ValueError):continue
        if u.scheme!="https" or u.hostname!="api.weibo.cn" or u.path!="/2/searchall" or r.get("status")!=200:continue
        for tag,rr in (("current",r),("original",r.get("_loonOriginal"))):
            if type(rr) is not dict:continue
            o=read_body(rr)
            if type(o) is not dict:continue
            raw=rr["content"]["text"];raw=base64.b64decode(raw,validate=True) if rr["content"].get("encoding")=="base64" else raw.encode()
            for mask in range(4):
                old=raw;new=raw
                for bit in range(2):
                    if mask&(1<<bit):
                        old=apply(old,EXPRS[bit]);new=apply(new,EXPRS[bit+2])
                expected,count=delta(json.loads(old),mask)
                got=json.loads(new)
                demand(got==expected,"protected content mismatch")
                again=new
                for bit in range(2):
                    if mask&(1<<bit):again=apply(again,EXPRS[bit+2])
                demand(json.loads(again)==got,"non-idempotent")
                checks+=1
                if mask==3:
                    totals[tag]=[a+b for a,b in zip(totals[tag],count)]
                    rows.append([i,tag,count])
    demand(totals["current"][0]>0 and totals["current"][3]>0 and totals["current"][4]>0,"all targets must be observed")
    print("HAR_READ_OK",json.dumps({"asset_id":req["asset_id"],"finished_utc":meta["updated_at"],"exchanges":n}))
    print("REPORT",json.dumps({"rows":rows,"checks":checks,"counts":totals,"order":["root_discuss","nested_discuss","nested_opinion","AI_pair","hot_rank_group"]}))
try:
    directory=Path(sys.argv[2])
    request=read_request(directory/"request.json")
    if sys.argv[1]=="validate":
        print(request["asset_id"],request["sha256"])
    else:
        inspect(directory,request)
except Exception:
    print("HAR_INSPECTION_FAILED: input, schema, or integrity error",file=sys.stderr)
    raise SystemExit(1)
