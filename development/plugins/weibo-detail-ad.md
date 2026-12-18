# 微博详情页广告

2026-12-19 06:37 北京时间：仅隐藏正文与评论之间的商业广告卡，保留正文、分享工具、评论、互动及推荐。

- 主仓库正式树无自有微博插件。独立候选提交 [49a42f80](https://github.com/zjsunsun1-eng/loon-/commit/49a42f80d7623c6b015e21da2c0ab3cdc4124897)，未改其他插件，未部署 Vercel。关闭候选开关或删候选插件即可回退。
- 证据：用户截图确认界面位置；公开参考 [weibo_json.js](https://github.com/ddgksf2013/Scripts/blob/master/weibo_json.js) 提供接口及 adType 标签候选；独立实现。实际该页 HAR 未收到，不假定候选字段命中真机。
- 仅匹配 api.weibo.cn /2/statuses/container_detail 成功响应，处理顶层及页头 items 的显式广告标签，跳过明确正文和评论类别；不按内容关键词、宽泛卡片编号或整接口拦截。
- 9/9 JS 模拟验证正常、无广告、结构异常、畸形、相邻路径及域名、评论接口、仅文字/卡片编号、重复执行。无真机 Loon 验收、无正式订阅。


## 2026-12-19 06:47 北京｜微博测试订阅改用 Vercel

- 用户指定 Vercel、不要 GitHub 订阅。[微博独立测试订阅](https://loon-sunsun.vercel.app/weibo-detail-ad.plugin) 与同域脚本已验证 HTTP 200、全文匹配源 e798bf85。Vercel dpl_GVxQKCPQA85a87jtd73UZ9aHaeJz READY，原生产回滚点 dpl_2ao9Ve2mvxmwxfQvARWazUZ9Ds1o。
- 只新增微博两个公开测试文件，现有 19 个地址均 HTTP 200、长度/内容 SHA-1 与原样一致，服务文件 UID 不变（清单目录前缀规范化对比）。未触及 GPT Translate。仅确认分发，广告是否隐藏仍待真机。


## 2026-12-19 06:50 北京｜微博测试版补图标

源 ead851ad。只加 App Store 微博（350962117，SINA Corporation）的 Apple CDN 512×512 JPEG 官方图标及更新时间，不改脚本、规则、订阅地址。Vercel dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm READY，回滚点 dpl_GVxQKCPQA85a87jtd73UZ9aHaeJz；21 个地址实读 HTTP 200/原文或哈希一致，清单仅微博插件 UID 变化。已通知刷新原 Vercel 测试订阅；真机图标与去广告效果仍待反馈。


## 2026-12-19 06:58 北京｜微博独立测试版真机未通过

- 用户真机截图显示正文下方、转发/评论/点赞栏上方的「广告」卡仍在（素材与初次截图不同，同位置）。现有 Vercel 测试版源 `ead851ad`、部署 `dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm`。此前 9/9 是模拟结果，仅证明脚本在样本条件下工作，不证明实际命中。没有本次广告出现时的 HAR 或脚本命中日志，无法判断是其他来源、字段不符、缓存还是规则竞争。
- 保留失败记录，不合并正式版，不扩大到整域/整个评论接口，不仅凭创意文案判定，不重复发布同一规则。下一步仅需从打开微博详情前到广告出现的一次最小抓包，核对该轮实际广告结构与规则命中；保留分享、正文及评论，不上传原包或敏感信息到公共仓库。无部署改动。


## 2026-12-19 07:04 北京｜微博实包定位与测试订阅更新

授权的本次单页 HAR 已还原，5 片、5,549,823 字节、65 请求（57 微博相关）。同一详情接口 3 份响应中，广告位都在 `pageHeader.data.items`，没有旧规则依赖的 `adType`。真实结构为 `is_ad_card=1`、`is_detail=true`、`promotion` 对象，且分别为 wboxcard/236（有视频对象）与 card/222（有反馈按钮对象）。只删除该路径严格匹配的两个结构，原正文及其余字段保持原始 JSON 字节片段，不按文案、素材、用户或宽泛编号误删。HAR 不入仓，临时文件清除。

实包回放 3/3 各去一张，62 条其他请求原样放行；合成断言 8/8（含大数字原样保留、错误路径、缺标志）；无真机复测。开关及最低 Loon 3.5.4 (1028) 不变，官方图标 HTTP 200。源 03e7e6d1；独立 [Vercel 测试订阅](https://loon-sunsun.vercel.app/weibo-detail-ad.plugin) 原地址，部署 dpl_DRozadyoqQMggLx99PcUqR7w2MPM READY，21 个在线文件比对通过，只变微博插件和脚本。回滚：关闭独立开关或撤回至 dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm（完整保留发布快照，不动其他插件），未合并正式版。待用户在 Loon 刷新后重新打开微博详情。
