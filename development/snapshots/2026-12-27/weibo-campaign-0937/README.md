# 微博净化：轮换活动卡 09:37

09:33:06 上传 HAR 1480（11,209,668 bytes，169请求），09:32:20.364 原始 profile/me HTTP200，13项，六张 mine/card5；现行实际脚本改写后4项（个人资料＋WBTI、年度报告、跨年三卡）。IPA 16.12.3未砸壳的资源中 emodel-mytab.json 辅助识别模板，实包证实，不屏蔽整个账户接口。新增默认开启 weibo_profile_campaign：仅已证实 mine/card5、grid、组件三段、活动图片资源路径、同一活动链接在标题/主体/脚钮中一致；不依赖中文标题，不触及独立 AI/星宝开关。原包4张新判据命中（电竞旧规则已删），其余两张仍由旧推广规则处理；实机已处理响应三卡→0、账号资料保留。原始与当前各32个旧开关组合、关闭开关逐字节等价、幂等、边界、VM 共215断言。7份评论正常发生旧逻辑改写，未有确认的广告漏出证据，不改详情/评论。32开关、23 Rewrite、2 Script、1 MitM，正式订阅原地址不变。生产 dpl_DYcVtLBFYJzNDC3HNz3B5td2mAua READY，59/59 HTTP200实际字节匹配，57原非目标文件UID和字节完全不变；新脚本带版本参数；真机待反馈。旧版单文件回滚 development/snapshots/2026-12-27/weibo-campaign-0937/formal-before.plugin，旧部署 dpl_J6mj5ZnoDJkaHZgNkqK5nvZwSMQm（其他插件更新后不得整站回滚）。原始HAR、IPA和私人资料不提交。

复现：在隔离目录私下解码 HAR 1480 第141项 `response._loonOriginal.content` 和 `response.content`，分别保存 original-141.json 和 response-141.json；禁止将原文提交。执行 `node test.cjs`。截图、回放和真机验收分开。
