# 虎扑足球球队关联卡片修复（2026-12-20 09:44 北京）

- 用户反馈：新闻文末、来源与评论之间的球队卡片仍在。公开同篇新闻 [虎扑详情](https://bbs.hupu.com/644767234.html) 的服务端页面数据，在 thread.cardList 识别两个不同类型：球队 24、球员 23；设备截图只剩球队。客户端未提供本次原始 HAR；正常匿名 App 接口不返回签名详情，本次没有继续请求签名受限接口。未检视账号、Cookie、原始 HAR 等敏感信息。
- 上线前：Vercel 原域名实际 HTTP 200，已发布 19,753 bytes，SHA-256 `0f5ee1e5a2c5810526d25120feb2324b4ece9b83a4fb2ab84979226289ea2c66`；部署 `dpl_AuhJUvYUhZZwahmMor3VVPp7huS9`，Git blob `206da5fa087ff3ba83e04984749bada50984bb6e` 与 main 匹配。
- 范围：仅更新 hupu.plugin 既有 article_tags 开关下现有同一 refactor 数字 ID 响应条件。新增 24/"24" 判定：显示字段、足球 teamLogo 路径、布尔标记、数字 bizId，以及匹配同 ID 的球队资料内链。23/30/31 行为保持；未知卡、详情其他路径、正文、回复、排序、MITM、图标、39 个开关及默认值都不改。没有球队名、ID 黑名单或新增脚本依赖。
- 回放：六篇虎扑公开新闻实际卡片数组（[原问题](https://bbs.hupu.com/644767234.html)、[英超 1](https://bbs.hupu.com/644768054.html)、[英超 2](https://bbs.hupu.com/644745019.html)、[英超 3](https://bbs.hupu.com/644628473.html)、[西甲 1](https://bbs.hupu.com/644731954.html)、[西甲 2](https://bbs.hupu.com/644748237.html)），装入模拟 App 成功外层结构后实际 jq 回放；旧规则漏 19 张球队卡，新规则滤除 19 张，比较对象仅目标卡片数组变化。另 3 个正例变体、11 个保留负例、5 个空/失败响应、5 个 URL 用例及幂等检查通过；非 App 实包/非真机，待 Loon 重新打开原新闻确认。
- 回滚：恢复上一份虎扑插件 Git blob 或仅关闭现有「隐藏文章底部关联标签（测试）」开关；若其它插件有更新，只回滚虎扑对应文件，不回滚整个项目。原订阅不变。此诊断档不保存抓包、截图或请求鉴权参数。

### 2026-12-20 09:46 北京：虎扑原订阅发布回读
- 源码 `7fce2d06a3611ddd5eb69d25380107af956843b3`、blob `fb540f62c134ccc9768776222f0a2194ede3da3f`。预览 `dpl_8yns51D7QED62H2JQTM2HazjsH2t` 与生产 `dpl_AZBudyiFNjzLJTjsHgTttKwCcGG5` 均 READY；正式域名实际指向生产。
- [原虎扑 Vercel 订阅](https://loon-sunsun.vercel.app/hupu.plugin) HTTP 200，20234 bytes，SHA-256 `415c8f5508e5db596555977ba3d30fe8ca4f61d295c07cdf38b24c069dbfb5aa`，全文与源码一致。其余 20 个文件 UID 未变，正式域名逐一 GET 与旧字节长度及 SHA-1 一致；保留原 256×256 PNG 图标 HTTP 200、39 个开关默认值及最低兼容版本。回滚前基线 `dpl_AuhJUvYUhZZwahmMor3VVPp7huS9`；日后其它插件已变化时只回滚虎扑文件。
- 公开网页真实字段＋模拟 App 外层 jq 回放通过，尚无这次 App HAR 或最新真机验收。用户可刷新原订阅，再重新打开该新闻。未触及其他插件或 GPT Translate。

### 2026-12-20 09:49 北京｜用户真机通过
- 用户确认原新闻文末的足球球队卡片已经去掉。确认范围是本次复现的目标标签，不扩称所有虎扑新闻或其它功能已真机复验。
- 本轮输入为用户截图、虎扑同篇公开网页的数据和真机文字反馈，未收到或读取该新闻的 App HAR。后续只有实际解析且辨认出目标 App 的 HAR，才回执「收到，已读取虎扑 App 的抓包」。
- 本条仅补文档，不修改规则或重新部署。
