#!/usr/bin/env python3
"""Generate the exact synthetic-only native Rewrite config."""
import json
head='#!name=Phase 16 Native Rewrite Synthetic Lab\n#!desc=Offline-only demonstration; default off, not an install recommendation.\n#!loon_version=3.5.4(1028)\n\n[Argument]\nlab_hide_banner = switch,false,tag=Hide synthetic banner\nlab_hide_badge = switch,false,tag=Hide synthetic badge\n\n[Rewrite]\n'
route=r'response if ${url} ~= /^https:\/\/display\.example\/lab\/native$/ && ${request.method} == "GET" && ${response.status} == 200'
for a,b in [(True,False),(False,True),(True,True)]:
 flags=' && ${lab_hide_banner} == '+str(a).lower()+' && ${lab_hide_badge} == '+str(b).lower()
 conditions=['(.key == "'+k+'" and (.value | type == "object") and .value.kind == "paid-'+k+'")' for k,active in [('banner',a),('badge',b)] if active]
 program='if type == "object" and .lab == "display-v1" and (.slots | type == "object") and (.rows | type == "array") then .slots |= with_entries(if '+' or '.join(conditions)+' then empty else . end) else . end'
 head+=route+flags+' then response.json.jq('+json.dumps(program)+')\n'
print(head,end='')
