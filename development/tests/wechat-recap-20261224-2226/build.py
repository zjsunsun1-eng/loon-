import json,pathlib
p=pathlib.Path
jq=p('filter.jq').read_text().strip().replace('\n',' ')
plugin='''#!name=微信净化（测试）
#!date=2026-12-24 22:26
#!author=The Last of Us
#!desc=仅试验公众号近期头条回顾6条链接的元数据。不开广域拦截，不影响聊天、支付、视频、原文及留言；真机效果待验证。
#!icon=https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/f3/40/1f/f3401fb5-9ad1-23f8-4494-ab4cdf7931dc/AppIcon-0-0-1x_U007epad-0-1-0-0-sRGB-0-0-85-220.png/512x512bb.jpg
#!loon_version=3.5.4(1028)

[Argument]
wechat_article_recap = switch,true,tag=隐藏公众号近期头条回顾（实验）

[Rewrite]
'''+'response if ${wechat_article_recap} == true && ${url} ~= /^https:\\/\\/mp\\.weixin\\.qq\\.com\\/mp\\/getainfo(?:\\?|$)/ && ${response.status} == 200 then response.json.jq('+json.dumps(jq,ensure_ascii=False)+')\n\n[Mitm]\nhostname = mp.weixin.qq.com\n'
p('wechat-recap-test.plugin').write_text(plugin)
