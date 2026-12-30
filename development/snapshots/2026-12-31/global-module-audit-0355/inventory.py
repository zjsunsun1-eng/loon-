import re,json,pathlib,hashlib,subprocess,concurrent.futures
P=pathlib.Path
rows=[];checks=[]
for p in sorted(P('.').glob('*.plugin')):
 s=p.read_text();rules=[];switches=dict(re.findall(r'^([\w_]+)\s*=\s*switch,(true|false)',s,re.M))
 for n,l in enumerate(s.splitlines(),1):
  if not re.match(r'^(response|request) if ',l):continue
  parts=l.split(' then ',1)
  if len(parts)<2:continue
  head,op=parts; arg=re.findall(r'\$\{(\w+)\}',head);arg=[a for a in arg if a in switches]
  r=dict(line=n,switches=arg,op=op.split('(',1)[0],condition=head)
  if op.startswith('response.json.jq('):
   raw=op[len('response.json.jq('):];m=re.match(r'("(?:(?:\\.)|[^"\\])*")',raw)
   if m:expr=json.loads(m[1])
   elif raw.startswith('`') and raw.endswith('`)'):expr=raw[1:-2]
   else:raise RuntimeError((p,n,'unparsed'))
   expr=re.sub(r'\$\{(\w+)\}',lambda m:switches.get(m[1],m[0]),expr)
   r['jq']=expr
   r['text_predicates']=bool(re.search(r'(?:==|!=|contains\(|startswith\(|test\()[ ]*"[^"]*[\u4e00-\u9fff][^"]*"',expr))
   r['structural']=bool(re.search(r'has\(|type\)|type\s*==|map\(|select\(|\.[\w_]*(?:ad|Ad|AD|type|Type|card|Card|banner|Banner|position|Position|template|Template)',expr))
   checks.append((p.name,n,expr))
  rules.append(r)
 urls=list(dict.fromkeys(re.findall(r'https?://[^\s"\),]+?\.js(?:\?[^\s"\),]*)?',s)))
 rows.append(dict(file=p.name,sha256=hashlib.sha256(p.read_bytes()).hexdigest(),date=next((l for l in s.splitlines() if l.startswith('#!date')),None),switches=switches,rules=rules,scripts=urls,mitm=[l for l in s.splitlines() if l.startswith('hostname')],raw_rule_count=sum(1 for l in s.splitlines() if l.startswith('DOMAIN,'))))
def check(t):
 f,n,e=t
 # compile and skip execution, then run neutral inputs. Errors on unknown schema not treated as verified actual failure.
 p=subprocess.run(['jq','-n','def probe: ('+e+'); true'],capture_output=True,text=True)
 result={'file':f,'line':n,'compiled':p.returncode==0}
 if p.returncode:result['error']=p.stderr[:400]
 else:
  tests=[]
  for sample in ({},[],None,{'code':1,'error':'unchanged'}):
   p=subprocess.run(['jq','-c',e],input=json.dumps(sample),capture_output=True,text=True)
   try:o=json.loads(p.stdout); outcome='unchanged' if o==sample else 'changed'
   except:outcome='error'
   tests.append({'shape':type(sample).__name__,'outcome':outcome})
  result['neutral']=tests
 return result
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex: results=list(ex.map(check,checks))
for r in rows:
 rr=[x for x in results if x['file']==r['file']]
 print(r['file'],'switch',len(r['switches']),'route',len(r['rules']),'jq',len(rr),'syntax ok',sum(x['compiled'] for x in rr),'text-condition',sum(x.get('text_predicates',False) for x in r['rules']),'neutral errors',sum(t['outcome']=='error' for x in rr for t in x.get('neutral',[])), 'scripts',len(r['scripts']))
print('TOTAL',len(rows),len(results),'compiled',sum(x['compiled'] for x in results),'errors',[(x['file'],x['line'],x.get('error')) for x in results if not x['compiled']])
P('inventory.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
P('static-tests.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
