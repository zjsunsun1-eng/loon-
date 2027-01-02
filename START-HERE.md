# Loon 专业开发体系 · 多 AI 共享接管 V1.0

**固定入口**：https://github.com/zjsunsun1-eng/loon-/blob/main/START-HERE.md  
唯一正式档案：本仓库 main（不是任何 AI 的聊天记忆）。所有开发者同等使用。工程文档不参与插件运行，不触发主动部署。

[GitHub 首页：全部现行项目和最新成品](README.md#项目总入口仅列现行版本)

## 每次开始或恢复（必须）
1. 联网获取最新 main、分支及提交，检查本地是否落后、工作区未提交；只读者也要记录所读 SHA。不要使用旧聊天中的源码。
2. 读 [AGENTS](AGENTS.md)、[当前项目状态](PROJECT-STATE.md)、[交接](HANDOVER.md)、[插件目录](PLUGIN-REGISTRY.md)，按目标插件读对应源码、档案、已知问题及测试。只按需打开 [历史索引](KNOWLEDGE-INDEX.md)，不全量加载。
3. 按 [工作流程](WORKFLOW.md) 检查任务标记；同一插件和共享资源的修改必须先取得协作锁。取得工作权、保存基线 SHA、明确允许修改范围；其他插件可以并行，但共享文件写入需串行。离线可分析/生成补丁，不得声称锁定或发布。
4. 以 [用户偏好](USER-PREFERENCES.md) 和 [验收/回滚](RELEASE-AND-ROLLBACK.md) 为准。先保护现有正常业务、后去广告；整个模块源结构移除，不只改文字；不碰未授权正式订阅。
5. 安全保存阶段性结果，按流程用原子 Git 提交/正常授权同步；验证远端回读。每轮更新目标插件源码/档案、测试证据、已知问题、版本回滚、项目状态和交接。读回后才能说已同步。

无需重复培训；不同平台仅 [Codex](AGENTS.md)、[Claude](CLAUDE.md)、[Gemini](GEMINI.md) 入口不同，标准只有本仓库一份。  
[快速接手](QUICK-START.md) · [工具与测试](development/handover/TOOLS.md) · [离线恢复](development/handover/BACKUP.md)

[V1.0 完整交付与独立接管验收](development/handover/FINAL-REPORT.md) · [协作工具详细协议](development/handover/PROTOCOL.md)

## 最新发布流程（2026-12-23 13:46）
2026-12-23 13:46 北京用户最新指示：今后普通、方向明确、可回滚的净化修复，完成离线回归、实包可用证据、正常业务保护、独立开关和旧版备份后，直接更新原正式订阅；不要求用户添加测试订阅或事前真机验收，不重复询问普通发布授权。真机仍未验证时如实标注，反馈异常按单插件恢复上一版。重大重构、高风险、缺证或不可安全回滚的修改仍内部隔离验证，必要时另经用户确认；不盲目发布、不绕过平台授权。正式订阅地址不变、非目标文件及依赖不变。此政策覆盖此前 V1.0 强制真机验收和逐次转正批准的普通发布条款；训练、安全、互斥、其他项目及历史报告不变。

- 抓包助手最新原始 HAR 共享规范见 [WORKFLOW.md](WORKFLOW.md) 末节及私库读取入口；旧结构脱敏目录只作历史参考。

- 若 Gemini 等宿主不能读取 .bin：按 WORKFLOW 最新章节读取私库纯文本兼容 `compat-inbox/v1/<UUID>/index.json`，用小提交 get_commit 精准取页；不改变插件发布机制。

- 接手陌生 APP 净化任务时，Gemini、Dot、Codex 须主动读取 [WORKFLOW.md](WORKFLOW.md) 的「陌生 APP 净化实战复盘与增量规范」，直接应用缓存 `null` 覆盖、分层排查、精确 JS 防 304、多接口与开关同步及极简汇报规范。

- **真实实战案例：菜鸟热启动闪白 V1–V6（2026-12-24）**：[完整六轮排查及复用方法](development/case-studies/cainiao-hot-start-2026-12-24/README.md)｜[1424真实验证证据](development/case-studies/cainiao-hot-start-2026-12-24/device-1424.json)。原生精准即时Mock、缓存风险/独立开关/回滚；V6真机初测成功、长期待确认，冻结优化。


### Loon 执行链验收（2026-12-27 微博真机失败复盘）
- 修改前先列出每条目标URL在开启/关闭抓包条件下的原生Rewrite与JS脚本命中、_loon.script/rewrite/log实际证据；不能只比较响应JSON或离线模拟结果。
- 官方[Script 文档](https://nsloon.app/docs/Script/script_v2/)规定响应Body Rewrite命中时Response Script不执行；即使jq未命中广告字段也可能改变执行链。已有JS路由内合并到那个JS，禁止另加宽泛原生Body Rewrite；已有原生路由尽量原编排内合并且保持URL/开关匹配；第三方脚本不盲替换。新路由无明确正样本不得泛化。
- 所有增量先做旧规则URL/开关/Script数量、MitM、脚本tag参数的结构差分，再用真实原始与改写抓包做总开关对照，并通过完整既有脚本入口运行；保护真实数值ID。必须记录可见的真机执行链结果，不把离线通过当真机通过。
- 失败后先回滚原订阅和源码，保留真实抓包指纹、失败模块、影响范围及回滚SHA，真机恢复后再用最小合并版实验；原有功能优先、留单开关回退。案例见 [11:25根因档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-1483-1484-recovery-1125) 与 [11:35合并实验](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-wbox-merged-1135)。

## 2027-01-02 北京｜全自研净化插件强制原始HAR模块证据与发布门禁
继承并执行 [最新强制规范](development/MODULE-PURIFICATION-RELEASE-GATE.md)。所有开发者每次修复前先读最新 main、原始完整HAR及目标档案；整广告接口/模块优先，禁止猜字段标签和编号，字段级仅实包证实且说明无法模块化。必须实际执行 `development/release-gate/preflight.py`、`gate.py` 及正式发布唯一入口 `connector-publish.js` / `connector-source.js`。缺证、无真实回放、正常业务保护失败、未知适配器或候选/基线变化自动阻止正式发布。回放与真机分开；合格即原址直接更新。既有插件不做无意义全量重复审计；不得绕过门禁。本次仅工程规范与程序，不改任何正式订阅或规则。
