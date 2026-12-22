# 第二十二阶段：协议变动、故障差分与最小修复候选

按 [START](START.md) 完成独立离线验收。全部新算法在明确的合成展示场景内；不推断真实应用的广告字段、不给正式插件自动发布补丁。真实历史已知案例另列。未操作账户、权限、会员、购买或私人会话；本轮真实 HAR 回放 0、iPhone 真机 0。

## 新组件

- [schema-diff.js](schema-diff.js)：对两个已解析样本集合进行有界结构统计，使用带转义路径、数组项通配符、类型、相对已观察父对象的可选性；显式声明枚举才比较枚举。不把空数组、从未观察父对象或异构合法扩展误判为字段消失；改名/移动仅是等形状假设，多个候选/匹配后代明确显示，不自动编辑。无响应原值输出；动态字段名本身可能敏感，必须先去敏和限制，组件不是自动脱敏。
- [har-projection.cjs](har-projection.cjs)：仅 demo.test 合成范围，输出规则ID及匹配/唯一候选/重叠/无匹配计数；非活动规则只计观察；不将静态选择等同于实际执行，不输出 URL 查询、头或正文。详见 [HAR-PROJECTION](HAR-PROJECTION.md)。
- [har-diff.cjs](har-diff.cjs)：只对显式合成 demo route+method 的 HTTP 200 JSON 识别；旧/新分别提取有限样本，允许严格 Base64，拒绝重复解码键和无效响应，后一个坏体不能让前面仅成功样本产生偏差报告。最大输入256KiB、单体64KiB、32条匹配。已声明的旧/新路径可以不同。仅报告结构和路由摘要，不输出原体或敏感头。不是跨版本同一真实交易的自动关联；无业务 schema 时不改。
- [diagnose.cjs](diagnose.cjs)：联合静态命中、路由/HTTP 状态、结构差分与同一响应净化前后正常保护 ID。多个信号并列，不将相关性当成 App 白屏/点击的实际原因。正常 ID 由明确样本证据给出，不打印身份或内容。状态/重叠/保护回归等存在时不生成修复。没有明显信号仅 unresolved，不捏造诊断。
- [repair-candidate.js](repair-candidate.js)：调用方明确合成业务证据标签、route/version 与已审核的双标记组合、候选路径集合；训练要求正例存在、正常负例存在且不匹配、未知匹配行无缺证，只有唯一符合的路径才产生最小计划。apply 严格匹配 route/version/evidence；重复/缺失 ID、未知作用域、伪造 plan、其他歧义保持原对象。不会硬编码训练 ID，未见过的合成行可以验证。只删除符合已声明标记的展示行，保留正常/未知行及其他树分支引用。parsed JSON 模型，保真指对象/语义与引用，不宣称修改后 JSON 字面/字节不变；生产前必须重新验证实际业务标记和正常功能。

## 测试数据与口径

| 类型 | 结果 |
|---|---|
| Node/V8 合成结构差分与修复夹具 | 39/39（25+14） |
| 相同合成夹具 Linux JavaScriptCoreGTK | 39/39，结果一致，不重复计样本 |
| Node 合成 HAR 投影开发 | 9/9 |
| 联合诊断并复用 P19–21 编码/二进制/异步/分帧 | 7/7 |
| 独立陌生合成盲测 | schema 8/8、HAR投影6/6、HAR响应差分8/8、候选17/17、故障定位8/8，合计47组 |
| 已知历史独立回归 | 微博 V4 30/30、P5虎扑/直播吧36/36、P16直播吧7/7，合计73项；全为旧合成模型或既有测试，不当陌生样本或真实HAR |
| 生成式开发验证 | 160/160 试验修复，548 目标行全部识别，3292 个合成正常行零误删；不是独立陌生样本或线上真实率 |
| 性能 | schema 500次0失败；修复160次；四个 Node worker 共21918次合成 HAR 观察零校验失败 |
| 本轮真实 HAR / iPhone | 0 / 0 |

独立故障定位盲测 8/8 是预定义信号判断（含未知/多因/保护 veto），不等于真机根因定位率；独立最小候选 17组中的1个新正例移除正确、2个正常及4个旁支引用保持，4个标记近似负例原样。生成式迷你协议已知证据下的漏判 0/548、误删 0/3292，修复成功 160/160；现实数据没有可信分母，不声称真实百分比。[历史案例与缺证](HISTORICAL.md)、[失败与回滚](FAILURES.md)、[性能结果](PERFORMANCE.md)。

### 复跑

```sh
node ../phase-18/node-run.cjs schema-diff.js schema-diff.fixture.js schema-result.js
python3 ../phase-18/jsc-run.py schema-diff.js schema-diff.fixture.js schema-result.js
node ../phase-18/node-run.cjs repair-candidate.js repair-candidate.fixture.js
python3 ../phase-18/jsc-run.py repair-candidate.js repair-candidate.fixture.js
node --test har-projection.test.cjs combined-diagnosis.test.cjs
node schema-diff.blind.cjs "$PWD/schema-diff.js"
node har-projection.blind.cjs "$PWD/har-projection.cjs"
node har-diff.blind.cjs "$PWD/har-diff.cjs"
node minimum-repair-blind.cjs "$PWD/repair-candidate.js"
node fault-diagnosis-blind.cjs "$PWD/diagnose.cjs"
node repair-bench.cjs
node har-projection-bench.cjs
```

真实历史回归源在 [HISTORICAL.md](HISTORICAL.md) 固定提交，不复制到本目录。用户现有设置、正式插件、Vercel、MitM 无变化，所有真机待办及每日版本任务保持。下一阶段：[证据采集与故障最小复现能力](../phase-23/START.md)。
