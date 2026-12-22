# 第二十八阶段：内存、并发资源预算与稳定性验收（隔离研究）

结论：工作范围已完成。24 个独立验收组通过（22 初始 + 2 新分区；原4组重复不计为新），原内容守护及单任务预算通过；**全局内存推广门槛及两次延时双跳压力门槛未通过，均不可推广到正式线路。** 以冻结协议作判断，不用好的一次掩盖失败。用户明确允许性能未达标时保留原实现并进入后续综合实战；不为追指标无限重试。P26 baseline 仍是 P27 HTTP envelope 的默认，P27/P28 优化候选与预算网关仅实验。正式订阅、用户设置、MitM、Vercel 全部未改。见 [冻结门槛](MEMORY-GATE-PROTOCOL.md)、[兼容与回滚](COMPATIBILITY-ROLLBACK.md)。

## 1. 可复用能力及验收

- [紧凑 primary](compact-display.cjs) 只保留命中数组偏移及必要证据；全源语法/重复键/危险键/预算检查不取消，数值不强行转 Double。系统 [compact](system-lab-compact.cjs) 仍走完全独立的 P13 扫描/P27 exact span verifier，P16 投影/P17-18 参数/P19 编码/P20 生命周期/P25 规则轨迹保留；[独立信封](envelope-compact.cjs) 仅新增显式 compact engine，默认原版。
- [开发对照](compact-correctness.log) 2,424 个 primary、1,387 个完整系统字节/结果对照，0差异；Linux JavaScriptCoreGTK 25/25 旧 portable 组，不是独立新盲测。真实 Node 24.24.0 x64。独立预封 [样本](sealed-manifest.cjs) 不改；[盲测记录](independent-blind.log) 最终 compact 7、预算7+单独 monotonic deadline 1、真实 HTTP gateway4、组合信封3，22/22。初始紧凑6/7 是 escaped surrogate 测试预期与 P26 不一致，已依据冻结 P26 确认可接受并原字节保护；初始 gateway3/4 是错误测试路由名 range，改为公开 API partial（条件 ETag 真304），原封样不改。新分区原4组复跑通过，新增2组实际 HTTP [独立日志](lanes.blind.log)；全24个唯一组通过，不把复跑累计进分母。 
- [预算组件](resource-budget.cjs) Node 运行时，按预计大小分配 active/queue/bytes，拒绝不执行，截止从接收算；逻辑 timeout、物理 settle 后归还租约分离，单回调、无旧值污染。取消不代表 JS 被抢占。开发7/7，修复 v0 下游发送前过早回收，以及 v1 同步阻塞超过期限、timer尚未触发可晚发布的缺陷；v2 在发头前检查 monotonic deadline。v0/v1源码、日志置 historical，独立读。 
- [内存持有诊断](RETENTION-NOTES.md)：同样分配12×4MiB、hold 32 字节。Buffer view 持有时 arrayBuffers 50,478,515 vs copy 4,341,171 byte；释放并经数轮诊断 GC 后均4,341,171。String slice external 58,634,459 vs copy12,497,115。同组峰 RSS 接近，不能声称峰内存改善；初始一次GC计数不稳定记录保留。Node/V8实现，不推断 iOS 或任意引擎；不要缓存 tiny source view、原始响应或长字符串。 
- [八条跨阶段旧回归](cross-stage-regression.log) 8/8，固定36个 Git blob。P26系统17组 + 1024已知合成（876目标全部正确、10032个正常/禁用条目保留）；真实 jq1.7 140/140，5个不安全输入预检排除。P27线框5、信封3、两模式各21双跳与各128压力、旧 validator1360+17个断言、旧独立样本5；P16历史候选7/7。均已知回归、不计新盲测、不计真实 HAR。
 
## 2. 严格性能门槛（失败；不默认替换）

同一 P27 197514-byte fixture、153目标、10次warmup、单lane，P26 baseline/P27 optimized/P28 compact 12个独立进程 × 80=960 测量（AB/BA），[每轮采样和统计](memory-gate-bench.json)：
|P27 → P28|identity AB|identity BA|gzip AB|gzip BA|
|---|---:|---:|---:|---:|
|max RSS KiB|135360→97344|134956→137844|146940→132788|141140→150540|
|RSS 比|71.91%|102.14%|90.37%|106.66%|
|CPU p95 ms|38.574→37.491|27.488→26.756|26.505→30.566|30.073→38.246|
|wall p95 ms|33.551→19.934|23.994→16.854|18.704→19.998|20.232→30.284|
identity 双序要求 ≤90%，gzip ≤105%，CPU/wall p95 ≤105%；identity 后序未达，gzip 后序 RSS 与两序尾延迟未达。P26 context identity peak ratios70.0%/100.1%、gzip87.0%/99.0%，同样不能宣称稳定改善。所有测量正确性无差异。原始 JSON 有每个 cell 81 条 boundary memory（采样RSS/heapTotal/heapUsed/external/arrayBuffers），生命周期峰 RSS、GC次数/耗时、后GC分开；时延逐操作数组未在原始 worker stdout 持久化，仅实际 p50/95/99 summary。采样无法看到每个调用内部瞬时峰，进程 maxRSS 能反映 OS high-water但不能归因到具体对象；不能把 final 或 forced GC 谷值当峰。详见 [算法与门槛](COMPACT-GATE.md)。

