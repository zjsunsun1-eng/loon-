## 2026-12-22 08:18 北京｜过滤首页「荐读」广告卡

新增独立默认开启的 `weibo_feed_rec`，只隐藏首页推荐流内有平台双主题「荐读」标题及商业标记的整张卡。普通推荐、视频、评论入口、二级评论荐读开关、Apple/联通广告规则不变；地点标签未涉。08:12 上传的新实包与三份旧实包复测；手机验证待确认。

仅对 `api.weibo.cn/2/statuses/container_timeline_hot` HTTP 200 顶层 `items`。定位 `feed/status`、数值 `is_ad=1`、`mblogtype=1`、`promotion` 和 `ad_object` 对象，并要求亮/暗主题的 `content_auth_title` 同为「荐读」。旧包有缺失 `ad_state` 的同类真实商业变体，所以不将该字段设为必要条件；不按作者、广告文案或普通推荐匹配。沿用原生 jq。

4 份真实 HAR，共 683 条交换；16 份推荐流原始/改写响应，识别 4 次网络交换、8 个同目标副本。Apple/联通 3 次交换（6 个副本）不受新规则影响，旧广告规则仍命中。新增规则与旧首页广告规则两种顺序等价、幂等、11 个合成反例通过。详情和评论路由不命中。公开文件没有 HAR 或账号数据。真机效果待验证。

原订阅 [微博净化](https://loon-sunsun.vercel.app/weibo-profile-compat.plugin) 不变；源码 `e75902c5a4b4a8169ddc93afa91aadfa2b1331c6`、Vercel `dpl_AoTGUmsfrXTgHTxgMDGvci9rdYLj` READY，30 个公开资源 HTTP 200，29 个非目标资产内容不变，官方图标 HTTP 200。关闭 `weibo_feed_rec` 可独立退出；原主文件及回滚部署 `dpl_DKDnuSMQ9wNeTa4AJUuN1yBp7aAz` 保留，不要在其他插件变更后回滚整站。
