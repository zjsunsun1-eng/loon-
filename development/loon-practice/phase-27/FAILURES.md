# 失败与停止线

- 最初 envelope 源审查发现 header token 在尾部换行、非 Latin1 字段和 CDN/surrogate 独立 cache policy 的边界不够保守；v2加强拒绝，TE chunked 要求 host 明确已观察空 trailer。最终 v3 新引擎选择保留 baseline 默认、分别校验 manifest。独立原盲测两种引擎各9/9、新3/3。初版保留于独立文件，不改正式配置。
- 初版 wire origin fixture 用 P26 CLI 的 items 结构而非事先约定 P26 system cards/side.cards，导致真实正例6/8，原样 contract-rollback。修复**测试原点生成响应**为已约定的系统样本，不改交叉 oracle、不重写捕获输入，8/8，最终v3回读重跑8/8。初版 wire、失败日志保留。
- 双跳初版关闭 callback 返回时 socket close 事件仍有1个待回收，真实 drain 检查失败。修正 await 所有已跟踪 socket close 事件+server close；原 A/B 测试通过，0待回收。此问题不是已证长期泄漏；不能忽略（gateway-v1.cjs、gateway.log、gateway-close-failure.txt）。
- P27 优化避免重复构建完整输出树，保留独立 P13 验证与严格 lexeme 证明，1,360/1,387 parity、独立5/5。CPU受益但 identity RSS上升最多约6.1%，gzip相近。维持原代码默认，不能标记内存优化完成。8个新进程测试结果与 p99 离群点保留；后续在本地真实链路研究受控资源和 GC/Buffer 分离。
- 源断流、timeout/abort、超过容量等不能恢复未知的完整原始信封，不把截断或 304 合成200成功。实际网关分别记录502不可观察；用户原 App/设备行为未知。P24/P25遗留和所有真机待办保留。
