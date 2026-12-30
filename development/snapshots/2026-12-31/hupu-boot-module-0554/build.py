import json, datetime, pathlib
p=pathlib.Path('before.plugin').read_text()
jq=pathlib.Path('boot.jq').read_text().strip()
date=(datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8)))).strftime('%Y-%m-%d %H:%M')
rule=r'response if ${splash_fast} == true && ${splash_boot_module} == true && ${request.method} == "GET" && ${response.status} == 200 && ${url} ~= /^https:\/\/goblin\.hupu\.com\/\d+\/[\d.]+\/config\/app(?:\?[^#\s]*|$)$/i then response.json.jq('+json.dumps(jq,ensure_ascii=False)+')'
assert p.count('splash_fast = switch,true')==1
p=p.replace('splash_envelope_test = switch,true,tag=热启动原生即时空响应实验（可一键回滚）','splash_envelope_test = switch,true,tag=热启动原生即时空响应实验（可一键回滚）\nsplash_boot_module = switch,true,tag=开屏配置整模块移除（闪白实验，可回滚）')
p=p.replace('[Rewrite]\n','[Rewrite]\n# 仅移除已证实的 boot 广告位配置，保留全部其他配置和旧999即时Mock。\n'+rule+'\n',1)
p=p.replace('#!version=0.2.5','#!version=0.2.6').replace('#!date=2026-12-30 17:44','#!date='+date)
pathlib.Path('hupu.plugin').write_text(p)
print(p.splitlines()[:7])
