# 第二十三阶段：可审计诊断证据、因果控制与最小故障复现

按 [START](START.md) 完成独立离线实验。用户真实设备的白屏、无请求、点击、图片加载异常仍需独立真机对照；本轮 HAR 回放 0、真机 0，不修改正式插件、用户设置、MitM、Vercel。

## 组件和使用边界

- [causal-assessment.js](causal-assessment.js)：限制观察阶段和状态为显式类别，分别给出未观察到请求、传输错误、HTTP 非2xx、结构变化、规则重叠、正常内容变化、资源错误、已确认推广保留等信号。**观察不是因果**。仅在合成模型中同固定上下文、唯一明确变化、至少两次控制，baseline pass→variant fail→reversal pass，才标记 verified-in-model；历史档案即使同样观察仍不可升级为模型验证或真实因果。重叠、混杂、矛盾、重复因素、证据不全为未知或相关性；不输出上下文或原始自由文本。
- [failure-reducer.js](failure-reducer.js)：对最多64个有序合成标签执行有限重复 oracle；验证空集通过、全组合重现及结果稳定，再分段缩小；终态重新确认每个候选的单项删除不能继续复现，输出**单项删除最小**而非全局最小。继续探索去除此组后的剩余，发现可证实的互不相交组合；不会穷尽所有交叠或遮蔽故障。全组不复现、未知、oracle抛错、不一致或预算耗尽均不作部分成功结论；只限制同步调用次数，不能中断不返回的宿主。无真实插件开关动作。
- [repro-lab.cjs](repro-lab.cjs)：串接归约和额外独立两次空/组/空反转控制；失败不输出最小证书 fixture。多成员组是一个受控干预单元，不将组效应强加到各成员。如果调用方无法复现真实设备状态，该组件本身不能创造设备因果。只用于可信同步合成 oracle。
- [audit-ledger.cjs](audit-ledger.cjs)：固定允许 demo-01..64 匿名标签、阶段、结果、有限整数计数与时间桶；严格拒绝 URL、自由文本、正文、凭证、额外字段、访问器和代理对象。固定容量环、序号、淘汰/reject 计数；仅可对已经投影的有限记录操作，非任意数据去敏工具。容量覆盖旧记录透明统计，完整 synthetic fixture 序列化或拒绝，不记录实际耗时明细、原始输入或真实身份。见 [AUDIT-LEDGER](AUDIT-LEDGER.md)。

## 数据与验收

| 类别 | 结果 |
|---|---|
| Node/V8 真实引擎合成归约和因果夹具 | 30/30 (18+12) |
| 同样纯 JS / Linux JavaScriptCoreGTK | 30/30，一致，不计作独立新样本 |
| Node 专用审计开发 | 8/8 |
| P19–22 综合回归/证据组合 | 5/5 |
| 独立合成盲测 | 归约7/7、审计7/7、因果14/14、归约反转组合6/6，共34组 |
| 开发者构造的64项组合模型 | 160个配置，120验证、40保守不确证；140预定可见故障组全部匹配，零错归因/漏组（只限该模型） |
| 实际 Node 压力 | 审计4 worker、15.183秒、64,651,264 次 append尝试，预定拒绝明确分列，0校验错配；不代表真实日志速率 |
| 本轮 HAR / iPhone | 0 / 0 |

盲测未知故障、多重原因、误导观测、预算和隐私保护通过。如遇真正多因、交叠非单调和未运行请求，现实中不能以合成 100% 定位率为承诺。相邻前期已知回归本轮不重复计数或冒充陌生样本。

历史证据见 [HISTORICAL](HISTORICAL.md)，分层和真机实验步骤见 [DEVICE-PLAN](DEVICE-PLAN.md)，错误/边界和回滚见 [FAILURES](FAILURES.md)，[PERFORMANCE](PERFORMANCE.md) 给出排查次数和诊断开销。

## 复跑

```sh
node ../phase-18/node-run.cjs failure-reducer.js failure-reducer.fixture.js reducer-result.js
python3 ../phase-18/jsc-run.py failure-reducer.js failure-reducer.fixture.js reducer-result.js
node ../phase-18/node-run.cjs causal-assessment.js causal-assessment.fixture.js
python3 ../phase-18/jsc-run.py causal-assessment.js causal-assessment.fixture.js
node --test audit-ledger.test.cjs combined-repro.test.cjs
node failure-reducer.blind.cjs "$PWD/failure-reducer.js"
node audit-ledger.blind.cjs "$PWD/audit-ledger.cjs"
node causal-assessment-blind.cjs "$PWD/causal-assessment.js"
node repro-lab-blind.cjs "$PWD/repro-lab.cjs"
node repro-bench.cjs
node audit-ledger-bench.cjs
```

正式插件、MitM、Vercel、用户设置不动；全部既有真机待办与现有每日版本任务不变。前二十三阶段能力覆盖继续遵循实际证据，下一阶段：[版本资产一致性、缓存与生效判定](../phase-24/START.md)。
