# P28｜低内存与并发安全：实现、测量、放行标准

核读 [P28 START](https://github.com/zjsunsun1-eng/loon-/blob/de46af4c60e3ab2e40f59f233cadf0e2b0c77cc0/development/loon-practice/phase-28/START.md) 与 [P27 实测](https://github.com/zjsunsun1-eng/loon-/blob/de46af4c60e3ab2e40f59f233cadf0e2b0c77cc0/development/loon-practice/phase-27/README.md)。本文件仅官方文档与历史公开脱敏统计证据。未读私有 HAR，不更改项目、Loon 设置、Vercel、MitM。

## 已有真实 Node 宿主证据

P27 在 Node v24.24.0 / Linux x86_64 中做了真实 localhost HTTP/1.1 origin→gateway→client，baseline/optimized 各 21 项（7 编辑、13 保留、1 源不可观察），并发 8 各 128 项没有 oracle 错配，结束后双端 socket=0。独立大型体 AB/BA 用 8 个新进程、640 次，正确性零失败；identity maxRSS 133344–135688 → 135736–141412 KiB（最大对比约增加 6.1%），gzip 150620–151700 → 149832–151720 KiB，不能宣称内存改善。CPU p50 identity 18.847–18.919 → 12.266–13.157 ms，gzip 19.955–20.083 → 12.523–17.773 ms；仅 CPU 改善不足放行优化，因此 baseline 默认保留。P26 197514B decoded 与 7197B gzip wire 的差距，说明不应拿压缩字节估算 decoded 内存；P15 的 80 条模型路由与用户约 80 插件不是同一物。

## 计量标准

1. [Node process.memoryUsage](https://nodejs.org/docs/latest-v24.x/api/process.html#processmemoryusage) 返回字节。rss 是进程驻留，heapTotal/heapUsed 是 V8 堆，external 属本地/与 JS 对象绑定部分，arrayBuffers 含 Node Buffer 且**已包含于 external**，不得相加。线程中 rss 为整进程，其他字段为当前线程；线程值不能冒充整进程堆快照。[resourceUsage](https://nodejs.org/docs/latest-v24.x/api/process.html#processresourceusage) 的 maxRSS 是进程生命周期峰值 KiB，不能当当前 bytes 或减两个历史峰得出请求内存。记录进程年龄、预热后 RSS/heap 基线、分层峰、drain 抽样、线程/子进程分开（可使用子进程同样工具）；进程高水位报告不强求对象精确归因。
2. [Node GC traces](https://nodejs.org/learn/diagnostics/memory/using-gc-traces)、[perf_hooks](https://nodejs.org/docs/latest-v24.x/api/perf_hooks.html) 的 GC 次数/时长种类在独立诊断跑，不与无监控性能样本混比；监控本身、buffer log 队列会扰动。不要把一次前后差或强制 GC 后谷值宣称泄漏/无泄漏。[V8 GC](https://v8.dev/blog/trash-talk) 分代及移动/压缩是实现设计，不代表宿主承诺；Node 文档亦提示 glibc 分配碎片可令 RSS 在 heapTotal稳定时偏高。区分真正可达对象、外部缓冲与内存分配器水位。
3. [Node Buffer](https://nodejs.org/docs/latest-v24.x/api/buffer.html)：Buffer.slice/subarray 是视图，持有小引用也可能钉住大 backing store；TypedArray.slice 则复制。按短租户生命周期使用 offset/length，不把 span view、子串、DOM/parser AST 或 whole body 混入跨请求缓存/日志；需要长期的小快照只存小的纯元数据或显式独立小拷贝，所有图必须有上限。Buffer.concat 的最终连续体与旧 chunks 会短时间并存，重复 toString/Buffer.from、解码→转码→验证多份再算峰。Worker 池中 transfer/clone 的 pooled buffer 限制按 [worker_threads](https://nodejs.org/docs/latest-v24.x/api/worker_threads.html) 看测量，不宣传零复制。 [Streams](https://nodejs.org/docs/latest-v24.x/api/stream.html) highWaterMark 是反压阈值而非严格上限，不替代硬总预算。
4. 性能门禁预登记而不是试后挑选：fresh worker/child 进程做 AB/BA，固定 Node/OS/架构、机器资源、locale、代码+fixture 哈希、worker 和连接上限、请求混合比、顺序种子、压缩设置、预热与计数；计入失败/不能观察/超时且单独分层。至少对照 identity/gzip/双层、尺寸分位、无编辑/编辑/异常/退路、并发 1/上限和冷/热，且对每个关键场景给出样本数及 p50/p95/p99。低样本只给 range，不伪报稳定 p99；报告 CPU user/system、wall 时延、并发/等待、GC 诊断、进程峰 RSS、sampled JS/external/ArrayBuffer 及退出残留状态。不将不同编解码或引擎的测量范围混合。内存目标建议提前固定重复样本波动容忍度，以成对新进程峰 RSS 和活跃 bytes 上界为主，保护字节/信封/原子提交/资源解挂零错配为硬条件；大场景恶化或方差遮掩时，保持 baseline 不改。诸阈值是实验门禁，不是 Loon/iOS 上限承诺。

## 共享资源控制与安全退路

- Admission 要在读取/复制/解压前预留容量，对进站 wire 缓冲、decoded 扩容、验证 token/strings、候选 chunks/输出/重编码、验证读取、队列与真实 socket 全部设硬 bounds。计算工作峰为阶段同时存活分配上界加覆盖 allocator 的余裕，不是把 process.memoryUsage各指标累加。压缩比与 max out 同时独立受限，链深有界；unknown 内容不试探。队列条数与预计 bytes 双限，超阈值不排队持体。禁将发散的 retry、日志或 pending promises 计为“已取消资源”。
- 入队至端到端绝对 deadline；超时/终止时按 transport/reader 实际关闭并 drain 后才归还租约，回调恰一次，双请求不共享字节；作用域/配置版本隔离，保留独立原始体或证据直到验证成功并原子发布。不同线程/进程的共享计额若无可靠协调不得冒充 global。指标至少包含 accepted/dropped、预计与实际活跃高水位、排队、abort、close、peak、关闭后等待/资源计数。
- 无编辑路径越早越便宜，但不能丢掉安全证明。只在明确路由/类型/完整、safe envelope、同配置代实验证据的支路扫描；保留 decoded/token 格式及强独立正常字段验证；同份输入无效或未验证时不生成伪成功。只做 span/output 大小预估、规范资源生命周期、减少无须拷贝，不删除二次保护证据。超时/范围不完整若宿主已经收到完整原始实体可原样，源断流/未观察则明确不可观察；禁止输出假原样、旧校验器套改写正文、半成品或篡改签名。在实验中 spill 若真的要用，须隔离合成资源、受磁盘 quota 和 unlink 故障/崩溃证据；不写私有 HAR 与用户数据。
- [Loon Script v2](https://nsloon.app/docs/Script/script_v2/) requires_body 和 binary_body_mode 独立，响应正文等完整体，没有官方实证 Node 流/内存统计/worker API 可搬到 Loon；[Script API](https://nsloon.app/docs/Script/script_api/) Uint8Array 和宿主 framing 支持不等于真实上限。 [App Store](https://apps.apple.com/us/app/loon/id1373567447) 正式 3.5.4 无 Build，[测试公告](https://t.me/LoonNews/2104) 3.5.5(1033) 另列，不把大包单项修复扩展到所有响应。开发基线为 3.5.4(1028)；真实 iPhone/JSC/网络扩展进程、H2/H3、热切换、长跑、峰值和配置均须另测、不得套 Linux 数字。

## 历史数据与遗留

P3 [微博](https://github.com/zjsunsun1-eng/loon-/blob/de46af4c60e3ab2e40f59f233cadf0e2b0c77cc0/development/loon-practice/phase-3/README.md) 10原响应×64 对照在稳定归档，非当期响应；P5 [虎扑及直播吧](https://github.com/zjsunsun1-eng/loon-/blob/de46af4c60e3ab2e40f59f233cadf0e2b0c77cc0/development/loon-practice/phase-5/RESULTS.json) 湿区 3 原始和平稳模式不证明点击未发请求原因，直播12组是历史；P6 [小黑盒](https://github.com/zjsunsun1-eng/loon-/blob/de46af4c60e3ab2e40f59f233cadf0e2b0c77cc0/development/loon-practice/phase-6/README.md) 2文章+1预载的64组，不能外推商店广告；P7 [游民星空](https://github.com/zjsunsun1-eng/loon-/blob/de46af4c60e3ab2e40f59f233cadf0e2b0c77cc0/development/loon-practice/phase-7/README.md) 25列表+38文章1,416组字符串等价，详情 jq 另6；P8 [IT之家](https://github.com/zjsunsun1-eng/loon-/blob/de46af4c60e3ab2e40f59f233cadf0e2b0c77cc0/development/loon-practice/phase-8/README.md) 10×32在特定开关对齐语义才相同；P16 [直播吧](https://github.com/zjsunsun1-eng/loon-/blob/de46af4c60e3ab2e40f59f233cadf0e2b0c77cc0/development/loon-practice/phase-16/README.md) AI-only 16/16 旧回归、球迷群仍有争议；既不是当前应用覆盖率，也不当 P28 新 HAR。保留 P24 四个缺 v JS、微博个人页预期源码缺证、P25 复杂正则不属有限证明/旧语法未知、P26/JSC/真机边界、P27 优化内存不通过和一切真机待办。没有重新发业务流量。

## P29 建议：陌生跨域工程任务，不重做已有 APP 示例

用新自有公开合成“社区活动公告 + 展示档案”的本地服务作为新协议，不照搬微博/直播吧字段。由独立助手先定义产品语义、受保护列表/跨页链接、两个配置版本与归档 manifest，再交开发者可读协议但**留出**完整版本和盲样。三条互不替代路由：正常普通 JSON、压缩多记录公告、图片/评论跳转只透传；明确另一路新版展示 schema，未知/私有业务/不完整签名特性不解析。综合年龄/配置版本：新旧开关完整迁移、源/边缘/下载摘要链、路由/重叠 guard、精确内容保留、条件请求与实体压缩、状态异常、并发预算和故障回退；一个 release 资源故障不混装。非发布与正式完全隔离。
 
验收分三个同证据旧基线/新方案：正常（保留 100% 文本和导航）、结构漂移（未知原样及抽证失败收窄）、有条件回滚（灰度 manifest 错配+兜底、资源异步取消）。先冻结候选和盲 oracle，再测独立未见路由/配置/虚假广告词/大整数、二进制未知、压缩长度、弱标签和队列故障；按类别报告分母、误删/漏删/不确定、资源和时延、可复现源码/日志。仅在有合格自有公开证据时另开真实服务观察，不部署、不开原始私有流/不触账号付费，并保持此前全部真机门槛；约30的更大综合盲测视这些技能达标而定。
