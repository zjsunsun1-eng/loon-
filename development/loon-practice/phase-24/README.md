# 第二十四阶段｜版本资产、缓存与实际生效判定

按 [START](START.md) 完成离线验收，并只读核对公开正式资源。正式插件、MitM、Vercel、用户开关与现有配置均未改变；没有 iPhone Loon 下载/加载或功能验收。真实 HAR 0，真机 0。

## 组件

- [release-evidence.js](release-evidence.js)：限定 stable/candidate/experimental 三类，资产ID、版本、渠道及依赖完整性/重复/循环检查；确定拓扑顺序。五个阶段 source、remote、download、load、function 的证据分别记录 matched/missing/mismatch/conflict/failed；加载与功能需同一 run，依赖亦需证据链完整。摘要/commit 标签是调用方给定证据，不在这里认证或实际散列。不同渠道不能补证。缺少证据不会自动升格。
- [cache-diagnosis.js](cache-diagnosis.js)：限定合成 URL 的诊断模型，不是 HTTP 透明缓存。200 仅已观察字节摘要匹配才确认为下载；304 需同确切 URL、已有缓存 bytes 摘要及单一条件标签链，且独立摘要符合版本要求。ETag/版本参数/Date/Age/Header 自身不证明实际装载或内容正确；弱标签同一仅是条件校验信息。no-store 的304保守不确认；多标签/范围/复杂缓存情形不支持，保留未知。功能必须绑定同一匹配加载 run。
- [asset-store.cjs](asset-store.cjs)：Node/Linux 信任的独立目录；真实 SHA256 与长度、依赖 DAG、全部资产数据验证；文件锁、generation CAS、fsync 临时文件/rename/目录 fsync、完整状态中保留上一个版本。损坏备份不回滚，进程被杀残留锁只能确认无写者后人工隔离。只管理实验文件，不读取原设置；不是 Loon 下载器、TPM/签名或电源断电证明。
- [release-gate.cjs](release-gate.cjs)：可信独立合成 catalog 明确渠道和有序编号，不解析猜测版本；稳定/候选/实验分目录，普通激活只允许同渠道且 ordinal 严格增长，必须所有资产 source/remote/download 证据匹配、实际 SHA256 bytes 经 store 验证。明确旧版本 rollback 只允许当前 previous 目标，不将普通下载旧文件当回滚。激活实验文件不等于执行或功能通过，需后两证据。文件全丢失与首次新建不可自行区分；有已知预期 generation 时禁止静默重置。用户设备设置不打开，独立 sentinel 原字节保留；P18 参数显式 false 迁移、P20 generation 过期守卫另有综合回归。

## 实际服务器只读核对

[完整10插件+7关联脚本 GET清单](release-inventory.json)，其时间点的17个 GET 均 HTTP200。10配置中7个与GitHub源原字节相同，3个在明确只将 Raw 主机替换为现有生产主机后相同（不冒充原文件一致）。7脚本中6个与独立预期源码/已固定历史摘要匹配，1个微博个人页仅确认服务器字节和同 hash Git blob，尚未建立预期源路径/引用。4个JS URL没有 v= 参数（游民、小黑盒、印象笔记、直播吧）；虎扑与微博2项有 v=。没有版本参数不必然是此次实际旧缓存原因，增加参数也不保证实际生效。未要求设置清理或重装。

[官方证据与历史](COMPATIBILITY.md)。本阶段严格区分源码访问、公开服务响应、客户端设备下载、实际装载和功能效果；只读服务器 GET 不是 iPhone 装载。无生产部署操作。

## 测试与指标

| 类型 | 最终结果 |
|---|---|
| 合成证据/缓存 · 真实 Node/V8 | 37/37（23+14） |
| 同一合成夹具 · 真实 Linux JavaScriptCoreGTK | 37/37，相同结果，非独立新样本 |
| Node真实文件、进程与竞争 | 6/6 开发组 |
| 本地 HTTP loopback（实际请求/HTTP 状态与字节） | 6/6 测试组；全自造服务，不是生产 CDN |
| 三渠道发布门禁+P18/P20综合回归 | 6/6 |
| 独立合成盲测 | 证据链7+4、缓存15、资产9、门禁8，共43组 |
| 生成式开发证据模型 | 600场景：102/102 完整链确认、498/498异常/缺证阻断，错误生效判定0/498；不外推真实App |
| 实际 Linux 本地文件性能/升级回滚 | 1761 次256KiB激活+独立读取零校验失败；另外40/40明确回滚，40次普通降级全拒绝 |
| 公开服务只读 GET | 17/17 HTTP200；16项与预期源一致（包含3项明确host转换），1项未取得独立预期源码 |
| 真机 / HAR | 0/0 |

实际 Linux 强制终止/两进程竞争测试不是物理掉电、iPhone 或生产部署。性能详见 [PERFORMANCE](PERFORMANCE.md)，[FAILURES](FAILURES.md)明确故障和回滚边界。

## 复跑

```sh
node ../phase-18/node-run.cjs release-evidence.js release-evidence.fixture.js release-result.js
python3 ../phase-18/jsc-run.py release-evidence.js release-evidence.fixture.js release-result.js
node ../phase-18/node-run.cjs cache-diagnosis.js cache-diagnosis.fixture.js
python3 ../phase-18/jsc-run.py cache-diagnosis.js cache-diagnosis.fixture.js
node --test asset-store.test.cjs http-cache.test.cjs release-gate.test.cjs
node release-evidence.blind.cjs "$PWD/release-evidence.js"
node release-evidence-fresh.blind.cjs "$PWD/release-evidence.js"
node asset-store.blind.cjs "$PWD/asset-store.cjs"
node cache-diagnosis-blind.cjs "$PWD/cache-diagnosis.js"
node release-gate-blind.cjs "$PWD/release-gate.cjs" "$PWD/asset-store.cjs"
node release-evidence-bench.cjs
node asset-store-bench.cjs
node rollback-bench.cjs
```

全部真机待办和每日版本跟踪继续。下一阶段：[规则语言解析及语义等价验证](../phase-25/START.md)。
