# 第二十九阶段：陌生需求完整独立工程｜自有社区“街区活动簿”

**研究与工程交付完成；独立盲测通过，在严格资源限制下可用性门槛未通过，不推广。** 依据 [START](START.md)，由独立验收者先冻结 [公开业务协议](PUBLIC-CONTRACT.md) 和 [隐藏样本](sealed-holdout.cjs)；开发者仅知公开合同。开发前 [总体门槛](PRE-FLIGHT-GATES.md) 明确内容保护、原始体、版本、观测和资源失败规则。使用自有合成 localhost 服务，不是实际 App，未改任何正式订阅、用户开关、MitM 或 Vercel。更严格 gate 失败的真实数据保留，不改阈值，不以内容正确冒充可用性。

## 可复用工程架构与范围
1. 自有 community.example 模型：v1 UTF8 JSON 双数组；v2 gzip UTF8 NDJSON，多帧严格LF/CRLF、控制/未知/opaque帧保留。精确 URL、状态、独立开关与版本证据才编辑，完整已观察的未知/异常响应原样。只有明确商业来源/披露/布局且官方/紧急/导航/图/评论保护全部否定、未知键不出现才删。保护外部字段、原始数值词法、未编辑分隔符和行尾；全删、歧义、无效内容回退整份。采用原生匹配+脚本模型而非简单 Rewrite 删除，因两版业务结构、gzip、独立校验需数据处理。实际JS为 Node研究，不是可导入原生插件。 [内容组件](COMMUNITY-CONTENT.md)、[独立校验](community-proof.cjs)；[规则设计静态测试](rule-design.test.cjs)用P25既有解析/轨迹模型192个有限contexts，另3个冲突/未知检查通过。没有执行Loon语法或证明全域正则。
2. [原子版本协调器](RELEASE-COORDINATOR.md)：固定两版 schema/policy JSON 内容的 SHA256、依赖、版本、缓存证据；每资产实际字节仍核验，即使304；拒绝过期、部分/伪装完整、错误缓存及 scope。严格独立布尔开关，旧格式迁移，指定上一版回退、只恢复旧快照、避免过期设置覆盖。单Node单写者内存快照，不代表跨进程/磁盘/原生Loon，不下载远端JS。 [固定执行代码清单](BUILD-MANIFEST.json) 对本机测试实际 15 个源/依赖文件逐项 Git SHA+内容SHA256，代码不动态加载；本清单不同于 schema/policy release，不能假称手机实际装载。
3. [真实双跳网关和关联证据](GATEWAY.md)：前置版本/条件/敏感头/请求类型/长度/编码检查，独立P13内容校验，gzip重新编码后交叉检查，重算 Content-Length、去旧缓存验证器、no-store。失配/双写/失效配置捕获后原样，无法完整获取不伪造。逻辑预算用P28；单ID关联 issuance→ingress→source→decision→host delivery→peer observation，各记录独立、未知保留而不强行对齐。真实 loopback HTTP/1.1，无HTTPS/H2/H3/实际App/脚本宿主；telemetry容量是单实验固定容量，非生产长期账本。完整体若已超deadline无法安全发回仍标不可用，未获彻底解决。
4. 仅采用适用的P13/P18/P19/P24/P25/P28，P27经验用于信封检查，无强行引入无关二进制/原生存储/第三方脚本。历史已知回归7个命令退出0（见 [日志](known-regression.log)），包括P28已知2424、预算7/2、P26系统17+1024、P27线框3、两模式各21+128、validator1360+17。未重跑P28长压力失败，不把旧样本计新盲测。

