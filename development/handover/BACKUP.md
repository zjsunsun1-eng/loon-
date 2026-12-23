# 按需可移植离线备份
日常接管使用最新 GitHub，不每次打包。完整离线包包含已验证的工作树、可执行工具、受控历史版本对象及文件清单/哈希；快速包保留统一入口、当前状态、插件源码与接管工具、主要索引，历史细节指向完整包或GitHub。压缩包解压后按SHA-256清单检查。历史清单可按 commit、path 找对应内容；没有实际源资料或许可的条目明确缺失。
不打包 .git 私有配置、真实抓包、密钥、账号信息或授权不明第三方源码。重新打包前先获取最新main/明确分支，检查敏感文件、确认许可证、验证校验、记录版本与基线，不创建自动任务/部署。无第三方授权、无法证明内容可共享时只留来源/缺口。恢复联网后先核对远端最新状态，不让旧ZIP覆盖新代码。

执行（仓库根、干净且已读回最新 Git 工作树）：
```sh
python3 development/handover/make_backup.py export /tmp/loon-full.zip
python3 development/handover/make_backup.py export /tmp/loon-quick.zip --quick
python3 development/handover/make_backup.py verify /tmp/loon-full.zip
python3 development/handover/make_backup.py restore /tmp/loon-full.zip <commit-sha> /tmp/loon-restored
```
完整包内容寻址历史对象单份保存，按所有已取得Git分支/提交树映射恢复指定版本；不包含Git账号配置、作者邮箱、完整.git或提交信息。工作树、分支映射、源码和工具在无网络情况下可恢复；若有扫描拒绝，EXPORT-REPORT 明确列出缺失项。快速包只含当前核心及索引，不承诺运行所有历史专项。恢复指定版本前另检查受影响源码与依赖。
