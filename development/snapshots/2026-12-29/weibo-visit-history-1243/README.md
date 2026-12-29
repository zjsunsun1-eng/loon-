# 微博净化｜我的访问记录模块（2026-12-29 12:43 北京）
12:40 用户抓包 HAR1526 #7 原始 /2/profile/me 返回13个模块，实际命中既有个人页脚本且无Rewrite，改写结果剩账号卡与 recentlyuser。原规则在旧「我最近看过的人」标题上硬编码，新增「我的访问记录」文案导致漏删；模块身份 100505_-_recentlyuser 未变。不是 MitM、缓存或脚本未触发。
本次复用现有唯一 profile/me 脚本，稳定顶层 itemId + group/horizontal + items 数组；独立默认开启开关 weibo_profile_visit_history，原快捷入口/任务开关不再同时控制此模块。关闭新开关可单独恢复访问记录，原有旧调用兼容。无新增Rewrite，不改MitM、其他路由、脚本或图标，保留账号卡。此前11:17新增Rewrite抢占JS的错误不得重现。
实际原始与改写私有HAR仅本地分析，公开仓库保留最小结构与SHA，不包含原始数据、账号、头像、请求头/参数。128个真实配置组合、418断言及Python精确数字和字段验证通过。真机待验。
原正式订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 。上一版生产部署 dpl_DrB5h1n5LLy7hjSJc8ZfcseVRzT3；旧脚本保留；异常优先关闭独立开关，必要时仅恢复本插件旧订阅字节而不回滚后续其他插件。
