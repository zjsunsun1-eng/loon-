"""Standalone, offline IT之家 shape and scope experiment. No Loon entry point."""
from pathlib import Path
import hashlib, json, re, subprocess

HERE=Path(__file__).resolve().parent
SOURCE_SHA256="20e0360bbf04b3f0d16ceb57331a53a3ba86202455e9d277eaa5eaec425c1fbb"
KEYS=("removeHongbao","removeFocus","removeAds","removePinned","removeGrade")
FEED=r"^https://napi\.ithome\.com/api/topmenu/getfeeds(?:\?|$)"
ROUTE=re.compile(FEED,re.IGNORECASE)

def reject(_): raise ValueError("invalid JSON constant")
def decode(raw): return json.loads(raw,parse_constant=reject)
def canon(value): return json.dumps(value,sort_keys=True,ensure_ascii=False,allow_nan=False,separators=(",",":"))
def wire(expr,raw,*args):
    p=subprocess.run(["jq","-c",*args,expr],input=raw,text=True,capture_output=True,timeout=4,check=True)
    return p.stdout.rstrip("\n")

def frozen():
    raw=(HERE/"ithome.plugin").read_bytes()
    if hashlib.sha256(raw).hexdigest()!=SOURCE_SHA256: raise ValueError("unexpected frozen source")
    out={}
    for key in KEYS:
        matches=[line for line in raw.decode().splitlines() if line.startswith("response if ${"+key+"} == true")]
        if len(matches)!=1: raise ValueError("ambiguous frozen source")
        arg=matches[0].split("then response.json.jq(",1)[1]
        if not arg.endswith(")"): raise ValueError("invalid frozen source")
        out[key]=json.loads(arg[:-1])
    return out

POLICY=(HERE/"feed.jq").read_text()

def candidate(raw,url,status,opts):
    # Model an externally supplied, verified feed route only; no method/request/headers modified.
    if not isinstance(raw,str) or not isinstance(url,str) or not ROUTE.match(url): return raw
    if not (type(status) is int and status==200 or type(status) is str and status=="200"): return raw
    if len(raw.encode(errors="surrogatepass"))>3*1024*1024 or not isinstance(opts,dict): return raw
    hb,ads=(opts.get(k) is True for k in ("removeHongbao","removeAds"))
    if not (hb or ads): return raw
    try:
        before=decode(raw)
        out=wire(POLICY,raw,"--argjson","hb",json.dumps(hb),"--argjson","ads",json.dumps(ads))
        after=decode(out)
        return raw if canon(before)==canon(after) else out
    except (ValueError,OverflowError,RecursionError,UnicodeError,OSError,subprocess.SubprocessError):
        return raw

def baseline(exprs,raw,opts):
    for key in KEYS[:-1]:
        if opts.get(key) is True: raw=wire(exprs[key],raw)
    return raw
