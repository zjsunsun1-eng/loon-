# 虎扑双会员整排控制证据复核


## 2026-12-23 07:24 北京｜虎扑双会员整排再核（8.2.78）
- 用户新截图要求去红单会员/虎扑会员整个原生卡排；读取 07:22:28 实际 HAR，416交换/374虎扑/73 JSON。4份个人中心 lego/data GET200 都是 mine page 且 cards=[]，两张会员卡仍在截图；4份 bplapi/user/v1/more 返回 vipInfo/redVipInfo 形状同8.2.77；仅 redVipInfo 多业务标识字段（不记录值），无明确布局显示控制字段。themis/ab 只命中既有 vipswitch_ios/vipswitch_v38。会员页面 /api/vip/red/member/center/status 与 /api/vip/userInfo 等属于独立会员详情/商品配置，showSubscriptionEntry 非主页面整排行为证据，绝不改变订阅、SKU、身份或权益。
- 旧七轮删除/null/空对象/全局开关/isShow=false未能隐藏整排。本次没有新的可证实主页面容器控制字段；判断原生布局很可能由本地创建，但未反编译/真机新规则，不能声称已证明永远无解。不重复旧方案，不改正式0.2.0、MitM、账号、客户端、Vercel；保留全部原有功能。仅脱敏结构汇总，原HAR、账户及其他私密值不提交。此次私有收件1个短Linux任务成功，不触发GPT Translate。
