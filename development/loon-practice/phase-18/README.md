# 第十八阶段｜跨运行时参数兼容、迁移和异常恢复

完成 [START](START.md) 的独立离线实验。正式插件未安装或修改；本阶段未用真实 HAR、远端配置服务或 iPhone，不存在真机通过结论。历史 17 阶段冻结源码保留。

## 参数适配器

[parameter-adapter.js](parameter-adapter.js) 使用明确版本与传输边界：typed-v2 的扁平对象，legacy-json 的 JSON 字符串。并非所有旧 Loon 参数路径都等价于该 JSON 形式；官方另有旧插件对象语法示例，待真机。配置 schema 独立于引擎，布尔/整数/短字符串/枚举严格验证；只允许明列字段；null 仅在可空字段保留，缺值按声明默认；显式 false 不被覆盖。未知值、重复字段、未来迁移目标、伪造状态不接受。旧名到新名须显式且无冲突，尽可能保留改名前的有效默认；有显式值却无法降级时拒绝，而不是丢值。版本 1、2 是本实验业务数据格式，不代表 Loon 安装文件版本。新旧版本没有对应字段且未显式保存的默认属于各自适用范围，不能证明跨版本业务特性等价。

使用 `LoonParameterAdapter.create(v1Schema,v2Schema,renameMap)`；`decode(raw,mode)` → `migrate(receipt,version)` → `effective(receipt)`。仅应用 ok=true 的结果；否则保持现有设置。encodeLegacy 仅在可无损表达明确选择时导出；不可将不受信对象、任意 Proxy 或未声明权限字段作为配置。ES5 语法但要求 WeakSet 与标准 API。旧配置原件仍需保存，不自动重写正式配置。

## 实际测试范围

| 类型 | 结果 |
|---|---|
| 合成参数 / Node V8 真执行（20 开发夹具 + 14 双引擎对照） | 34/34 |
| 同一合成参数 / Linux JavaScriptCoreGTK 真执行 | 34/34，结果与 V8 相同 |
| 独立预注册合成盲测（不同 schema/样本，Node） | 28/28；原作者及根复跑，不重复计算 |
| Linux Node 真实文件和进程开发测试 | 7/7，其中 1 是冻结 P17 预期失败复现，6 是 P18 正向检查 |
| 独立 Linux 进程与文件盲测 | 8/8（第一次夹具读取反序列化状态方式错误，0/8 未进入用例；仅修夹具后复验，见 FAILURES） |
| HAR / iPhone Loon | 0 / 0，待验 |

双引擎的 34 是相同用例在两个真实引擎上的执行数，不是 68 个独立样本。参数为合成、未经过 Loon；文件恢复是真实 Linux 文件与进程，故障点受控注入，不是电源断电测试。两类不混计。版本证据见 [矩阵与实机计划](COMPATIBILITY.md)。

## 文件快照恢复实验

[recovery-journal.cjs](recovery-journal.cjs) 单独从 P17 冻结版本派生。经真实子进程 SIGKILL 和当前快照损坏复现旧版本回滚后的备份边界问题。P18 先记录持久回滚意图，重启读取以合法未完成意图为准；需经明确停写和 reconcileRollback 才完成冗余持久化。保留回滚代际下限，意图丢失且有效快照低于下限时拒绝，不自动恢复弃用内容。P17 的两字段水位可向前读；P18 三字段水位不能直接交给旧 P17。没有跨设备同步、真实 Loon 文件权限或远端身份验证。详见 [失败与恢复边界](FAILURES.md)。

## 复跑

在仓库本目录运行（Python 3、Node、本机 JSC 库；缺第二引擎就报告缺失，不用 Node 假代）：

```sh
node node-run.cjs parameter-adapter.js parameter-adapter.fixture.js fixture-result.js
python3 jsc-run.py parameter-adapter.js parameter-adapter.fixture.js fixture-result.js
node node-run.cjs parameter-adapter.js cross-engine-cases.js
python3 jsc-run.py parameter-adapter.js cross-engine-cases.js
node parameter-adapter-blind.cjs "$PWD/parameter-adapter.js"
node --test recovery-journal.test.cjs
# 独立 recovery 盲测的目录须包含 P17 核心和 P18 原型，原文件复制到一次性目录：
lab=$(mktemp -d)
cp ../phase-17/settings-core.cjs recovery-journal.cjs "$lab/"
node recovery-blind.cjs "$lab"
```

原始输出：[Node 开发](node-dev-results.json)、[JSC 开发](jsc-dev-results.json)、[Node 对照](node-results.json)、[JSC 对照](jsc-results.json)、[独立参数盲测](parameter-adapter-blind-results.json)、[恢复测试](recovery-dev.log)、[独立恢复](recovery-blind.log)。所有样本均为自造显示状态，无账号数据。正式配置的真实导入、重启、旧 Build 桥接等仍待验。虎扑、直播吧以及既有真机待办继续保留。每日版本追踪核对仍启用，未创建重复任务。

第十九阶段：[复杂二进制与响应数据跨运行时处理](../phase-19/START.md)。
