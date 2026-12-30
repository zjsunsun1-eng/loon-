# 微博净化：新浪新闻账号整卡过滤及品牌广告 AI 评论模块

北京时间 2026-12-30 15:08 正式线上回读。官方账号 https://www.sina.cn/media/2028810631 证明 UID 2028810631；用户明确允许整账号去除，普通帖子亦隐藏，仅推荐及最新微博接口。

14:52 上传 HAR1540（139请求）：三次首页原始32条→27条，5条广告删除；对应新浪新闻主卡缺失，不能证明新主卡类型。广告专用 brand_ai_comments 返回 50 条字符串，清空 data 且保持 msg，非正常评论。昨晚1533/1536/1537资料辅助搜索，未找到目标卡。真实6份首页响应与合成插入、幂等和反例等30断言通过；真实目标卡未捕获，待真机。

生产 dpl_2yAei7KnespPzSihJj2j6tnFDyKL READY；71/71 HTTP200及SHA1一致，70非目标 UID 不变；正式订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin ，目标 SHA1 8645d11876783d6f42afdecd122f53408bcf033a。旧 dpl_4aVGC24Vx85mcY9RoEmQDxjrMucx，优先关闭两个新增开关，或仅恢复 formal-before.plugin。原始HAR未上传。