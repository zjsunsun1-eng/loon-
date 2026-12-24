import json,re,glob,sys,hashlib,itertools
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
root=Path(__file__).parent
old=(root/'formal.plugin').read_text()
new=(root/'hupu-hot-start-test.plugin').read_text()
oldrule=next(l for l in old.splitlines() if l.startswith('response if ${global_ad_mock} == true'))
rules=[l for l in new.splitlines() if l.startswith('response if ${global_ad_mock} == true')]
assert len(rules)==2
assert old.split('[Script]',1)[1]==new.split('[Script]',1)[1]
other=lambda s:[l for l in s.splitlines() if l.startswith('response if') and not l.startswith('response if ${global_ad_mock} == true')]
assert other(old)==other(new)
args=lambda s:[l for l in s.split('[Argument]')[1].split('[Rewrite]')[0].splitlines() if ' = switch,' in l]
assert args(old)==[l for l in args(new) if not l.startswith('splash_envelope_test')]
def parse(rule):
 condition=rule.split('response if ',1)[1].split(' then ',1)[0]
 body=json.loads(rule.split('response.body.mock("json", `',1)[1].split('`, 200)',1)[0])
 tokens=[]
 pat=re.compile(r'\s*(\$\{[^}]+\}|==|~=|&&|\|\||\(|\)|true\b|false\b|"[^"]*"|/(?:\\.|[^/])+/[i]?)')
 i=0
 while i<len(condition):
  m=pat.match(condition,i)
  assert m,(condition[i:],rule)
  tokens.append(m.group(1));i=m.end()
 def evaluate(env):
  ii=0
  def atom():
   nonlocal ii
   if tokens[ii]=='(':
    ii+=1;v=or_expr();assert tokens[ii]==')';ii+=1;return v
   a,op,b=tokens[ii:ii+3];ii+=3
   val=env[a[2:-1]]
   if op=='==':
    return val==(True if b=='true' else False if b=='false' else json.loads(b))
   assert op=='~=';idx=b.rfind('/');return re.search(b[1:idx],val,re.I if b[idx+1:]=='i' else 0) is not None
  def and_expr():
   nonlocal ii
   v=atom()
   while ii<len(tokens) and tokens[ii]=='&&':
    ii+=1; nxt=atom();v=v and nxt
   return v
  def or_expr():
   nonlocal ii
   v=and_expr()
   while ii<len(tokens) and tokens[ii]=='||':
    ii+=1;nxt=and_expr();v=v or nxt
   return v
  v=or_expr();assert ii==len(tokens);return v
 return evaluate,body
f0,b0=parse(oldrule);(f1,b1),(f2,b2)=map(parse,rules)
assert b0==b2=={'ad_code':-41,'show_type':0,'ads':[]}
assert b1=={'request_id':'','ad_code':1,'ads':[],'stage_timestamp_map':{}}
def expected(u,m):
 a=urlsplit(u)
 return a.scheme=='https' and a.netloc.lower()=='goblin.hupu.com' and m=='POST' and re.fullmatch(r'/\d+/[\d.]+/interfaceAd/getOther/v3',a.path,re.I) and parse_qs(a.query,keep_blank_values=True).get('pid')==['999'] and not a.fragment
checks=0;matches=0;nonmatches=0;counts={};changed=0
def run(u,m,target):
 global checks,changed
 for g,s,t in itertools.product([False,True], repeat=3):
  env={'global_ad_mock':g,'splash_fast':s,'splash_envelope_test':t,'request.method':m,'url':u}
  pre=f0(env);p,q=f1(env),f2(env)
  assert int(p)+int(q)==int(pre),(g,s,t,u,m,p,q,pre)
  assert p==bool(pre and target and s and t),(g,s,t,m,p,target)
  if p:changed+=1
  checks+=2
paths=sys.argv[1:]
for p in paths:
 es=json.load(open(p))['log']['entries'];n=0;othern=0
 for e in es:
  q=e['request'];u=q['url'];m=q['method'];target=bool(expected(u,m))
  n+=target;othern+=not target
  run(u,m,target)
 counts[Path(p).name]={'requests':len(es),'target':n,'non_target':othern};matches+=n;nonmatches+=othern
prefix='https://goblin.hupu.com/3/8.2.78/interfaceAd/getOther/'
cases=[(prefix+'v3?pid=999','POST',True),(prefix+'v3?_os=ios&pid=999&cid=a','POST',True),(prefix+'v3?pid=999','GET',False),(prefix+'v3?pid=999','HEAD',False),(prefix+'v3?pid=9999','POST',False),(prefix+'v3?xpid=999','POST',False),(prefix+'v3?pid=998&pid=999','POST',False),(prefix+'v3?pid=999&pid=999','POST',False),(prefix+'batch?pid=999','POST',False),(prefix+'v4?pid=999','POST',False),(prefix+'v3?pid=999#f','POST',False),(prefix.replace('https:','http:')+'v3?pid=999','POST',False),(prefix.replace('goblin.hupu.com','x.goblin.hupu.com')+'v3?pid=999','POST',False),('https://bbs.mobileapi.hupu.com/3/8.2.78/topics/177','GET',False)]
for u,m,t in cases: run(u,m,t)
print(json.dumps({'schema':1,'real':counts,'real_target':matches,'real_non_target':nonmatches,'synthetic_cases':len(cases),'assertions':checks,'changed_rule_hits_across_combinations':changed,'other_rewrite_lines_identical':len(other(old)),'existing_switches':len(args(old)),'test_switches':len(args(new)),'script_and_mitm_identical':True,'formal_sha256':hashlib.sha256(old.encode()).hexdigest(),'test_sha256':hashlib.sha256(new.encode()).hexdigest(),'limitations':'Python evaluates actual changed rewrite condition text, not Loon engine; candidate response shape already in formal opt-in fallback but not independently confirmed native server envelope. No device claim.'},ensure_ascii=False,indent=2))
