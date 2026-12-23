# 关键已知问题与未证项
完整逐轮记录按目标参见 [插件注册表](PLUGIN-REGISTRY.md)、[历史档案](development/MEMORY.md) 与 [P30能力结论](development/loon-practice/phase-30/README.md)。以下不是新发现或自动重开任务。
- 虎扑湿乎乎白屏/个别帖点击无响应因果未完全定位；双会员排没有可靠远端控制证据，之前七轮无效，不重复；0.2.0已转正但新合并需要真机稳定性。保留旧回滚和实际业务保护。
- 微博首页/详情/搜索已多轮整块处理；21:50实包及离线通过但最后真机待确认；铁粉与实验开关/版本参数历史缺口按档案检查。
- 印象笔记智能推荐可能为原生控件，未证明可去；20:39折扣入口已处理，关闭抓包后还须真机确认解密。
- 奇游加速器热游请求与排行榜共享、本地常用工具标题/客服可能不受网络控制；不修改加速、节点选择、账户/会员。
- 直播吧、小黑盒、游民星空、IT之家等按各档案维护；漫画 Duo 布局/横幅及原生绘制问题未完全证明；倒数日绿点待证；抖音去广告测试V3回退后真实稳定效果未证。
- P28大体资源/长压力、P29严格655360预算门槛未通过；P30小体真实双跳不能注销这些失败；真机/原生Loon、HTTP2/3处理以及完整80插件组合未验；P30首次盲样时间前置不完整。
- 最早聊天部分历史抓包、早期代码和具体失败过程未保存；P2独立报告缺失（相邻研究仍在）。不补造、不重新训练。
- 印象笔记20:39历史真实公开配置 `public-config.json`（原SHA在snapshot REPRODUCE）未找到，不能声称重新跑过原真实样本。新增 [独立合成替代复现](development/handover/acceptance/yinxiang-synthetic.py)，原报告/原测试未被修改。

## 2026-12-23 13:30 微博最新微博同步净化（独立线上测试，未转正）
- [候选/基线/工具/回放证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-latest-1330)；[测试订阅](https://loon-weibo-detail-test.vercel.app/weibo-latest-1330.plugin)。
- 上传13:29:51，282请求；四条原推荐专用规则扩展精准最新接口，80单规则+10链式实包、168离线断言通过。最新3广告+12荐读+6组标签清理，75正常状态保留；快捷评论未知类型不扩判，热评实样未出现，待真机。旧测试资源保留，正式21:50字节不变；禁叠加，关闭测试恢复正式，未批准不转正。

## 2026-12-23 13:46 微博正式发布（13:49 线上验收）
- 用户明确要求普通净化直接发布正式版、异常回滚；最新政策见 [RELEASE-AND-ROLLBACK](https://github.com/zjsunsun1-eng/loon-/blob/main/RELEASE-AND-ROLLBACK.md)。13:30候选已转正，原[正式订阅](https://loon-sunsun.vercel.app/weibo-profile-compat.plugin)不变。
- [正式源码、旧版备份与33项线上回读](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-promote-1346)；正式 dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe READY，前部署 dpl_CbGEpFtxFmjWuUQGAtxPmHFFTKGK；32非目标资源不变，168离线断言再次通过；13:29:51上传的90项实包回放沿用（规则完全相同）。真机待使用反馈，不再阻塞普通发布，未知快捷评论与热评实样缺口保留。旧测试仅历史，禁叠加；回滚单文件优先。

## 2026-12-23 13:52 微博最新流快捷评论框结构变体正式修复
- 13:51截图确认快捷评论框残留。13:29:51上传282请求，最新75处缺失 comment_guide_type 而具有启用/非空提示/扩展结构（截图同提示11处）；原默认开关复用、两接口互斥、30项实包/104项合成断言通过、其他类型保留。29开关、22 Rewrite、2 Script、1 MitM。原订阅不变，[源码、证据、回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-comment-guide-1352)；dpl_Ft4s1agyufxLJpJXryeBUk3vp1yK READY，32其他源UID稳定、目标和两个脚本在线字节一致；回滚dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe。真机修复后待使用反馈。
