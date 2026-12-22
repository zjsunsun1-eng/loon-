from pathlib import Path
import json,hashlib,re
p=Path(__file__).parent
def cfg(s):
 out={};key='meta'
 for l in s.splitlines():
  if l.startswith('[') and l.endswith(']'):key=l[1:-1];continue
  if l.strip() and (key=='meta' or not l.lstrip().startswith('#')):out.setdefault(key,[]).append(l)
 return out
b=cfg((p/'before/hupu.plugin').read_text())
t=cfg((p/'test/hupu-compat-test.plugin').read_text().replace('hupu-compat-sunsun.vercel.app','loon-sunsun.vercel.app'))
c=cfg((p/'hupu.plugin').read_text())
assert len(c['Argument'])==42 and len(c['Rewrite'])==50 and len(c['Script'])==2
assert [x for x in c['Argument'] if not x.startswith('recommend_lab_r3 = ')]==b['Argument']
assert c['Rewrite']==b['Rewrite'] and c['MITM']==b['MITM']==t['MITM']
assert c['Script']==t['Script']
assert [x for x in c['Argument'] if not x.startswith(('home_christmas_tab = ','recommend_lab_r3 = '))]==[x for x in t['Argument'] if not x.startswith('recommend_lab_r3 = ')]
assert [x for x in c['Rewrite'] if not x.startswith('response if ${home_christmas_tab}')] == t['Rewrite']
assert all(n in ''.join(c['Argument']) for n in ['home_christmas_tab = switch,true','recommend_lab_r3 = switch,true'])
assert hashlib.sha256((p/'hupu-recommend-lab-r3.js').read_bytes()).hexdigest()=='5d2e3d847c7f6e72e41e4d0f8e2be8bc7405768f4d5ffedac339cfabc7bfc160'
assert 'hupu-compat-sunsun.vercel.app' not in (p/'hupu.plugin').read_text()
print('PASS exact full merge: base 41/50, tested 41/49; final 42 switches, 50 Rewrite, 2 scripts, 3 MitM. Both changes retained, old code exact.')

