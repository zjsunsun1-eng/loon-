#!/usr/bin/env python3
"""Replay the deployable plugin's exact jq expressions. Requires Python 3 and jq."""
import json,re,subprocess,pathlib,itertools,copy,sys
here=pathlib.Path(__file__).resolve().parent
if len(sys.argv)!=2:
    raise SystemExit("usage: python3 test.py /path/to/ithome.plugin")
plugin=pathlib.Path(sys.argv[1]).read_text()
fixture=(here/'fixture.json').read_bytes()
orig=json.loads(fixture)
def extract(txt):
    out={}
    for line in txt.splitlines():
        m=re.match(r'response if \$\{(\w+)\}.*?response.json.jq\(("(?:[^"\\]|\\.)*")\)$',line)
        if m:out[m.group(1)]=json.loads(m.group(2))
    return out
rules=extract(plugin)
expected_keys=['removeHongbao','removeFocus','removeAds','removePinned','removeGrade']
assert list(rules)==expected_keys
def jqr(body,rule):
    return subprocess.run(['jq','-c',rule],input=body,stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=True).stdout
def run(body,params):
    for k,v in params.items():
        if v:body=jqr(body,rules[k])
    return json.loads(body)
expected=copy.deepcopy(orig)
del expected['data']['list'][6]
for flags in itertools.product([False,True],repeat=4):
    params=dict(zip(expected_keys[:4],flags))
    got=run(fixture,params)
    assert got==(expected if flags[0] else orig),flags
    assert run(json.dumps(got).encode(),params)==got
# Both previously supported and newly evidenced classes plus negative controls.
mk=lambda t,u,item=1,**kwargs: {'feedType':t,'feedContent':{'itemType':item,'url':u,**kwargs}}
ad='https://img.ithome.com/zuihuimai/static/s11/2026-zfb/banner.html?t=20261226'
fixtures=[
    (mk(10004,ad),False),
    (mk(10004,ad.replace('2026','2027')),False),
    (mk(10004,ad.split('?')[0]),False),
    (mk(10004,ad,2),True),
    (mk(10000,ad),True),
    (mk(10004,ad.replace('img.ithome.com','evil.example')),True),
    (mk(10004,ad.replace('banner.html','banner.html2')),True),
    (mk(10004,['x']),True),
    (mk(10004,None),True),
    (mk(10023,'x',templateName='hongbao'),False),
    (mk(10023,'x',templateName='loginGuidePro'),True),
    (mk(10004,'https://img.ithome.com/zuihuimai/static/s11/2026-other/banner.html'),True)
]
for row,keep in fixtures:
    body={'data':{'list':[row],'stamp':'x'},'success':True}
    assert json.loads(jqr(json.dumps(body).encode(),rules['removeHongbao']))['data']['list']==([row] if keep else [])
for body in [{},{'data':{}},{'data':{'list':None}},{'data':{'list':'bad'}}]:
    assert json.loads(jqr(json.dumps(body).encode(),rules['removeHongbao']))==body
print('PASS: 16 switch combinations, 16 repeated idempotence, 16 synthetic boundary tests')
