import json, os, statistics, time, unittest
from lab import baseline, candidate, canon, decode, frozen

F="https://napi.ithome.com/api/topmenu/getfeeds"
N="https://napi.ithome.com/api/newsgrade/getnewsgrade"
R="https://dat.ruanmei.com/ithome/money/acd.json"
HB, AD, FOCUS, PIN, GRADE=("removeHongbao","removeAds","removeFocus","removePinned","removeGrade")
P={HB:True,AD:True,FOCUS:True,PIN:True,GRADE:True}

def row(name,type_=10001,template="news",tags=(),**kw):
    return {"feedType":type_,"feedContent":{"templateName":template,"smallTags":list(tags),"title":name,**kw}}
def feed(*rows):
    return {"data":{"list":list(rows),"cursor":"保留下一页","more":True},"trace":{"id":9007199254740993123}}
def tagged(name,tags): return row(name,tags=tuple({"text":x} for x in tags))

ORD=row("正文和图片",comments=[{"text":"评论原样"}],author={"id":9007199254740993123},media=["video","image"])
RECOMM=tagged("普通推荐",["推荐"])
PINNED=tagged("普通置顶",["置顶"])
MIX=tagged("标签冲突保留",["置顶","广告"])
CAROUSEL=row("正常轮播",10002)
PROMO=tagged("明确广告",["广告"])
LUCK=row("独立红包促销",10023,"hongbao")
REG=feed(ORD,RECOMM,PINNED,MIX,CAROUSEL,PROMO,LUCK)

