# Loon 兼容矩阵

更新时间：2026-12-22。项目 iOS 开发基线仍为 **3.5.4 (1028)**。App Store 公共版号为 3.5.4，不公开 Build；[官方 RC](https://t.me/LoonNews/2082) 对 1028 有直接证据。[正式公告](https://t.me/LoonNews/2084) 与 [App Store](https://apps.apple.com/us/app/loon/id1373567447) 分开记证据，不用公开版本卡替代设备的 Build。

| 版本/Build | 能力与官方证据 | 本轮测试 / 兼容决定 |
|---|---|---|
| Build 733+ | [Plugin](https://nsloon.app/docs/Plugin/) 的基础 Argument 面板 | 已检查参数模型模拟；旧字符串参数不等于结构化对象，设备未核。 |
| 3.5.1 (978+) | [Rewrite v2](https://nsloon.app/docs/Rewrite/rewrite_v2/) 的条件、按阶段变量和动作链；[旧 Rewrite](https://nsloon.app/docs/Rewrite/) | 原创插件静态检查。条件/Mock 调度未跑 Loon；旧语法与新语法分文件，不能同时启用。 |
| 3.5.1 (983+) | [Script v2](https://nsloon.app/docs/Script/script_v2/) 的结构化条件、声明式选项、插件参数对象；[旧 Script](https://nsloon.app/docs/Script/) | Node 只验参数对象/JSON 字符串和响应处理契约，不证明 Loon 匹配、回写及权限。响应需 URL 守卫。 |
| Build 988+ | [Script API](https://nsloon.app/docs/Script/script_api/) 记载 gzip 引入 Build；同页有 ungzip，未另列它首次引入版本 | Node 的 gzip 有效/坏样本通过；Loon 的工具 API 未真机。 |
| 3.5.4 (1025、1026) TestFlight | [1025](https://t.me/LoonNews/2080) 公告涉及脚本请求/响应二进制可能丢失的修复；[1026](https://t.me/LoonNews/2081) 后续 RC | 不拉通推断所有尺寸或 HTTP 版本均通过。 |
| **3.5.4 (1028)** | RC 明确移除 IP Rewrite；原 Plugin 文档仍列出的历史支持项不作为 1028 依据。正式公告介绍插件细粒度权限和脚本记录 | 以此设计，未取得实际 iOS 1028 测试证据。默认不启用实验、不扩大 MitM，不依赖旧 IP Rewrite。 |
| 3.5.5 (1029/1032/1033) TestFlight | [1029](https://t.me/LoonNews/2098) 规则变化；[1032](https://t.me/LoonNews/2099) 独立 MCP 权限及脚本 HTTP/1.1/HTTP/2 内存调整；[1033](https://t.me/LoonNews/2104) 修部分 HTTP/2 脚本大响应截断 | 新测试版对照研究；不直接升级，不打开 MCP。1028 需额外验证大响应；不能倒推新修复已经在 1028。 |

## API 和权限

- **Plugin/Argument**：插件作用域可声明布尔、数字及字符串，默认/空/false/0 分测；结构化对象只能引用已声明项。Loon 配置载入时的参数快照、用户保存值和脚本存储不是同一层。开关变化要实测重载与回滚。
- **Rewrite/Script**：可拆 Request/Response；同阶段 HTTP Script 通常只选第一条完整命中。以官方文档核对：请求 Script 条件读到请求 Rewrite 后的值；最终响应条件看原始状态/头。请求早终止则没有两类脚本；请求 body Rewrite/Mock 可使 Request Script 不执行，响应 body Rewrite 可使 Response Script 不执行。Response mock 没有可供依赖的上游响应。声明式条件不能假定可读取 JSON body。上述是文档，不是本轮实测。
- **Script API / 二进制**：requires_body 等待完整体；binary_body_mode 给字节表示，不自动等完整体。二进制可为 Uint8Array；主动发起的 HTTP API 模式与上下文 body 模式分开。配置 Script timeout 为秒，主动 HTTP API timeout 为毫秒。保证只调用一次结束回调；未改动使用显式空对象透传。遇新版本要实测状态类型、长度重新计算、响应截断和回写。
- **权限和 MitM**：[官方 MitM 文档](https://nsloon.app/en/docs/MitM/) 仅用于明晰权限边界。3.5.4 五类权限为网络、改请求目标、持久存储、通知、配置访问。不得因研究开启额外权限、添加域名、改变证书/信任或测试第三方敏感业务。独立 HTTP 实验不用 MitM，不调用网络/持久化脚本 API。

## 独立实验和升级流程

本轮 [实验结果](lab/RESULTS.md)：28/28 Linux 检查（含 4 条本地 HTTP 合成记录的一个回放用例），真实第三方 HAR、Loon iOS 3.5.4(1028)、旧 Build、3.5.5 对照均未测。

每次开发前读 [官方文档](https://nsloon.app/docs/)、[官方公告](https://t.me/s/LoonNews)、App Store 和本矩阵；以具体 Build/渠道/日期登记新增、变更、废弃与冲突。先独立 fixture，再模拟、合成或授权回放、实际 iOS；通过才更新手册并讨论正式基线。旧版回滚先停新的实验配置，确认请求直通，再加载单独的旧语法配置；绝不同时启两版。通过了模拟的语法仍只叫静态核对，不能标 iOS 支持。详见 [实验说明](lab/README.md)。

## 2026-12-22 续研核对

- [官方 iOS 公告](https://t.me/s/LoonNews) 已复查：可见的 iOS 3.5.5 仍为测试通道 1029/1032/1033；不能将 Mac 告示的 Build 号并入 iOS，也未据此升级基线。仅确认本轮可见官方证据，不推定未知版本。
- [展示组件安全过滤独立模型](lab/surface-filter/README.md)：Linux 34/34，具体是数据层回归，非 Loon 真机；没有新增权限、默认行为或正式订阅改变。真实 HAR、iOS 1028 和 1033 对照仍未做。

## 第三阶段｜2026-12-22 复查（北京时间）

- [App Store](https://apps.apple.com/us/app/loon/id1373567447) 仍显示 iOS 正式版 **3.5.4**，公开页面不提供 Build；[官方公告](https://t.me/s/LoonNews) 最新可见 iOS 测试版为 [3.5.5 (1033)](https://t.me/LoonNews/2104)。1033 的文档范围是某些 **HTTP/2 Request Script 返回大响应体**的截断，不能扩大说成所有 Response Script 大包都修复。1032 记录内存及独立 MCP 权限，未开启或改权限。继续以 1028 为基线。Mac Build 不纳入比较。
- [Rewrite](https://nsloon.app/docs/Rewrite/rewrite_v2/) / [Script](https://nsloon.app/docs/Script/script_v2/)：正文阶段互斥、请求改写后的条件与最终响应的原始状态/头分开、URL 保护必须是必要条件；[Script API](https://nsloon.app/docs/Script/script_api/) 的二进制体、完整体选项独立，Loon 负责对改写体重新处理长度/编码等头，不能以 CLI 的字节自行推定。Argument 实际保存值与定义默认分开；配置重载后的类型快照须真机核对。
- 新长期入口：[每次开发前版本核对](PREFLIGHT.md)。微博 [真实 HAR 回放](../loon-practice/phase-3/README.md) 640/640；属于 GitHub Actions jq 对照，不是 1028 或 1033 真机结果。旧语法/新语法原配置单独保存，不叠装；未改变权限、基线或正式线路。

## 官方更新每日追踪

已建立独立 [追踪流程](WATCH.md) 与 [可复验官方文档基线](watch-state.json)。跟踪正式版和 TestFlight，但本轮未升级 1028，也未新增 Loon 真机通过证据。

## 第十七阶段：设置与版本证据

| 环境 | 本阶段证据 | 未确认 |
|---|---|---|
| Build 733+ | 官方 Plugin 文档声明 Argument 控件起点；不是 Script v2 要求 | 原生保存/迁移真机 |
| 3.5.1(983)+ | 官方 Script v2 文档支持插件的对象参数 | 旧版逐 Build 真机兼容 |
| 3.5.4(1028) | 项目基线；同期 App Store 公示 3.5.4，未公开 Build | 设置面板保存、重启、路径加载真机 |
| TestFlight 3.5.5(1033) | 官方已公开测试版公告；未找到相关设置功能改变的明确说明 | 面板及新旧持久化差异，真机均待验 |
| Linux / Node 24 | [第十七阶段离线记录](../loon-practice/phase-17/README.md)：类型、快照、迁移、故障、进程重启、回滚 | 不等同于 Loon 端能力 |

权限无改动。发布前按 [PREFLIGHT](PREFLIGHT.md) 区分 App Store、TestFlight 与设备 Build；旧语法独立保留，无需安装该实验即可继续旧正式版。

## 第十八阶段：跨引擎与文件恢复

详见 [版本与运行时差异矩阵](../loon-practice/phase-18/COMPATIBILITY.md) 。3.5.4(1028) 基线不变，3.5.5(1033) 单列 TestFlight；旧 Script 不限于字符串，旧插件参数对象仍待实机。Node/V8 与 Linux JavaScriptCoreGTK 各 34/34 合成夹具通过，不等于 iOS/Loon。P18 文件日志仅 Node Linux；前向读旧水位，禁止直接拿新目录降级。仍无新增真机证据。

## 第十九阶段：二进制与压缩

[官方与运行时矩阵](../loon-practice/phase-19/COMPATIBILITY.md)，Build 983 脚本新语法 requires_body 与 binary_body_mode 独立；gzip Build 988 起。文档不保证具体每种 HTTP coding 的 script 可见字节及 Node API。当前 1028 项目基线不变，1033 为 TestFlight；Node/JSC 各 61 合成用例，Node 宿主编解码和混合层单列，均非 iPhone。未知 schema 原样放行。

## 第二十阶段：生命周期与代理 API

见 [Loon/Surge/Quantumult X 契约和实机待办](../loon-practice/phase-20/COMPATIBILITY.md)。HTTP 与规则 timeout 不同，逻辑取消不等于宿主物理取消，未证明 Loon 跨脚本稳定 ID 与原子存储。1028 项目基线不变。Node/JSC 各36 合成用例；Node真实计时器/Promise为合成负载，不是 iPhone。未扩大权限。

## 第二十一阶段：应用消息与代理传输

[官方协议和运行时矩阵](../loon-practice/phase-21/COMPATIBILITY.md)，H1 Chunked 与 H2/H3 DATA、WebSocket、gRPC、SSE、NDJSON 分层。没有 Loon 逐帧 callback 证据；Node Readable 诊断仅有独立全量原输入才安全。1028基线不变，1033仍TestFlight；双引擎各31合成，无新真机。

## 第二十二阶段：结构差分与候选门槛

Node/V8 与 Linux JSC 核心各39合成测试；仅 demo HAR 提取、规则投影和合成展示最小替换，不能证明原生 Loon 安装状态、真实广告语义或白屏因果。项目1028基线不变，1033另列TestFlight，真机仍待验。[历史与范围](../loon-practice/phase-22/HISTORICAL.md)。

## 第二十三阶段：诊断证据与因果边界

[隔离真机方案](../loon-practice/phase-23/DEVICE-PLAN.md)，官方日志/Script匹配不等于实际写入或稳定跨任务ID。项目1028基线不变。Node/JSC合成归约和模型因果各30项，Node环形账本不直接移植 Loon；真机待验。

## 第二十四阶段：版本、HTTP 缓存和加载证据

[矩阵](../loon-practice/phase-24/COMPATIBILITY.md)，#!loon_version最低客户端版本，非资产修订；更新订阅不等于实际加载。公开资源只读 GET 17，无实机；Node实际 HTTP和POSIX原子更新不代表Loon。1028基线不变，1033另列，现有真机待办。


## 第二十五阶段：声明规则语义与跨工具边界

[官方与运行时矩阵](../loon-practice/phase-25/COMPATIBILITY.md)：Rewrite 978/Script 983/Argument 733/DOMAIN-WILDCARD 1008；旧式 Script URL 差异、类型绑定、捕获范围和 Rewrite/Script 抑制。Loon 1028基线不变、1033测试版另列；实际 Node/V8 和 Linux JSC 各32合成夹具，正式规则仅静态审计，iPhone待验。每日官方追踪核验 active。


## 第二十六阶段：JSON/jq语义及系统层

[独立矩阵](../loon-practice/phase-26/COMPATIBILITY.md)：jq实际1.7 CLI与Node、Linux JSC合成测试分别记录；Loon jq 实际版本及响应字节语义未实证，1028基线不变。gzip/计时器/存储/crypto为Node宿主实验，不代表Loon。十插件只读203 jq审计；新HAR/iPhone 0；每日官方追踪 active。


## 第二十七阶段：真实 loopback HTTP1.1 与信封

[官方规范矩阵](../loon-practice/phase-27/COMPATIBILITY.md)：Node host transfer decoded/entity-coded、HEAD/304/206/条件和旧验证器独立；Loon Script API正文后处理相关headers，不据此推断精确编码或H2/H3支持。双跳真实本地HTTP1.1不是iPhone；1028基线不变，1033测试版另列。CPU受益、内存未改善，baseline保留，真机待办；每日追踪active。


## 第二十八阶段：资源预算与内存
[实验和回滚](../loon-practice/phase-28/COMPATIBILITY-ROLLBACK.md)、[标准](../loon-practice/phase-28/MEMORY-STANDARD.md)。Node24/Linux 进程/GC/Buffer 与 Loon 原生不同；Linux JSC旧25组，实际jq1.7旧140组，真实 HTTP1.1只loopback。不将 RSS 或 logical weight cap 等同于iPhone，未证实Loon原生取消/流/内存API；compact峰RSS/gzip尾延迟失败、45秒两次完整门槛失败均不推广。1028基线不变，1033TestFlight另列，真机待办保留；官方追踪已核实active。


## 第二十九阶段：陌生需求综合开发
[研究、测试和回滚](../loon-practice/phase-29/README.md)。Node/Linux JSC 各24内容组；合成两版schema/policy资产、原子内存代次，不是Loon原生更新或安装证据。P25规则只静态；真实本地HTTP1.1非Loon；1MiB实验通过，而冻结655360 weighted可用性门槛失败。原生1028基线不变、1033仍测试渠道，所有既有真机/版本/规则/内存待办保留。每日官方追踪 active。


## 第三十阶段：综合毕业验收
[最终综合总结](../loon-practice/phase-30/README.md)、[能力地图](../loon-practice/phase-30/CAPABILITY-MAP.md)。三合成领域34/34最终独立组与真本机HTTP/1.1，A Linux JSC旧/新fixture、B多层压缩/版本、C有限32KiB工作集655360weighted cap；旧大体内存与45秒/可用性门槛仍未通过。App Store 3.5.4公开不含Build，1028项目基线、1033TestFlight另列；没有新增真机/H2/H3/真实HAR。每日版本追踪保持，不自动建31阶段。


## 2026-12-24 · 3.5.5 (1035) TestFlight RC

[官方公告](https://t.me/LoonNews/2113)：临时插件会话、MCP统计及外链导入/并发配置修复；五篇官方文档正文指纹原样。详见[追踪报告](rc1035-2026-12-24.md)；5/5保守模型通过，非Loon原生测试。正式开发基线仍1028，不开启MCP或升级。

## 2026-12-25 03:36 北京｜用户提供官方手册入口，正式3.5.5 (1037)补充核对
- [官方手册](https://nsloon.app/docs/intro/)是长期优先入口。用户提供的URL实际可读；同时检查[插件](https://nsloon.app/docs/Plugin/)、[Rewrite v2](https://nsloon.app/docs/Rewrite/rewrite_v2/)、[Script v2](https://nsloon.app/docs/Script/script_v2/)、[Script API](https://nsloon.app/docs/Script/script_api/)和[MitM](https://nsloon.app/docs/MitM/)。已确认核心契约与既有学习一致；本次不是完整文档字节差异审计，不声称所有页无变更。
- [官方 Loon News](https://t.me/s/LoonNews)明确公告 iOS 3.5.5 (1037) App Store 正式更新，具130余项MCP工具、独立权限、脱敏与写入记录，重构匹配和MitM。1037 RC同时记录分页、HAR导出、大数据读取与默认20MB单次限制。以上为官方能力声明，并非Dot可实际读取iPhone或已打开对应授权；保持私网/最小权限，不索取用户凭据、不新增连接或任务。
- 对当前广告研究最实用的是原生Mock在请求尚未发往上游时生成响应。Mock只能使用已有请求变量，不能引用尚不存在的响应头/状态；不能直接根据请求Body做声明式条件；仅可配响应头动作；资源方式或内联方式需按真实数据、性能与版本选择。请求/响应Script在完整体选项下的阶段和二进制表示仍是不同概念。第三方Surge方案必须依此独立转写，捕获和变量不猜测。以上由官方Rewrite/Script文档核对；菜鸟V6是真机初测的现有案例，并不证明所有App的即时Mock都能去白屏。
- 保留项目已验证旧基线、旧版本回滚及当前正式插件，不凭正式版本号自动升最低支持版本。无新设备或HAR测试，未改变插件、MCP权限、部署、原官方追踪任务及训练安排。
