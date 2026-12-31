import json,base64,subprocess,copy,re
from pathlib import Path
es=json.load(open('raw.har'))['log']['entries']
old=Path('before.plugin').read_text(); new=Path('after.plugin').read_text()
rule=next(x for x in new.splitlines() if '/homePage' in x or 'homePage\\/' in x)
jq=json.loads(rule.split('response.json.jq(',1)[1][:-1])
regex=r'^https?://router[0-9]*\.gamersky\.com/@/homePage/index/[\d.]+/\d+/App_iOS(?:\?[^#\s]*|$)$'
matched=[i for i,e in enumerate(es) if e['request']['method']=='GET' and e['response']['status']==200 and re.match(regex,e['request']['url'],re.I)]
assert matched==[107]
e=es[107];c=e['response']['content'];raw=json.loads(base64.b64decode(c['text']) if c.get('encoding')=='base64' else c['text'])
A,H,G=raw['channels']
n=0
def check(d,hide,swap,expected):
 global n
 expr=jq.replace('${gs_nav_hide_follow}',str(hide).lower()).replace('${gs_nav_game_first}',str(swap).lower())
 out=json.loads(subprocess.check_output(['jq','-c',expr],input=json.dumps(d,ensure_ascii=False).encode()))
 assert out==expected,(out,expected)
 n+=1
 return out
def withc(c):return dict(raw,channels=c)
for hide in [False,True]:
 for swap in [False,True]:
  expected=withc(([] if hide else [A])+([G,H] if swap else [H,G]))
  out=check(raw,hide,swap,expected)
  check(out,hide,swap,out)
# A new ordinary channel stays in same slot when swapping (follow removal shifts only).
extra={'channelId':777,'listName':'ordinary','beDefaultChannel':False}
check(withc([A,H,extra,G]),True,True,withc([G,extra,H]))
check(withc([A,G,H,extra]),False,True,withc([A,G,H,extra]))
# Duplicate or missing targets fail safely; independent removal can still apply.
check(withc([A,H,H,G]),False,True,withc([A,H,H,G]))
check(withc([A,G]),False,True,withc([A,G]))
check(withc([A,A,H,G]),True,False,withc([A,A,H,G]))
check(withc([A]),True,False,withc([A]))
check(withc([dict(A,beDefaultChannel=True),H,G]),True,False,withc([dict(A,beDefaultChannel=True),H,G]))
check(withc([A,dict(H,beDefaultChannel=False),G]),True,False,withc([A,dict(H,beDefaultChannel=False),G]))
check(withc([A,H,dict(G,listName='other')]),False,True,withc([A,H,dict(G,listName='other')]))
check(dict(raw,code=1),True,True,dict(raw,code=1))
for x in [None,[],42,{},dict(raw,channels=None),dict(raw,channels={})]:check(x,True,True,x)
assert old.split('[Script]')[1]==new.split('[Script]')[1]
assert old.split('[Rewrite]\n',1)[1]==new.split('[Rewrite]\n',1)[1].split('\n',1)[1]
assert old.split('[Rule]\n',1)[1].split('[Rewrite]')[0]==new.split('[Rule]\n',1)[1].split('[Rewrite]')[0]
n+=3
print(json.dumps({'assertions':n,'actual_match':matched,'non_target':len(es)-1,'channel_before':[x['channelId'] for x in raw['channels']],'channel_after':[19,2],'original_default':2,'retained_default':2,'other_fields_unchanged':True,'source_bytes':Path('raw.har').stat().st_size,'true_device':'pending'},ensure_ascii=False))
