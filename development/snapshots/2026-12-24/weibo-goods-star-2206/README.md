# 微博净化 22:06：橱窗热卖与微博星宝

22:00 原始1434 HAR（628请求）定位：container_detail.pageHeader.data.items 的 group/vertical 内 card_type=3，原生 wbox extparam=from:feed_ad、oricardid=wbg_goodsadvise(_more)，标题以「的橱窗热卖」结尾；仅删整个精确纯推广组，混合组保留。profile/me.items 中 itemId=100505_-_xb、mine/card5、header.title=微博星宝、body 小程序 ID ztd1dy84vc，复用原精确数字保留脚本并新增默认独立开关，避免同接口双脚本覆盖。新脚本固定文件名防旧缓存。保存上一版插件和脚本，两个新开关关即回旧行为。实包12详情、1个人页，移除各1个整块，25其他顶层项保留，50断言通过；初测对 oricardid 后缀 _more 漏判，已精确补齐并复测。正常视频广告标记不等同付费推广，保留；NPS调查未获明确移除授权，保留。真机待确认。原始HAR不提交。
