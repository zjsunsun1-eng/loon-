# 微博净化｜2026-12-24 20:12 显式信息流广告变体

20:07:27 普通ChatGPT聊天上传原始HAR，28,929,117字节、316请求。20:05:06推荐流目标命中数值is_ad=1、ad_state=1、mblogtype=1、mblogtypename=广告、readtimetype=adMblog、adCountInfo.isAd=true；亮/暗标题为空、page_info空且无品牌来源，因此原规则漏判。复用原默认开启品牌广告开关，仅增加上述多重标记严格分支及日期；原29开关/22 Rewrite/2 Script/1 MitM不变。保留普通帖、未知类型、旧广告/荐读逻辑。5个实包feed响应、删5条、57幸存项逐对象相等、38次jq调用通过（包含反例/幂等）；原包不公开，test.py需要用户授权的原文件。无真机验收。回滚仅恢复formal-before.plugin，保留其余资源。生产部署状态见后续验收档。
