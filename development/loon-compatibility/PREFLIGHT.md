# Loon 每次开发前版本核对

1. 先读 [兼容矩阵](MATRIX.md)、[开发规范](../AGENTS.md) 和目标插件档案，记录核查时间（北京时间）、目标插件提交、独立测试范围及明确授权。
2. 分渠道核实：[App Store 正式版](https://apps.apple.com/us/app/loon/id1373567447)、[官方 Loon News](https://t.me/s/LoonNews)、[官方文档](https://nsloon.app/docs/)。App Store 公开版号不是设备 Build，macOS/tvOS 不是 iOS；记录官方原文所指的功能和执行阶段，不从更高版本号反推新能力。
3. 核对此次用到的 [Plugin/Argument](https://nsloon.app/docs/Plugin/)、[Rewrite v2](https://nsloon.app/docs/Rewrite/rewrite_v2/)、[Script v2](https://nsloon.app/docs/Script/script_v2/)、[Script API](https://nsloon.app/docs/Script/script_api/) 及 [MitM 权限边界](https://nsloon.app/docs/MitM/)。对发生变化的内容记录最小可复现步骤；未发现变化也登记资料来源和已知限制。
4. 与矩阵比对，按证据分列静态、模拟、真实样本回放、iPhone。先用无外网请求、非正式的可回滚样本做最小差异测试，再做该 Build 真机验证；测试版或一次成功回放不能替代已批准的默认基线。
5. 真机记录版本、Build、实际加载配置及开关、请求范围、保存/重载时机、回退是否恢复。能取到应用脚本诊断时，记耗时、内存、脚本发起请求数及错误次数；不导出授权、会话、内容或完整日志。
6. 写回矩阵/手册时记录版本来源、结果、回滚、未验证项。发现新版本可做独立实验，不因此升级、不扩大 MitM、不添加不必要权限；原基线可直接恢复。只有用户授权发布且通过独立真机验收，才有资格考虑更换正式订阅。

## 冲突检查入口

每次开发、修复及发布前先用 [P14 检查器](../loon-practice/phase-14/README.md)离线核对规则、重叠、同阶段写入、开关及域名。需要发布审阅门槛时，可对已授权本地输入运行 `node development/loon-practice/phase-14/cli.cjs --strict <files>`；不明项交人工对照或真机验证，不自动删除或调整规则。

## 性能与稳定性检查（第十五阶段）
开发、修复和发布前先执行 [P15 基准与门禁](../loon-practice/phase-15/README.md)：等义输出、原值失败回退、按路由和体积短路、同硬件同运行时按冷启动/命中/无命中/压测分别记录 p50/p95/p99 和失败率。比较样本漂移、尾部退化、RSS 与堆分列；真机、原归档离线回放和合成结果不得混写。只用授权本地文件，落档脱敏，不改开关、权限或正式程序。