## 真实运行统计（分母不叠加）
- 主内容引擎 Node v24.24.0 Linux 和实际 Linux JavaScriptCoreGTK 各24组开发测试，每组集含1280合成组合；独立内容 proof 最终25组+768生成事务。独立 source QA 额外6公开契约样例，修复后4合法+3伪造结果复查，不称陌生。
- 原子版本及缓存 Node 开发最终15/15；独立隐藏验收 **24/24** 唯一组：content11（内含32 mask/版本样本和idempotence）、release4、真实localhost gateway4、proof3、reentry2。重复现有组不重复累计。 [初次盲测实际日志](independent-blind-initial.log)、[最终release/gateway/reentry记录](independent-blind-final.log)。网关开发最终7/7；Root用确切最终依赖跑 [版本/缓存/失配/双写三个综合真HTTP测试](integrated-release.log) 3/3。公开合成协议、缓存证据/资源实际 Hash 和真实loopback 不是第三方真实 App。
- 真实本地固定12-case mix、两版本各192，共384尝试、并发4。开发原1MiB配置与root严格655360配额分别统计，最终proof+release均已修正。[开发配置原始数据](community-pressure.json) 9.803s；32改写、256完整原体、64声明故障不可用、32客户端断开，0内容/头/保护错配、非预期不可用/未报告/观测错配均0。p50/95/99 1.932/301.341/302.198ms（含有意300ms故障）；maxRSS71868KiB、CPU user742.352/system195.537ms；最终active/queue/bytes/timers/sockets0，逻辑weighted峰1048576（非物理RSS）。 
- **严格root资源上限失败**：[同负载严格数据](community-pressure-root-budget.json) 6.512s；384尝试、3改写、115完整原体、249明确不可用（224容量503）、17客户端断开，185与原固定正常/断开预期不同。0内容/头误改、0未报告，记录224 source unknown（未准入不能假装观察原始）。两版观测预期97+88不符正是这些拒绝，不宣称同一条隐含数据丢失。峰2 active、524288 weighted，小于655360；清退0，但**可用性不通过**。p50/95/99 1.360/300.563/302.570ms；maxRSS67652KiB，CPU480.698/203.104ms。较低RSS在大量拒绝下无比较意义；不称性能提升，也不要求原实现被替换。固定每次262144权重、预算只准入2同发任务，stall挤占，后续用安全的阶段分离/排队/可证上下限设计解决。不通过后不缩小实验范围或提升阈值来混过。

## 失败、定位与最小修复
- 首轮 release 11/12，旧JSON.stringify丢掉 own undefined；改严格bool前置。后续独立源QA复现 Proxy 回调重入：内外同代都接受、外覆盖内。最终对输入/嵌套数据拒Proxy，验证后重新检查CAS，Buffer用内建字段读取；复验15/15、独立重入2/2，旧版1/2。初始数据在 historical、[源QA](INDEPENDENT-SOURCE-QA.md) 与 [实际最终日志](release-node.log)。 
- 独立 proof 首版只校验原始保留元素和外部切片，未限制数组内无关分隔符/空白；实际接受远离广告的空白伪造。修复只重建独立期望原始保留字节，从P13独立跨度与类型判据生成，不修改主引擎。旧proof盲2/3，新3/3，最终开发25/25，见 [失败案例](PROOF-FAILURE.md)、[网关负向篡改日志](gateway-proof-negative.log)。 
- 盲网关首3/4是测试自身把 never-issued ID 当已有无观测ID，按已公布 API 纠正（未发出 null，已发出本地拒绝具有记录和未知轴），原seal不改。最终原网关4/4；保留原测试。初始测试曾以旧proof/旧release跑384，最终 exact版本重新跑，原数据单列。 
- 预算失败不推广：即使两轮修复的安全缺陷已复验，严格资源门槛仍有185个不符合设计的不可用，尚不具生产成熟条件；P28未通过的稳定峰内存和45s相同风险、同类真实Loon待办仍保留。

## 兼容、回滚与下一步
[Loon 官方 Plugin](https://nsloon.app/docs/Plugin/)、[Script v2](https://nsloon.app/docs/Script/script_v2/)、[Script API](https://nsloon.app/docs/Script/script_api/)、[App Store](https://apps.apple.com/us/app/loon/id1373567447)、[测试公告](https://t.me/LoonNews/2104)；项目1028基线不变，1033仅测试另列。真实HAR新回放0、实际Loon/iPhone0、外部HTTPS/HTTP2/3均0；旧版本、真实APP、白屏故障、整体真实80插件环境、P24 4 JS 无版本参数+微博个人页独立源缺证、P25 3未知语法/235未全域证明、P26-28性能缺口全保留。 
回滚：不要部署/导入；停止这些本地研究 entrypoints 即回到原稳定正式插件。需要实验内部对照用固定 Git SHA 与历史文件复制到单独目录，不能覆盖当前候选；运行测试时直接使用本目录并保留前序目录依赖路径。研究 (包括未通过结果) 不更改正式项目。每日官方版本任务已核实active，仍为08:30北京时间，不重复创建。下一步 [第三十阶段大型综合实战盲测](../phase-30/START.md)，以三类不同陌生需求和实际证据分层考核，继续处理资源约束和真机缺口而非只增加测试数量。
