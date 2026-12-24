import json,re,pathlib
old=pathlib.Path('formal-before.plugin').read_text()
key='response if ${weibo_feed_brand_ad} == true'
lines=old.splitlines(keepends=True)
ix=[i for i,s in enumerate(lines) if s.startswith(key)]
assert len(ix)==1
i=ix[0];line=lines[i]
m=re.search(r'response\.json\.jq\((".*")\)\s*$',line);assert m
expr=json.loads(m.group(1))
tail='and .data.content_auth_info_dark.content_auth_title=="广告")))'
assert expr.count(tail)==1
addition='and .data.content_auth_info_dark.content_auth_title=="广告") or (.data.ad_state==1 and .data.mblogtype==1 and .data.mblogtypename=="广告" and .data.readtimetype=="adMblog" and (.itemExt|type)=="object" and (.itemExt.adCountInfo|type)=="object" and .itemExt.adCountInfo.isAd==true)))'
new_expr=expr.replace(tail,addition)
lines[i]=line[:m.start(1)]+json.dumps(new_expr,ensure_ascii=False)+line[m.end(1):]
new=''.join(lines).replace('#!date=2026-12-23 13:52','#!date=2026-12-24 20:12',1)
assert len(lines)==len(old.splitlines(keepends=True))
pathlib.Path('formal.plugin').write_text(new)
pathlib.Path('old.jq').write_text(expr+'\n')
pathlib.Path('new.jq').write_text(new_expr+'\n')
