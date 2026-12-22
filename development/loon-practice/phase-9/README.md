# 第九阶段｜印象笔记净化：源码研究与隔离验收

已通过限定的离线验收；未安装实验插件，未改正式代码、MiTM、开关或部署。对笔记编辑、同步、账户、权益、文件的真机验证不在本轮已完成范围。

## 资料和回滚清单
| 资料 | 已核对的内容 |
|---|---|
| [正式配置](https://github.com/zjsunsun1-eng/loon-/blob/6fccf0b7d7b3329420d88cd71c2f8237df3df2e6/yinxiang.plugin) | 3.5.4(1028)；blob `bd08a0f0dc14191a5a5777247bdd80a3e57888d3`；源码 SHA-256 `bfa48d8dfcb21a752d948a9af8215906b4720aac3a7c8eda51a718e31c13ddb1` |
| [脚本](https://github.com/zjsunsun1-eng/loon-/blob/6fccf0b7d7b3329420d88cd71c2f8237df3df2e6/yinxiang_promo.js) | blob `6e3687847019d474e253f1ffb8689d2055584f54`；仓库和线上同字节，SHA-256 `3ea34fe59cd89b1cdc28b281cffd0724628a2492978cdd56c26afbaf11cef721` |
| [线上订阅](https://loon-sunsun.vercel.app/yinxiang.plugin)、[图标](https://loon-sunsun.vercel.app/yinxiang-icon.png) | 线上配置 SHA-256 `85081e774833e70f172e2ad721c7faae64849c4a950a9b55bc75a636dc0c1337`；仅脚本 URL 由 GitHub Raw 换成 Vercel，同内容。图标 SHA-256 `3eefb643f3e04e50ed72d3286a0d687e945d5f1b785dd40cf6e21db040dc9749`，源码索引注明它只在线上，没重复上传。 |
| 历史 | [迁移配置](https://github.com/zjsunsun1-eng/loon-/blob/dbce941f2c82b8b656a9be0a401bb49b182bca47/yinxiang.plugin) blob `43523d285d4a7092540ae382774d48264e625a05`，3.5.1(983)；[迁移脚本](https://github.com/zjsunsun1-eng/loon-/blob/adde71ae3c43e7c403d0827a0d4730b33e677a2c/yinxiang_promo.js) 与现行脚本相同；[3.5.4 基线调整](https://github.com/zjsunsun1-eng/loon-/commit/1058fe0c6e23b9820502eb2be40b9d1aa089afa1) 未改变过滤行为。旧附件恢复本地 JS 版，2026-12-10 08:33:17 北京上传，配置 SHA-256 `c93dfd6021bae57d1e53b52fa73452dc6ff57229050e9002f28fb9116ca93431`，同批 JS 与现版字节相同。旧配置只留历史索引。 |
| 已有档案 | [独立维护记录](../../plugins/yinxiang.md)、[源码索引](../../SOURCE_INDEX.md)、[交接](../../HANDOFF.md)、[历史测试](../../tests/handoff-sync.md)。早期资料只支持本地版曾安装使用，逐功能验收和同步用例未留存；未找到 GitHub 中可公开引用的旧 HAR，转用授权附件。 |
| 回滚 | 本轮无需运行时回滚。废弃实验时不运行本目录工具即可。若未来实验影响测试环境，移除隔离试验并恢复上表冻结对（配置 + JS），分别核对字节；不要把旧本地 JS 配置当成当前正式版本，也不要回滚整站。 |

版本检查沿用 [3.5.4(1028) 开发前规则](../../loon-compatibility/PREFLIGHT.md)。本轮查阅了[官方 Script v2](https://nsloon.app/docs/Script/script_v2/)和 [App Store](https://apps.apple.com/us/app/loon/id1373567447)；不基于测试版号推断二进制兼容，也不升级。

## 规则边界
- 正式插件在一个确切的 HTTPS POST 200 路径上运行一个二进制 Response Script，读取现有响应。两个开关独立、默认都开：`hide_banner` 只管首页会员展示横幅，`hide_badge` 管「我的」推广列表及已知红点入口；后者仍是实验。没有 Request Script、Rewrite 或同阶段第二个 writer，不新增网络调用、缓存、存储或内容日志。绝不按关键词、位置或任意 URL 判广告；未确定业务方法不进入正文解析。
- 只研究两类已经由正式源码确认的营销列表与一个既有入口。横幅及红点均为展示，不改会员权益、购买、验证、账户或同步。消息头/请求序列在变换后保留；关闭、未知数据、异常、安全上限内无法确认结构一律原样。笔记列表、正文、首页常规内容、图片、附件、互动和同步不是候选写入目标。
- 原脚本营销列表验证了外层标签、非零数量、尾部 STOP，但没验证内部项目完整性。隔离实验增加有界的整帧检查，并使用已冻结 JS 计算既有变换；不变更筛选政策、方法名单或标志位。禁止将这一 Node 工具直接当成 Loon 入口。

## 成功、失败与缺口
- [测试报告](TESTS.md)、[模拟运行日志](synthetic.log)、[真实回放汇总](replay-summary.json)、[跨插件经验](CROSS_PLUGIN.md)。
- 合成测试复现旧规则会清空含非法布尔值的已知营销响应。候选保留异常输入，同时确保正常样本与正式版一致。这是模拟中的保护改进，不是认定线上出现此问题。
- 真实回放使用 3 份旧 HAR，21 个均是采集体，不是带独立原始字段的响应；84 组输出一致，观察到 6 个真实采集体在全开下发生变换。没有观察到笔记同步成功/失败的真机结果，不将非目标范围隔离等同于完整功能验收。
- 独立复验 14/14 合成组，确认附件、同步与账户收到的模拟帧不作内容解析；真实采用最小范围，不回放同步请求、不读取同步业务正文、不存储用户数据。需要发布时仍应在受控 iPhone 验证打开笔记、附件、交互与同步。
- [第十阶段计划](NEXT_STAGE.md)已备好；虎扑、直播吧真机待办未变。