## 3. 真实 localhost 两跳（非 Loon）

P27 baseline exact envelope + budget gateway 10.200s/10并发、433和61778 decoded字节、混合语义/多层压缩/条件/部分/私有/坏编码/截断/超时/主动断开。1547次；297改写、621完整原始实体及选定端到端头一致、476明确不可用、153客户端取消；0 oracle mismatch、0未报告/非预期不可用。4活跃/6队列/655360逻辑weight峰；清退全零。p50/95/99=35.381/242.033/256.384ms；maxRSS190020KiB，CPU user3809.479/system796.804ms，GC73/119.317ms。失效分层：156截断路由、156stall路由、164大体相关容量拒绝；不是每个都已观察到源，旧计数不能证明具体是否捕获完整。该run的验收只覆盖本负载。[数据](budget-pressure.json)。
 
Root追加相同原判定、同240ms/10并发/4 active/6 queue/655360逻辑weight、171668 decoded字节及45秒运行，真实 HTTP 分批：
|指标|原单池45.194秒|隔离分区45.079秒|
|---|---:|---:|
|客户端尝试|6883|12531|
|完整输出改写 / 完整原始保留|1332 / 2751|3280 / 4959|
|客户端明确不可用 / 客户端取消|2116 / 684|3861 / 431|
|非预期普通路由不可用|3|0|
|oracle 内容/保护不匹配|0/0|0/0|
|P50/P95/P99 ms|35.459/241.938/261.151|24.839/81.656/276.776|
|maxRSS KiB|227400|250156|
|sampled heapUsed peak bytes|86147608|99575352|
|external peak bytes|18024110|31903748|
|arrayBuffers peak bytes|14065390|27950498|
|CPU user/system ms|20845.834/2860.276|47838.249/4765.668|
|GC count/time ms|242/421.204|596/1159.393|
|所有物理/逻辑 tracked 资源清退|0|0|
|冻结 gate|FAIL 3次非预期不可用|FAIL 决策与客户端接收计数不一致|

两次运行请求数不同，吞吐/负载不同，不是等次数的性能 A/B，不作RSS改善主张；记录周期抽样 trace 与最终值，RSS仍高，不能证明无泄漏。单池根因没有逐请求遥测，不推断每个错误。分区只为已明示人工故障注入器 stall/truncate 分配1/2/131072，普通3/4/524288，总cap不变、deadline不变、原测试 oracle 不弱化。是基于明确自有 fixture 信任边界的实验，不得按未来路由或正常用户请求猜故障；不具代表性、不是正式修复。独立2组和开发2组通过。分区记录原因：queued:capacity3476, origin-failed:aborted151, origin:timeout294, queued:timeout52；无 origin-complete:timeout 记录不证明所有真实路径不存在该风险。客户端3861不可用 vs server3973决策，差112；客户端431取消 vs server317，差114，另总决策12529 vs12531客户端尝试。不可冒充每份已经找到对应关系。 
[第一次原始压力](budget-soak-failed.json)、[分区结果](budget-soak-lanes.json)。新增实际小型取消诊断：240个尝试全部客户端取消，网关只有211个已记录结果（68容量拒绝决定、143断开），0客户端观察到不可用；初次更短abort仅51个网关断开，证明决策/运输/对端观测不等且请求可能尚未到达服务端。不能据此逐条认定45s内相差原因；需 P29 独立关联 ID、区分 admission decision/header write/finish/peer observation/observability。当前报告门槛不调整，综合压力不通过仍记录，不投产。
 
## 4. 边界与下一步
 
预算是逻辑加权准入不是 physical RSS 硬预算，目标是释放物理资源后再退额度；完整体保护及信封一致性只对已观察到的完整实体，未观察到和未能安全发回的分别记不可用。完整体已拿到但同步处理越过deadline，当前网关不能保证原体送达（不可用，不计回退成功）；后续需要独立的 delivery headroom/独立取消-aware worker，及准确观测链。预留这些待办，不扩大 MitM、不取消独立校验、不改正式版。历史真实 HAR 仅阅读脱敏研究记录，没有新增实际回放；本期真机/实际Loon/H2/H3=0，已有全部待办保留。每日追踪仍 active，不重复创建。
 
[低资源设计与标准](MEMORY-STANDARD.md) 覆盖官方文档与既有六项目证据；[第二十九阶段](../phase-29/START.md) 改为陌生需求完整工程实战、独立盲样、端到端和故障因果诊断。实验成果不等于正式插件成功；不把失败的性能或双跳完整长压测门槛标为通过。
