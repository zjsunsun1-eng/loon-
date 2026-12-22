# 微博净化 18:35 综合搜索页顶部模块整区移除
18:27:17 原始 HAR 109交换，/2/searchall 四份当前和四份原始；pageData.containerid 实际 100103type=1（综合）。顶部主导航 channelInfo.channels、selected tab 的 channelInfo.channelConfig.selectInfo、navigationBar、navInfo、footer/paging 均保持。仅综合页新开关默认true，其余开关默认、JS、MitM、顺序不改。原相关搜索规则继续独立。
- 二级关键词推荐 strip 实际 loadedInfo.serviceMap.filter_label_data，三个样本各15 labels，删除整个专用容器，无文案依赖，保留serviceMap其他服务。初次定位的 selectInfo 属于主导航状态，不删除。
- 超话直达 group/grid，非空且所有子项都是 dynamic/search_direct_item；删除整个独立区域。
- 推荐官方账号 group/vertical 独立卡10+searchLine 全组删除，混合或普通用户搜索结果保留。
- 智搜分组，card236 的 wboxParam.titleCardData.user明确系统微博智搜，后接197/6；独立组完整删除。单独 card236 也存在，且长句搜索的上方 arrayText 为对象、前置span，只有紧邻明确独立AI卡才能删除问句和span。普通微博feed即使名称/正文相似完全不动。
真实8份响应最终回放：四份当前、四份原始，每个视图合计删除10个头部items及3个独立标签容器；与独立Python结构期望比对全部其他数据，幂等。第一轮差异仅精确移除卡但未覆盖问题/关键词，继续检查得出真实结构；一个私有诊断报告索引错误未成功，修正后重测，未推广失败候选。223合成jq检查含非综合tab/未知结构/混合/正常作者/关闭/请求边界/导航分页保护。真机仍待确认；原始HAR不公开。
回滚关闭 weibo_search_top_modules 或只恢复 rollback.plugin（18:20版），其他29资源保持。Loon3.5.4(1028)，https://nsloon.app/docs/Rewrite/rewrite_v2/。
