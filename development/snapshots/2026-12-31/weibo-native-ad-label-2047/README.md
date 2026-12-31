# 微博首页原生广告标记整卡过滤（20:47）
用户20:43上传HAR1555（4,791,609 bytes，92请求，20:42:26–34），截图明确广告标记。用户决定积极过滤任何明确广告/推广模块，不依赖品牌。真实推荐流原7条，1条传统广告已被旧规则去除；另一个广告的首页原始对象不在本包，点击后的详情原始/改写正文均存在原生广告身份：ad_state=1、readtimetype=adMblog、mark 含 WeiboADNatural，缺 is_ad、promotion、ad_object。独立品牌AI评论端点已被旧规则处理。旧首页品牌判据必须同时存在上述旧字段，可能漏掉自然广告模板。
只在现有 weibo_feed_brand_ad 条件内部新增 OR 分支：feed/status 整条卡片只要明确轻/暗界面广告标签、结构化广告标志或原生模板信号即可去除；其他标签、普通内容不误以正文文字匹配。独立荐读开关语义仍保留。原订阅、原开关默认值、所有URL、Script、Rewrite数量、MitM、评论及正常业务保持。
真实推荐流旧新均7→6；原生广告详情对象投影至首页同型wrapper，旧保留，新去除；18项合成/实际结构、单标签、幂等、正常卡片和荐读保护测试通过。此投影不冒充实际目标首页完整原包，真机待确认。
实际生产部署 dpl_DbC6ufr6Q8zHfLs8zabqvWu9ripL READY，原稳定订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 。72/72线上HTTP回读一致，71非目标UID完全一致。新SHA1 41d427772d28e7adc4fead56b1e81708825f6595，旧 d185d7a08a7fb7042642634d2da28c0abc39b366。回滚关闭首页品牌/广告整卡开关，或在最新部署仅恢复 before.plugin。旧部署 dpl_BNLApDmjRRqottG3kxnjpmoaMHtb。无原始HAR、个人信息入仓。
