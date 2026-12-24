import json, pathlib
P=pathlib.Path(__file__).parent
old=(P/'previous.plugin').read_text()
sw='cainiao_splash_instant_mock = switch,true,tag=开屏即时空响应（实验V6）'
body='{"api":"mtop.cainiao.guoguo.nbnetflow.ads.show.cn","data":{"result":[]},"ret":["SUCCESS::调用成功"],"v":"1.0"}'
rule=r'''response if ${cainiao_splash_ads} == true && ${cainiao_warm_start_fast} == true && ${cainiao_splash_instant_mock} == true && ${request.method} == "POST" && ${request.header['nbnetflow-pit']} == "553" && ${url} ~= /^https:\/\/netflow-mtop\.cainiao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.show\.cn\/1\.0(?:\?|$)/ then response.body.mock("json", `'''+body+r'''`, 200) | response.header.set("Cache-Control", "no-cache")'''
new=old.replace('#!date=2026-12-24 12:45','#!date=2026-12-24 12:56',1).replace('cainiao_splash_no_synthetic = switch,true,tag=开屏候选清空不补记录（实验V5）','cainiao_splash_no_synthetic = switch,true,tag=开屏候选清空不补记录（实验V5）\n\n'+sw,1).replace('[Rewrite]\n','[Rewrite]\n'+rule+'\n\n',1)
(P/'cainiao.plugin').write_text(new)
(P/'mock.json').write_text(body+'\n')
