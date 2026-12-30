import json,re,datetime
from pathlib import Path
old=Path('old.plugin').read_text()
jq=Path('nav.jq').read_text().strip()
# Select based on stable campaign module structure, independently of position or presence of another known campaign.
start=jq.index('def annual:')
end=jq.index('def campaign:')
jq=jq[:start]+'''def annual: if type!="object" or .type!="H5" or (.jumpLink|type)!="string" then false else (.jumpLink|ascii_downcase|gsub("%25";"%")|gsub("%3a";":")|gsub("%2f";"/")|gsub("%3f";"?")|test("^huputiyu://webview/create[?](?:[^&#]*&)*url=https://m[.]hupu[.]com/activity/epic/annual[0-9]{4}[.]html(?:[?&#]|$)")) end; '''+jq[end:]
start=jq.index('def enis(')
end=jq.index(' else . end) | (if ((.result.topNav.navs')
jq=jq[:start]+'''if type!="object" then . elif (.result|type)!="object" then . elif (.result.topNav|type)!="object" then . elif (.result.topNav.navs|type)=="array" then .result.topNav.navs |= map(select((known or annual or campaign)|not)) else . end)'''+jq[end:]
# Make the existing structural campaign route resilient to plain and encoded links.
jq=jq.replace('(.jumpLink|ascii_downcase|test("^huputiyu://webview/create[?](?:[^&#]*&)*url=https%3a%2f%2f(?:m[.]hupu[.]com%2factivity%2f|activity-static[.]hupu[.]com%2f(?:colorbox-activities|shaper)%2f)"))','(.jumpLink|ascii_downcase|gsub("%25";"%")|gsub("%3a";":")|gsub("%2f";"/")|test("^huputiyu://webview/create[?](?:[^&#]*&)*url=https://(?:m[.]hupu[.]com/activity/|activity-static[.]hupu[.]com/(?:colorbox-activities|shaper)/)"))')
Path('new-nav.jq').write_text(jq+'\n')
# Preserve exact rule path, guards, switches and all unrelated lines; use existing escaped jq grammar.
prev=next(l for l in old.splitlines() if 'nav\\/detail(?:' in l)
m=re.search(r'response.json.jq\((".*")\)$',prev); assert m
e=jq.replace('$activity','"${home_christmas_tab}"').replace('$hide','"${hide_video}"').replace('$swap','"${swap_video}"')
# The jq variables must interpolate like the previous line: existing comparison uses quoted placeholders.
e=jq.replace('$activity','"${home_christmas_tab}"').replace('$hide','"${hide_video}"').replace('$swap','"${swap_video}"')
new=old.replace(prev,prev[:m.start(1)]+json.dumps(e,ensure_ascii=False)+')')
new=new.replace('#!version=0.2.4','#!version=0.2.5')
now=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime('%Y-%m-%d %H:%M')
new=re.sub(r'^#!date=.*$',f'#!date={now}',new,flags=re.M)
Path('new.plugin').write_text(new)
print('\n'.join(new.splitlines()[:7]))
