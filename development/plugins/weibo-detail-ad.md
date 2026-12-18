# 微博详情页广告

2026-12-19 06:37 北京时间：仅隐藏正文与评论之间的商业广告卡，保留正文、分享工具、评论、互动及推荐。

- 主仓库正式树无自有微博插件。独立候选提交 [49a42f80](https://github.com/zjsunsun1-eng/loon-/commit/49a42f80d7623c6b015e21da2c0ab3cdc4124897)，未改其他插件，未部署 Vercel。关闭候选开关或删候选插件即可回退。
- 证据：用户截图确认界面位置；公开参考 [weibo_json.js](https://github.com/ddgksf2013/Scripts/blob/master/weibo_json.js) 提供接口及 adType 标签候选；独立实现。实际该页 HAR 未收到，不假定候选字段命中真机。
- 仅匹配 api.weibo.cn /2/statuses/container_detail 成功响应，处理顶层及页头 items 的显式广告标签，跳过明确正文和评论类别；不按内容关键词、宽泛卡片编号或整接口拦截。
- 9/9 JS 模拟验证正常、无广告、结构异常、畸形、相邻路径及域名、评论接口、仅文字/卡片编号、重复执行。无真机 Loon 验收、无正式订阅。
