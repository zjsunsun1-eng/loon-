# 微博净化 21:50

## 2026-12-22 21:50 北京｜微博详情与推荐流四项净化
[研发、测试与回滚](../snapshots/2026-12-22/weibo-detail-2150/README.md)。21:32:12、21:39:15两份实包，共1591网络记录。定位相关评论228/143组及10条supp评论、推荐关注4/143/30组、汇川内层222广告、首页comment_summary。保留旧开关及MitM；新增两独立默认开关，已有关注/广告沿原开关；真实原始/当前回放无正常内容差异。最终严格补充ad_from_comment===true，31个真实标志均符合，11组末版JS与15组jq合成测试通过。Loon真机待验。

## 证据与根因
- 21:32:12 抓包515条，21:39:15抓包1076条；SHA256与字节数逐一从私库核验。
- 详情评论原始items[9]、现行[7]，228相关评论标题+143分隔组之后10条is_comment_supp=1、ad_from_comment=true的补充评论。只删除完整组及紧邻已确认补充评论；保留原帖评论、分页和正常评论按钮。与既有同路由JS合并，不新增争抢同一响应的jq/JS。
- 详情页关注推荐同一API的新三卡组：4标题“推荐关注博主”、143分隔及30用户卡；旧规则只识别旧相关推荐结构。整组删除，保护其他用户卡。
- 详情页汇川广告外层wboxcard/236、is_ad_card=1/is_detail=true、promotion对象，内层222/汇川/商业标识/feedback/pic。旧版仅内层224和视频型，故漏删；精准补齐222汇川变体而非按广告字样。
- 首页热评来自feed/status的comment_summary独立容器，确有comment_list、comment_info、like icon/type、scheme。按用户意图删除整对象。保留帖主体、图片、视频、互动数据。
- 受限回放运行见 HAR-REPLAY.json。真实网络响应体本地引擎回放，不等于iPhone运行。原生jq和JS URL路径分离；既有开关27个不改、增加2个默认开启。没有扩大MitM、未改其他插件；真实Loon匹配、缓存与设备效果待用户验证。

## 回滚
关闭两新开关，相关关注与广告仍可分别关闭原开关；若需原版本，使用rollback.plugin原订阅内容，旧脚本仍保持原URL和原字节，不整体回滚其他插件。回滚部署ID见HAR-REPLAY.json；仅恢复目标资源。

## 执行复现
jq 1.7: python3 test.py；Node: node test-related.js。replay.py为私库运行中原始回放的可复核源码，最后的标志收紧证明见HAR-REPLAY.json。真实HAR不公开。
