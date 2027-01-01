# 微博净化｜真实模块修复（23:29 北京）
用户确认23:22版「你可能感兴趣」和「根据你的搜索推荐」仍在，并指出不应猜标签字段。前三轮仅按截图的实验规则不足。Google Drive 全局搜索/最近文档返回空并不代表没上传；改用 My Drive root 列表实际找到23:10:13 HAR1560 20,139,113字节225请求；23:16:28 HAR1561 143,541,602字节1232请求；23:20:27 HAR1562 16,427,507字节232请求。完整下载并验证字节数，未公开原包。
## 实际模块
- 兴趣推荐：HAR1561 454、901 POST /2/statuses/container_positive，action=insert，group/vertical，analysis_extra=newtimeline_positive_card:1，独立卡头、feed和span。删除整组而不是标签，保留action/target/offset。HAR1562 120 topicpage card_type1010、asyn_api_path=container/asyn、itemid及参数稳定后缀 _-_infeed_may_interest_in_1；103异步 replace 响应含同后缀group。过滤占位及实际异步组。
- 根据你的搜索推荐：HAR1561四条目标 feed/status，analysis_extra 的 recommend_source_type:9、listName:interest；recommend_source 为1286或173，不能硬编码单来源或共享的positive_recom_flag。实际同类型全部目标。按两个稳定来源属性删除整条。
- 热点：实际 content_auth_list[].content_auth=5 下浅深色 content_auth_info 类型标签，3张原始卡。AI生成 mblog_statement=1；AI附加标识 ai_tag_info 对象1034类型1/2，实际分别含AI辅助及疑似AI。保留正常自主创作/转载及普通正文中的词。
- 智搜：原始4个已知Wbox card236，id=c3enfrfqc3,page=pages/globalCardV1/index, user ID固定，后接197及可选6；独立整组删除。
- 搜索模块：实际HAR1562 192 vertical群组 [42相关用户,30] / [42超话社区,25]，删除完整组。详情2份真实原始 card248 hint=大家都在搜 及 tag_list，沿23:22精确规则。
## 验收与恢复
52个原始/改写的七类真实响应，独立Python期望与jq输出全结构比较及幂等校验零差异；各模块计数见 audit-2328.json（重复的原始/改写分开，兴趣接口两组是真实响应本身）。以真实结构替换先前推测分支，不新增品牌/账号黑名单（仅已有正式智搜系统账号ID）。保持其他旧Rewrite、Script、MitM及默认开关不变。
生产 dpl_DktW6Z4K3FeXtqKATxtM1YzrDXeP READY；原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 实际字节与候选一致；72资产名完整，71非目标UID未变。旧dpl_37HRYEaXJAz51r5kpUAfF5GJgRsr保留。关闭对应开关或仅恢复before-2328.plugin回滚。真实iOS显示待用户确认。
