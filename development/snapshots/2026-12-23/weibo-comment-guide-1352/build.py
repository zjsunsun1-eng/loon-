from pathlib import Path
import re,json,hashlib
base=Path('baseline.plugin').read_text()
assert hashlib.sha256(base.encode()).hexdigest()=='b51ff8f22c2a889ca8c3b4ab90fad777e6aa9d0a3f54074882fe5e38f2df4923'
key='weibo_feed_comment_guide'
lines=base.splitlines(keepends=True)
old=next(s for s in lines if s.startswith('response if ${'+key+'}'))
route='(?:container_timeline_hot|container_timeline)'
assert route in old
m=re.search(r'response\.json\.jq\(("(?:\\.|[^"\\])*")\)',old)
prog=json.loads(m[1])
oldpred='.data.comment_guide_type==0 and (.data.comment_guide_placeholder|type)=="string"'
assert prog.count(oldpred)==1
newpred='(('+oldpred+') or (.data|((has("comment_guide_type")|not) and (.comment_guide_placeholder|type)=="string" and (.comment_guide_placeholder|test("\\\\S")) and (.comment_guide_ext|type)=="string" and (.comment_guide_ext|length)>0)))'
newprog=prog.replace(oldpred,newpred)
hot=old.replace(route,'container_timeline_hot')
latest=old.replace(route,'container_timeline').replace(m[1],json.dumps(newprog,ensure_ascii=False))
out=''.join(lines).replace(old,hot+latest).replace('#!date=2026-12-23 13:46','#!date=2026-12-23 13:52')
Path('formal.plugin').write_text(out)
print('split mutually exclusive exact routes; old hot rule unchanged; only missing type + nonempty placeholders/extensions in latest')
print(newprog)
