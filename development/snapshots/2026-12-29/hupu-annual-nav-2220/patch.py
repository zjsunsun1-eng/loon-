from pathlib import Path
import json
p=Path('old.plugin').read_text()
lines=p.splitlines(keepends=True)
i=next(i for i,s in enumerate(lines) if s.startswith('response if ${hide_video} == true'))
assert lines[i+1].startswith('response if ${hide_video} == false') and lines[i+2].startswith('response if ${home_christmas_tab} == true')
legacy=json.loads(lines[i+2].split('response.json.jq(',1)[1].rstrip().removesuffix(')'))
Path('old-activity.jq').write_text(legacy+'\n')
# retain exact previous rule and add safe structural known identity with navId/en as number/string.
q=legacy.replace('(.navId==77 and .en=="gamexmas") or (.navId==78 and .en=="2026")','((.navId|tostring)=="77" and .en=="gamexmas") or ((.navId|tostring)=="78" and (.en|tostring)=="2026")')
# exact H5 annual activity route, not wording or adjacency
q=q.replace('else false end; def campaign:', '''else false end; def annual: type=="object" and .type=="H5" and (.jumpLink|type)=="string" and (.jumpLink|ascii_downcase|test("^huputiyu://webview/create[?](?:[^&#]*&)*url=https%3a%2f%2fm[.]hupu[.]com%2factivity%2fepic%2fannual[0-9]{4}[.]html(?:&|%3f|$)")); def campaign:''',1)
q=q.replace('if any(.[]; known) then map(select(known|not))','if any(.[]; known or annual) then map(select((known or annual)|not))')
assert 'def annual:' in q
jq='(if $activity=="true" then ('+q+') else . end) | (if ((.result.topNav.navs|type)=="array") then (if $hide=="true" then .result.topNav.navs |= map(select(.en != "videofeed")) elif $swap=="true" then .result.topNav.navs |= ((map(.en)|index("hotRank")) as $a | (map(.en)|index("videofeed")) as $b | if $a != null and $b != null then .[$a] as $h | .[$b] as $v | .[$a]=$v | .[$b]=$h else . end) else . end) else . end)'
Path('nav.jq').write_text(jq+'\n')
for var,key in {'activity':'home_christmas_tab','hide':'hide_video','swap':'swap_video'}.items():jq=jq.replace('$'+var,'"${'+key+'}"')
rule='response if (${home_christmas_tab} == true || ${hide_video} == true || ${swap_video} == true) && ${request.method} == "GET" && ${response.status} == 200 && ${url} ~= /^https:\\/\\/games\\.mobileapi\\.hupu\\.com\\/\\d+\\/[\\d.]+\\/bpldeviceapi\\/device\\/v1\\/nav\\/detail(?:\\?|$)/i then response.json.jq('+json.dumps(jq,ensure_ascii=False)+')\n'
lines[i:i+3]=[rule]
p=''.join(lines).replace('#!date=2026-12-25 19:48','#!date=2026-12-29 22:20',1).replace('#!version=0.2.3','#!version=0.2.4',1)
Path('new.plugin').write_text(p)
