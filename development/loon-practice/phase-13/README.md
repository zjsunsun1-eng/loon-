# 第十三阶段｜Loon 通用组件库（离线研究版）

由多个插件的真实失败和回放需求拆分成小组件，不是 Loon 可安装脚本，不设新的正式默认值。调用方优先选择[官方原生 Rewrite](https://nsloon.app/docs/Rewrite/rewrite_v2/)，能通过明确路由和单一简单字段完成时不要引入 JS；遇复杂跨行约束、保留原字面值或明确故障诊断时，再参考本库。不引入额外联网、账号访问、凭证、存储权限或加解密/权限绕过。

## 组件导航、适用边界和故障案例
| 用途 | 可执行入口 | 证据和失败例 |
|---|---|---|
| 1. 精准广告；6. 正常业务保护 | [data-policy.cjs](data/data-policy.cjs) `filterBody` / `editList`，传受审适配器 | 多项显式正证据、无证据不删或语义冲突保留、保护标志必须为明确布尔；不能用关键词/位置/真值判断。真实复用于两个站点的专用适配器，未证其他站点。 |
| 2. 安全 JSON | 同模块 `scanJSON`、`editList`；只切指定列表按原片段保留 | 重复键（含等价转义）、危险键、畸形、深度/体积/条数超限、全删空页都原样。精度敏感数值不重写，不把 JS Number 比较当大整数语义。 |
| 3. Protobuf / 编码 / 压缩 | [实验 codec](codec/README.md) | Python 离线玩具 schema、受限 UTF-8/Base64/Gzip；截断、非规范 varint、额外成员、未知 wire 及错误格式原样。**实验性**，不覆盖实际 Loon 运行时、不涉及受保护数据。 |
| 4. Rewrite / Script 协作；8. 冲突诊断；9. 版本检测 | [lint.cjs](config/lint.cjs) `inspect(declarations,{build,...})` | 已规范声明的同阶段写入、终止、互斥开关、正文抑制、首匹配和 Build 下限；未知正则/顺序/实际用户开关只记未知。仅静态/合成，未生成或加载实际 Loon 配置。 |
| 5. 参数管理 | [data-policy.cjs](data/data-policy.cjs) `parseFlags(defaults,raw)` | 字符串 `false`、`0`、继承属性和 getter 不当成真；未知选项回退。通过合成与两站点现有 on/off 的局部对照，未验证手机开关持久化。 |
| 7. 请求、响应与异常 | [exchange.cjs](base/exchange.cjs) `runLocal` | 仅消费调用方提供的已读响应，按既定 route/method/status/MIME/体积/writer 提前守卫，不发请求。异常、坏输出、不明编码及可能多 writer 直通。调用方不可执行不可信代码；不是真实传输、重试、安全防护、HTTP 头部或设备服务。 |
| 10. 自动化真实回放 | [run.cjs](replay/run.cjs) | 仅明确授权、离线已知展示路由，优先原始响应、否则另计采集体；只报统计，不导出正文。非目标路由及不明形态不进入过滤，两个站点共用同一核心而非共用站点字段。 |
| 11. 自动回归 | [run-tests.sh](run-tests.sh) | Node 与 Python 独立用例、同批回放可选；断言失败退出非零，无 CI 部署步骤。模拟、真实、真机分别记录。 |
| 12. 性能/内存 | [bench.cjs](base/bench.cjs) 和 [bench.json](bench.json) | 同一合成数据按大小和命中区分 p50/p95，非目标快退不是命中优化；当前后 GC 堆差不是峰值或泄漏证明。未和 Loon 原生规则跑同环境比速，不做提速结论。 |
| 13. 诊断与回滚；14. 配置与发布前检查 | [preflight.cjs](base/preflight.cjs) `checkPreflight` + lint reason | Build、冻结字节、允许开发路径校验，识别路径穿越、基线错配和缺失字段。调用方必须另提供真实 commit diff；组件不提交、不部署、不强制回滚。回滚是停止本地实验并核对既有快照，而非覆盖正式。 |

## 最小使用
```js
const {filterBody} = require('./data/data-policy.cjs');
// Adapter 用自己的已证字段和默认值，示例都为玩具名。
const adapter={items:['cards'],evidence:['flag'],evidenceValue:'ad',
  kind:['kind'],kindValue:'slot',issuer:['source'],issuerValue:'fixture',protect:['important']};
const res=filterBody('{"cards":[{"name":"news"},{"flag":"ad","kind":"slot","source":"fixture","important":false}]}',
  {hidePromo:true},adapter);
// 仅编辑 cards 列表；未命中或不确定时 res.body 原样。
```
调用层的 Rewrite/Script 优先用官方顺序；不能将 Node 专有 Buffer/require 或 Python 工具直接放进 Loon。规模上限见各模块。JQ 与逻辑比较仅在同一数据语义明确时使用，不以 UI 表现或响应 200 推断应用成功。维护流程、三层来源、阶段下一项见 [使用与验收](TESTS.md)、[证据索引](EVIDENCE_MAP.md)、[后续计划](NEXT_STAGE.md)。

**性能组件的扩展验收**：[P15 冷启动、压力、内存、失败回退与兼容门禁](../phase-15/README.md)可从开发目录直接执行，不是 Loon 运行时或正式部署代码。

设置组件：[第十七阶段参数核心与原型](../phase-17/README.md) 可复用白名单、显式覆盖与迁移；Node 持久化实验不作为 Loon 存储组件，不自动接入正式插件。

跨运行时设置与恢复：[P18 适配器及恢复原型](../phase-18/README.md)，清晰界定类型、版本降级和回滚意图。仅参数核心可在两个引擎离线复用；文件日志不适用于 Loon 原生持久化。

二进制组件增补：[P19 wire、文本转换与宿主压缩原型](../phase-19/README.md)，已完成合成双引擎和独立盲测。仅明确 schema 进行修改，Node 压缩不可直接移植到 Loon；P13 原件和正式插件保持不动。

异步组件增补：[P20 生命周期、单写者关联与有界 async cache](../phase-20/README.md)。注入 host 适配仅模拟；一次性结果、generation 与超时防线可复用，跨脚本身份及存储仍待证。

多帧增补：[P21完整体分帧和有限 Node Readable 诊断](../phase-21/README.md)。不假定真正 Loon 流式拦截；没有独立完整原始输入时不得接管；原代码不改。

结构/故障方面增补：[P22 schema 差分、合成 HAR 提取、诊断与最小候选](../phase-22/README.md)，外部业务证据必需，歧义保留原体。不接入正式插件。

诊断组件增补：[P23 匿名审计、受控因果及最小故障组合](../phase-23/README.md)，只对合成 oracle 和允许类别验证，不全局改变插件开关，无可靠证据不归因。

发布一致性增补：[P24 独立五层证据、缓存诊断及实验资产回滚](../phase-24/README.md)，仅证据完整才确认已验；Node目录/本地HTTP不等同 Loon缓存或真实设备。
