# 微博 2026-12-22 18:10 我页 AI 角色伴聊
真实18:07:43抓包32交换，/2/profile/me 原始与当前各一份，独立卡片 itemId=100505_-_aibanliao，header/body对象；目标不是文案或账号信息。原有脚本已经负责个人页，避免新增body Rewrite抢占Script。新增独立默认打开开关 weibo_profile_ai_companion，保留原3键及默认值。对同route/status仅删除真实卡片整个 items 元素；原推广开关关闭时不运行legacy且不更改其它正常卡/账号资料；原开关打开保持原精确行为，再按新开关筛除AI。新脚本URL参数 202612221810，旧订阅未更新的旧参数仍兼容。
16个开关组合×真实2份响应＝32项Node真实HAR回放，AI开启16次删除目标、关闭与旧行为字节一致，其余数据与独立Python期望逐项语义一致。55项合成V8回归（关闭、结构、错误、数值精度、幂等及URL边界）；真实Loon和iPhone待验证。不公开抓包或账号。官方 https://nsloon.app/docs/Script/script_v2/ ，3.5.4(1028)条件逻辑及Script优先关系。
回滚关闭独立新增开关，或仅恢复 rollback.plugin 和 rollback.js、旧URL；保留其他28资产，不回滚整个共享站点。
