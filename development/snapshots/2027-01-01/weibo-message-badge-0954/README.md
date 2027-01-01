# 微博消息汇总角标隐藏（2027-01-01 09:54 北京）
实读09:17:24上传HAR1556（3,677,901字节、70请求）。全局未读和消息列表汇总实际均为 dm=2、dm_single=2；没有底部独立字段。仅新增默认开启的 weibo_message_aggregate_badge，精确GET/200 api.weibo.cn 的 /2/remind/unread_count 根和 /2/direct_messages/user_list 的 .unread_count 两个数值字段置零，不改变会话未读、消息内容、系统通知、其他未读分类及推送请求；不调用已读API。上部汇总数字也可能消失；仅真机能验证显示。两路原先均命中外部核心脚本且已有不同过滤；用户确认另有两个第三方微博插件，先停用二者再使用自研。禁止覆盖、加载或分发第三方源码。jq 1.7 原始/改写共4真实响应和边界共53项断言通过，70请求仅2命中；原开关、Script、Rewrite及MitM保留，新增1开关/2精确jq。正式订阅原址不变，生产 dpl_9eu27J3B7LtRzU8qFsVb9RJkfCbr READY，72/72线上HTTP200；68文本资源SHA1一致，4图片HTTP200且对应旧源UID不变，71非目标源UID一致。仅目标SHA1由 41d427772d28e7adc4fead56b1e81708825f6595 变为 258940450e5a6a4afeb55eb0b0b2acbaf0cd6d14。关闭该开关精确回退，旧生产 dpl_DbC6ufr6Q8zHfLs8zabqvWu9ripL 与 before.plugin 保留。未真机验收。无原始HAR、个人信息入仓。
[专项档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-01/weibo-message-badge-0954)。

## 回滚及验证
- 原订阅：https://loon-sunsun.vercel.app/weibo-profile-compat.plugin
- 停用两个旧第三方微博插件避免Loon的单一响应脚本/正文Rewrite优先级冲突。现版不加载第三方脚本。
- 开关“隐藏消息汇总角标（实验，保留会话未读）”默认开启；关闭即回到上一版行为，无需删除会话、标记已读、禁用真实安全推送。
- 真机验收：底部消息数字、顶部可能同消失；进入真实消息列表核对会话未读仍在，安全通知仍可阅读；若异常关闭该独立开关。
- 正式源：candidate.plugin；回退：before.plugin。旧生产仍保留；不要整站回滚覆盖其他后来更新。
- Loon执行链说明：https://nsloon.app/docs/Script/script_v2/ 。

**10:09 后续真机反馈：** 底部红点仍出现，但最新真实响应中的目标汇总数字确实归零。没有修改正常会话未读、没有新部署。[诊断记录](device-followup-1009.md)。
