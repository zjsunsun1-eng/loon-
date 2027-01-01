# 微博全部消息未读角标隐藏（2027-01-01 10:13 北京）
用户明确授权全部隐藏（含会话数字）。09:17:24原始HAR1556，09:58:45及09:59:48抓包助手真实兼容索引；上一版最新响应的dm/dm_single已零但真机底部红点仍显示，实际会话未读2及1。此次沿用同一个默认开启开关 weibo_message_aggregate_badge，标签改「隐藏全部消息未读角标（含会话数字）」。精确GET/200 /2/remind/unread_count：仅显式消息汇总字段数字置零；/2/direct_messages/user_list：同样聚合字段、current_dm_unread及每个第一层user_list[].unread_count 数字置零，完整保留会话、正文、ID、排序、其他字段与服务器未读状态。新增 /2/remind/group_unread 精确结构覆盖，仅 count 置零，force/default不变（实包原为0，未声称非零正例）。不递归通杀，不调用标已读，不改后台推送、账户设置、动态/首页未读、其他非消息字段；其他46开关、旧规则、2个Script和MitM原样。jq 1.7 67/67断言通过：09:17完整原始/改写5真实响应，09:58/09:59共4真实字段投影（后两份为脱敏抽样，非完整HAR），70请求仅3匹配，异常与未知类型放行，保留正文及长整数ID，关开关原样。不保证本次底部UI消失，待真机。正式订阅原URL，生产 dpl_9LQ2Fbfg8h6KfMyHXuQbhsMfMeG9 READY，72/72稳定HTTP200；68文本SHA1一致，4二进制图片HTTP200且源UID未变，71非目标路径及UID全部相同。目标SHA1 c0482abdd695348be619d2c311241d78f0a704c5，上一版SHA1 258940450e5a6a4afeb55eb0b0b2acbaf0cd6d14。关闭独立开关即恢复未读UI字段，亦可只恢复 before.plugin（09:54版）；旧部署 dpl_9eu27J3B7LtRzU8qFsVb9RJkfCbr 保留。不公开原始HAR及个人信息。
[专项档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-01/weibo-all-message-badges-1013)。

## 验收与回滚
- 原订阅：https://loon-sunsun.vercel.app/weibo-profile-compat.plugin
- 用户明确要求全部隐藏，含每个会话未读数字；不删除消息，不向服务器发送标记已读，不调整真实推送设置。
- 先停用旧第三方微博插件再加载自研订阅。打开微博确认底部及页内红色数字；消息列表、正文和安全通知仍可查看。
- 关闭新标签下同一开关即撤回这一组过滤；如仅想恢复09:54旧方案，可用 before.plugin 仅恢复目标文件，不整体回滚其他插件。
- 09:54网络成功、底部UI失败的实际证据保留于前次 [device-followup-1009](../weibo-message-badge-0954/device-followup-1009.md)。本次尚未真机验证。
