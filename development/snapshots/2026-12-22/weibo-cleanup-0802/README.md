## 2026-12-22 08:02 北京｜补微博首页品牌推荐广告

仅在 `api.weibo.cn/2/statuses/container_timeline_hot` HTTP 200 的顶层 `items` 处理明确广告：同一条须有 `category=feed`、`item_category=status`、数值 `is_ad=1`、对象 `promotion` 与 `ad_object`，且平台来源字段标注「微博品牌推荐」。不按作者、正文或广告词过滤，不动普通视频、正常评论入口、详情页及其它规则。新增独立默认开启开关 `weibo_feed_brand_ad`（隐藏首页品牌推荐广告（实验））；初始 MITM 主机和 Loon 最低版本不变。

139 条真实交换中，仅首页推荐接口 2 份原始与 2 份实际改写后响应进入回放；同一次广告交换两份副本各删一张，另一份响应原样。12 个合成反例通过（普通/缺广告标志/类型异常/大整数），返回结构与预期完全一致、重复执行不变。手机显示仍待真机确认，实包回放不等于真机通过。公开仓库不含原 HAR 或用户数据。

原[微博净化订阅](https://loon-sunsun.vercel.app/weibo-profile-compat.plugin)不变。源 `0cece0f00036fa1909a1d71020bc23cc7ea73417`；线上 `dpl_FkpaH1VKyatQ2hGX1CwGMjLGpz7` READY 并核对正式域名。30 个资源 HTTP 200，按实际响应内容 SHA-1 与发布清单比对，29 个非目标资源不变；新主文件 SHA-256 `6ecb97b7916d4cac3419be3296a6acdcf25505b49142fc28fb3066287a6a4ec5`；官方图标仍 HTTP 200。若有误伤，关闭 `weibo_feed_brand_ad` 即独立回滚；源快照含 07:50 旧插件，生产旧部署 `dpl_65CEimvZYUnKQdEc6zTyjDFjFynX`，后续有其它插件变更勿回滚整站。

[回放及部署清单](MANIFEST.json)
