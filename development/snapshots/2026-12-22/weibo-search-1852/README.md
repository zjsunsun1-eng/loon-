# 微博 18:52 搜索广告、抽奖公示、实时浮条完整移除
真实18:47:33上传 HAR，264交换。/2/searchall 当前5、原始5，包含首屏与后续分页。三个独立开关默认true，原开关键/默认、其他 Rewrite/Script/MitM 不修改。
- 广告整条：feed/status 明确 is_ad=1、promotion/ad_object对象及广告状态类型或双浅深色广告标签，非根据博文文字、作者、图片或视频识别；真实当前5条广告，全部命中。
- 抽奖公示：common_struct 的 type=0/origin_object_type=common/name=微博抽奖公示/desc=微博抽奖平台全程监督/url与按钮结构吻合，仅删除该条横卡，数组空时移除字段。4张当前横卡。保留正文、图片视频、url_struct、普通互动及其它 common_struct。
- 实时微博底部条：综合tab 100103type=1，删除其独立 loadedInfo.serviceMap.discuss_floor 及嵌入 card291（明确实时微博描述与卡型）；另删 searchResult footer（菜单包含讨论与问智搜）免分页重新出现。3份含discuss/card291，所有5份含footer。顶部 channelInfo、导航、实时tab本身、moreInfo分页不变。非综合页底部不改。
初版仅识别discuss/card291，footer菜单名不完全相等；真实回放确认后用结构类型+双菜单语义标识，最终5份footer均覆盖。10真实响应×8开关＝80组回放，独立Python比较非目标数据完整一致，幂等；152合成通过。真机待验。官网下载规则未用；Loon官方Rewrite文档 https://nsloon.app/docs/Rewrite/rewrite_v2/ 3.5.4(1028)。
回滚关对应新开关或只恢复 rollback.plugin，已知18:35基线。原始HAR不公开。