class StandaloneTests(unittest.TestCase):
    def rows(self,doc,opts=P,url=F,status=200): return decode(candidate(canon(doc),url,status,opts))["data"]["list"]
    def test_frozen_rules_recovered(self): self.assertEqual(set(frozen()),set(P))
    def test_exact_two_targets_only(self): self.assertEqual(self.rows(REG),[ORD,RECOMM,PINNED,MIX,CAROUSEL])
    def test_hongbao_is_independent(self): self.assertEqual(self.rows(REG,{HB:True}),[ORD,RECOMM,PINNED,MIX,CAROUSEL,PROMO])
    def test_badge_is_independent(self): self.assertEqual(self.rows(REG,{AD:True}),[ORD,RECOMM,PINNED,MIX,CAROUSEL,LUCK])
    def test_typed_hongbao(self):
        a=row("string id","10023","hongbao"); b=row("wrong type",10024,"hongbao");c=row("wrong template",10023,"news")
        self.assertEqual(self.rows(feed(a,b,c,LUCK,ORD)),[a,b,c,ORD])
    def test_typed_badge(self):
        a=row("scalar badge",tags=("广告",));b=tagged("fuzzy text",["广告信息"]);c=tagged("constrained badge",["广告 "])
        d={"feedContent":{"smallTags":{"text":"广告"}}}
        self.assertEqual(self.rows(feed(a,b,c,d,ORD,PROMO)),[a,b,c,d,ORD])
    def test_editorial_protect_even_with_other_marker(self):
        x=row("conflict",10023,"hongbao",({"text":"推荐"},{"text":"广告"}));self.assertEqual(self.rows(feed(x,ORD,LUCK)),[x,ORD])
    def test_text_not_target(self):
        x=row("广告、红包、推荐文字只是正文",comments=[{"text":"广告"}],media=[{"type":"video","text":"广告"}]);self.assertEqual(self.rows(feed(x,PROMO,ORD)),[x,ORD])
    def test_malformed_individual_items_remain(self):
        x=[None,[],False,"广告",{"feedContent":123},row("null tag",tags=(None,))]; self.assertEqual(self.rows(feed(*x,PROMO)),x)
    def test_normal_ids_and_containers(self):
        out=decode(candidate(canon(REG),F,200,P));self.assertEqual(out["data"]["cursor"],REG["data"]["cursor"]);self.assertEqual(out["trace"],REG["trace"]);self.assertEqual(out["data"]["list"][0],ORD)
    def test_booleans_not_string(self):
        for v in ('true',1,None,False): self.assertEqual(self.rows(REG,{AD:v,HB:v}),REG["data"]["list"])
    def test_no_shape_no_rewrite(self):
        for raw in ('null','[]',' {"data":[1]} ',' {"data":{"list":{}}} ','{"data":{}}','[NaN]', '{broken'):
            self.assertEqual(candidate(raw,F,200,P),raw)
    def test_unrelated_exact_passthrough(self):
        raw=' '+canon(REG)+' '
        for url in (N,R,F+'/extra',F+'extra','http'+F[5:],F.replace('napi.','other.'),F.replace('.com/','.com.evil.test/'),F.replace('://','://u@')):
            self.assertEqual(candidate(raw,url,200,P),raw)
    def test_query_and_status_string(self): self.assertEqual(self.rows(REG,url=F+'?page=1',status='200'),[ORD,RECOMM,PINNED,MIX,CAROUSEL])
    def test_status_incompatible(self):
        raw=canon(REG)
        for s in (None,206,204,401,500,'200 OK',200.0): self.assertEqual(candidate(raw,F,s,P),raw)
    def test_explicit_protection_of_three_legacy_options(self):
        raw=' '+canon(REG)+' '
        self.assertEqual(candidate(raw,F,200,{FOCUS:True,PIN:True,GRADE:True}),raw)
        self.assertEqual(candidate(raw,N,200,P),raw)
    def test_nonempty_fallback(self):
        raw=' '+canon(feed(LUCK,PROMO))+' ';self.assertEqual(candidate(raw,F,200,P),raw)
    def test_no_target_exact_raw_passthrough(self):
        raw='  '+canon(feed(CAROUSEL,PINNED,ORD))+'\t\n';self.assertEqual(candidate(raw,F,200,P),raw)
    def test_all_masks(self):
        keys=list(P)
        for mask in range(32):
            flags={k:bool(mask&(1<<i)) for i,k in enumerate(keys)}
            expected=[ORD,RECOMM,PINNED,MIX,CAROUSEL]+([] if flags[AD] else [PROMO])+([] if flags[HB] else [LUCK]);self.assertEqual(self.rows(REG,flags),expected)
    def test_stable_difference_is_intentional(self):
        old=decode(baseline(frozen(),canon(REG),P))["data"]["list"]
        self.assertEqual(old,[ORD,RECOMM]); self.assertEqual(self.rows(REG),[ORD,RECOMM,PINNED,MIX,CAROUSEL])
    def test_second_pass_exact(self):
        first=candidate(canon(REG),F,200,P);self.assertEqual(candidate(first,F,200,P),first)
    def test_oversize_fail_open(self):
        raw=canon(feed(PROMO,ORD,row('中'*1_100_000)));self.assertEqual(candidate(raw,F,200,P),raw)

def benchmark():
    # Workloads differ semantically, so only report local candidate costs, not a production speedup.
    cases={"unchanged":canon(feed(*([ORD]*1800))),"positive":canon(feed(*([ORD]*1800),PROMO))}
    for label,raw in cases.items():
        values=[]
        for _ in range(11):
            t=time.perf_counter_ns();candidate(raw,F,200,P);values.append((time.perf_counter_ns()-t)/1e6)
        print("BENCH",json.dumps({"case":label,"bytes":len(raw.encode()),"samples":10,"median_ms":round(statistics.median(values[1:]),2),"scope":"Python/jq CLI plus process startup, one synthetic workload, not Loon"}))

if __name__=="__main__":
    suite=unittest.defaultTestLoader.loadTestsFromTestCase(StandaloneTests)
    run=unittest.TextTestRunner(verbosity=2).run(suite)
    if run.wasSuccessful() and os.environ.get("BENCH")=="1": benchmark()
    raise SystemExit(0 if run.wasSuccessful() else 1)
