# Loon 专业开发体系 · 多 AI 共享接管 V1.0

**固定入口**：https://github.com/zjsunsun1-eng/loon-/blob/main/START-HERE.md  
唯一正式档案：本仓库 main（不是任何 AI 的聊天记忆）。所有开发者同等使用。工程文档不参与插件运行，不触发主动部署。

## 每次开始或恢复（必须）
1. 联网获取最新 main、分支及提交，检查本地是否落后、工作区未提交；只读者也要记录所读 SHA。不要使用旧聊天中的源码。
2. 读 [AGENTS](AGENTS.md)、[当前项目状态](PROJECT-STATE.md)、[交接](HANDOVER.md)、[插件目录](PLUGIN-REGISTRY.md)，按目标插件读对应源码、档案、已知问题及测试。只按需打开 [历史索引](KNOWLEDGE-INDEX.md)，不全量加载。
3. 按 [工作流程](WORKFLOW.md) 检查任务标记；同一插件和共享资源的修改必须先取得协作锁。取得工作权、保存基线 SHA、明确允许修改范围；其他插件可以并行，但共享文件写入需串行。离线可分析/生成补丁，不得声称锁定或发布。
4. 以 [用户偏好](USER-PREFERENCES.md) 和 [验收/回滚](RELEASE-AND-ROLLBACK.md) 为准。先保护现有正常业务、后去广告；整个模块源结构移除，不只改文字；不碰未授权正式订阅。
5. 安全保存阶段性结果，按流程用原子 Git 提交/正常授权同步；验证远端回读。每轮更新目标插件源码/档案、测试证据、已知问题、版本回滚、项目状态和交接。读回后才能说已同步。

无需重复培训；不同平台仅 [Codex](AGENTS.md)、[Claude](CLAUDE.md)、[Gemini](GEMINI.md) 入口不同，标准只有本仓库一份。  
[快速接手](QUICK-START.md) · [工具与测试](development/handover/TOOLS.md) · [离线恢复](development/handover/BACKUP.md)

[V1.0 完整交付与独立接管验收](development/handover/FINAL-REPORT.md) · [协作工具详细协议](development/handover/PROTOCOL.md)
