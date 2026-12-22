#!/usr/bin/env python3
"""Offline Weibo response comparison. No live Weibo requests or raw output."""
import argparse, hashlib, json, subprocess, tempfile, time, statistics
from pathlib import Path

ORDER = ("weibo_feed_rec", "weibo_feed_brand_ad", "weibo_feed_comment_guide",
         "weibo_post_hot_search", "weibo_post_hot_rank", "weibo_post_store")
ROUTES = {"hot", "timeline"}
PLUGIN_SHA = "685eb22dfdd170345f5321cf9575046b381341a20f88cce067ebb7999dd406b5"
EXTRACT = r'''fromstream(3|truncate_stream(inputs|select(.[0][0:2]==["log","entries"])))
 | select(type=="object")
 | select(.response.status==200)
 | (.request.url | if type=="string" then split("?")[0] else "" end) as $path
 | select($path=="https://api.weibo.cn/2/statuses/container_timeline_hot" or $path=="https://api.weibo.cn/2/statuses/container_timeline")
 | {route:(if $path|endswith("_hot") then "hot" else "timeline" end),
     original:.response._loonOriginal.content, captured:.response.content}
 | with_entries(if .key=="route" then . else .value |= (if type=="object" then
    {encoding, text: (if (.text|type)=="string" and (.text|length)<=2000000 then .text else null end)}
    else null end) end)'''

def pinned_programs(plugin):
    import re
    raw=plugin.read_bytes()
    if hashlib.sha256(raw).hexdigest()!=PLUGIN_SHA:
        raise RuntimeError("baseline checksum mismatch")
    source=raw.decode()
    out={}
    for key in ORDER:
        matching=[l for l in source.splitlines() if l.startswith("response if ${"+key+"} == true")]
        if len(matching)!=1:
            raise RuntimeError("unexpected frozen rules")
        m=re.search(r'response\.json\.jq\(("(?:\\.|[^"\\])*")\)$',matching[0])
        if not m:
            raise RuntimeError("invalid frozen jq expression")
        out[key]=json.loads(m.group(1))
    return out

def make_plan(steps, fused):
    if not steps:
        return []
    if not fused:
        return steps
    # Each definition owns its original try/catch, so error fallback and relative
    # order remain identical. Reuse one jq parser/serializer; no rule is broadened.
    return ["\n".join(f"def stage_{i}: {f};" for i,f in enumerate(steps))+
            "\n"+" | ".join(f"stage_{i}" for i in range(len(steps)))]

def run(plan,text):
    for code in plan:
        p=subprocess.run(["jq","-c",code],input=text,stdout=subprocess.PIPE,
                         stderr=subprocess.PIPE,timeout=15)
        if p.returncode!=0 or not p.stdout:
            raise RuntimeError("jq transform failed without disclosure")
        text=p.stdout
    return text

def invalid_constant(_):
    raise ValueError("invalid JSON constant")

def parse_entry(c):
    import base64
    if not isinstance(c,dict) or not isinstance(c.get("text"),str):
        return None
    s=c["text"]
    if c.get("encoding")=="base64":
        s=base64.b64decode(s,validate=True).decode()
    if c.get("encoding") not in (None,"base64"):
        return None
    d=json.loads(s,parse_constant=invalid_constant)
    return d if isinstance(d,dict) and isinstance(d.get("items"),list) else None

def read_har(path):
    with tempfile.TemporaryFile() as err:
        p=subprocess.Popen(["jq","--stream","-cn",EXTRACT,str(path)],stdout=subprocess.PIPE,stderr=err)
        try:
            for line in p.stdout:
                yield json.loads(line)
            if p.wait()!=0:
                raise RuntimeError("invalid HAR stream")
        finally:
            if p.poll() is None:
                p.kill()
                p.wait()

def packed(items): return b"".join(json.dumps(x,ensure_ascii=False,separators=(",",":")).encode()+b"\n" for x in items)
def precise(x):
    return json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(",",":"),allow_nan=False)

def configurations(route):
    eligible=ORDER if route=="hot" else ORDER[2:]
    for mask in range(1 << len(eligible)):
        yield mask, (1 << len(eligible))-1, [k for i,k in enumerate(eligible) if mask & (1 << i)]

def compare(programs, groups):
    result={"groups":[],"case_responses":0,"differences":0,"all_on_items_removed_equal_to_stable":0,
            "no_change_settings_cases":0,"timing":None}
    timings=[[],[]]
    for (route,origin),rows in sorted(groups.items()):
        if route not in ROUTES or not rows:
            continue
        raw=packed(rows)
        for mask,last,keys in configurations(route):
            steps=[programs[k] for k in keys]
            baseline=make_plan(steps,False); candidate=make_plan(steps,True)
            a=run(baseline,raw); b=run(candidate,raw)
            left=[json.loads(v) for v in a.splitlines()]; right=[json.loads(v) for v in b.splitlines()]
            if len(left)!=len(rows) or len(right)!=len(rows):
                raise RuntimeError("response cardinality mismatch")
            different=sum(precise(x)!=precise(y) for x,y in zip(left,right))
            result["case_responses"]+=len(rows)
            result["differences"]+=different
            if mask==0:
                if list(map(precise,left))!=list(map(precise,rows)) or list(map(precise,right))!=list(map(precise,rows)):
                    raise RuntimeError("off passthrough failed")
                result["no_change_settings_cases"]+=len(rows)
            if mask==last:
                result["all_on_items_removed_equal_to_stable"]+=sum(len(x["items"])-len(y["items"]) for x,y in zip(rows,right))
                if origin=="original":
                    for rep in range(3):
                        for i in (0,1) if rep%2==0 else (1,0):
                            t=time.perf_counter()
                            run((baseline,candidate)[i],raw)
                            timings[i].append((time.perf_counter()-t)*1000)
        result["groups"].append({"route":route,"input":origin,"responses":len(rows),"scenarios":64 if route=="hot" else 16})
    if timings[0]:
        result["timing"]={"dataset":"original groups; 3 passes per group; jq CLI including startup, not iPhone",
                          "baseline_median_ms":round(statistics.median(timings[0]),2),
                          "candidate_median_ms":round(statistics.median(timings[1]),2)}
    return result

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--plugin",type=Path,required=True)
    ap.add_argument("--har",type=Path,required=True)
    args=ap.parse_args()
    programs=pinned_programs(args.plugin)
    groups={}
    skipped=0
    for row in read_har(args.har):
        d=None
        for tag in ("original","captured"):
            try:
                d=parse_entry(row.get(tag))
            except (ValueError,TypeError,RecursionError):
                d=None
            if d is not None:
                groups.setdefault((row["route"],tag),[]).append(d)
                break
        if d is None: skipped+=1
        if sum(len(v) for v in groups.values())>250:
            raise RuntimeError("dataset limit")
    result=compare(programs,groups)
    result["unusable_feed_responses"]=skipped
    if precise({"x":True})==precise({"x":1}):
        raise RuntimeError("type-preservation regression")
    try:
        parse_entry({"text":'{"items":[NaN]}'})
    except ValueError:
        pass
    else:
        raise RuntimeError("non-JSON entry accepted")
    print("PHASE3",json.dumps(result,sort_keys=True))
    if result["differences"] or not result["case_responses"]:
        raise SystemExit(1)
if __name__=="__main__":
    try:
        main()
    except Exception:
        raise SystemExit("PHASE3 FAILED (raw details suppressed)")
