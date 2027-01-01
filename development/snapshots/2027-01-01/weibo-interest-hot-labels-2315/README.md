# 微博净化｜热点、你感兴趣推荐整条过滤（2027-01-01 23:15 北京）
用户 23:11 明确要求移除截图「热点」和「你感兴趣的」推荐整条。现有正式订阅新增独立默认开启开关，不按特定账号、品牌或正文关键词屏蔽。限定 api.weibo.cn /2/statuses/container_timeline_hot 或 container_timeline 的 HTTP 200 响应；根据卡片顶部授权标签、推荐原因、结构化标题/来源标签等显式元数据，识别精确热点、你感兴趣/可能感兴趣标签，整条 feed/status 或明确标题的推荐 group/card 删除。规则在既有标签清理前执行，正常正文、用户昵称、转发正文、评论与其他页面规则不动。

验证：2026-12-31 20:43 HAR1555 原始7条及改写6条实际列表均保持不变；2027-01-01 09:17 HAR1556 无首页列表。23:09截图没有新原始 HAR，目标标签具体字段仍待真机确认，正例为已知结构的实验投影，不能冒充真实目标。jq 1.7：11正例、10反例、3混合/异常/幂等、2真实回放通过，其他旧规则全部一致。未开启不执行新增规则。
线上 deployment dpl_55GBcNJibiVwkjQXH4eREXeeGvJh READY，原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 字节回读与候选一致。旧 deployment dpl_9LQ2Fbfg8h6KfMyHXuQbhsMfMeG9 保留。72个资产名称完整，71非目标UID不变。旧版仅需关闭新增开关即可恢复；亦可单文件恢复 before.plugin。
不公开原始HAR或个人信息。测试脚本引用本地已授权 HAR，公开目录不含原始响应。
