# 虎扑兼容版转正 0.2.0


## 2026-12-23 06:59 北京｜昨日虎扑兼容测试版转正（用户批准）
- 用户06:56明确反馈昨日测试版实际体验尚可，授权转正并合并今天圣诞大战功能。固定昨日测试源 `896a4afca1d31517c1b0f58aa88f408716c26a1d` / 独立部署 `dpl_GCwW7EgcXt7FGS3goTk1ukt51U8V`；实际独立订阅及2 JS/图标/index 五资源回读与旧哈希一致。原正式06:52部署 `dpl_VsfSMmRdxyH5ACsrSX7jx4nuQda8`，32公共资源实读与UID一致；正式源 `45bf0bcd64bedd1b77807a149bc26192da981273`。独立测试保留不修改，不能与正式同时启用。
- 正式 0.2.0，显示名虎扑净化、原订阅原址、用户确认图标。合并42个开关、50条原Rewrite、2脚本/3域MITM；原有40功能及圣诞大战规则逐条全保留。推荐实验开关key `recommend_lab_r3` 仍默认true，显示名隐藏首页推荐流广告位，正式域引用原样r3 JS v=202612221537；脚本10295字节，SHA256 `5d2e3d847c7f6e72e41e4d0f8e2be8bc7405768f4d5ffedac339cfabc7bfc160` 与昨日日测完全一致，无重写。无其它三项研究功能、无扩大MitM、无账号权益/客户端变更。正式plugin 22320字节 SHA256 `7eaf467c93f7fc277242a0df696389277c384ea1b977c625cd3d43ef0a820e8b`。
- 本轮无新HAR读取。复用昨日5实包35明确广告位/50正常帖、6湿乎乎原样的证据及今日06:47圣诞大战HAR 38→37、66合成断言；合并后静态完整对照通过，Node核心14/14、Loon回调模拟3/3、独立反例14/14、完整集成7/7、P14 38/38；13现行配置270声明，高风险静态0，未知项非故障率。用户反馈非逐项真机认证，合并版待真机复查，不声称全部80插件实测。保留原正式和独立测试作为回滚。在Loon更新原正式后关闭独立测试，防重复；异常关推荐/圣诞独立开关即可回退各自变更。

复验：merge-check.py 比较昨日测试和现行基线；promotion-independent.test.cjs 使用归档中的脚本或固定源码路径。历史实包凭证见上一节固定commit；未重读原文件。


### 2026-12-23 07:01 北京｜虎扑0.2.0正式转正已完成
源码 7f86b1ed7a37d965e71bac443691e14ddd03d0b7；正式部署 `dpl_CbGEpFtxFmjWuUQGAtxPmHFFTKGK` READY，原订阅 https://loon-sunsun.vercel.app/hupu.plugin、固定版号 JS、图标及全部33资源HTTP200逐个正文哈希回读，31旧资源完全不变，仅更新虎扑plugin并新增原样r3 JS。正式plugin SHA256 7eaf467c93f7fc277242a0df696389277c384ea1b977c625cd3d43ef0a820e8b；JS SHA256 5d2e3d847c7f6e72e41e4d0f8e2be8bc7405768f4d5ffedac339cfabc7bfc160。旧06:52部署 dpl_VsfSMmRdxyH5ACsrSX7jx4nuQda8 与昨日测试 dpl_GCwW7EgcXt7FGS3goTk1ukt51U8V 均保留。无新HAR、实际用户测试反馈适用于昨日版本，合并版待真机；关闭独立测试订阅，更新原正式订阅。回滚关独立开关或恢复旧虎扑plugin单文件，不回滚其他插件。0 Actions。
