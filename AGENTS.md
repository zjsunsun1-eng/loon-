# Codex 本地开发入口

开始或恢复开发前，依次读取 [Loon 永久规范](development/AGENTS.md)、[当前交接索引](development/HANDOFF.md)、[项目索引](development/PROJECT_INDEX.md)、[进度](development/PROGRESS.md) 和 [历史经验](development/MEMORY.md)。Loon 为最高优先级。联网时直接读取下方仓库的最新档案。离线可用此快照工作，恢复网络时核对最新提交和待办，以免覆盖后来工作。

权威仓库为 [zjsunsun1-eng/loon-](https://github.com/zjsunsun1-eng/loon-) 的 main。改指定插件前读取对应档案、源码、[默认开关](development/SWITCHES.tsv)、[接口](development/API.md)、[测试](development/TEST_HISTORY.md) 与 [部署](development/DEPLOYMENT.md)，确认实际线上版本。

有明确方向就继续，优先保留真机通过功能。单独验证新规则，用户反馈无效的方案保留记录。每轮即时写回 GitHub 的插件档案、进度、交接索引与变更历史，写后核对提交及文件内容。Vercel 继续作为在线订阅。压缩包内的历史资料仅作恢复和对比，可部署的正式文件以当前仓库及线上核对结果为准。

公开仓库禁止提交原始 HAR、账户和设备资料、私有 IPA、凭据和授权不明的第三方完整源码。切勿将私有备份目录整体提交或部署。缺失和假设必须标注，部署就绪、静态检查和真机成功分别记录。
