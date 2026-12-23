# 可执行工具与复现
环境：Git、Python 3（标准库协作工具）、Node 24.24.0、jq 1.7/1.7.1（历史记录以原日志为准）；某些阶段需 Linux JavaScriptCore、shell、127.0.0.1，未安装不默认为通过。Windows 可用受控 WSL；无需付费API、无芯片/原生Loon模拟器承诺。
- [兼容实验](../loon-compatibility/lab/README.md)：`cd development/loon-compatibility/lab; node --check compat-probe.js; node capture-fixture.mjs; node --test test-compat.mjs test-patterns.mjs`，本地合成；生成合成HAR前勿覆盖任何真实抓包。
- 校准 [round8](../calibration/round8/)：按 README 使用固定四份源blob；执行 `bash run.sh /tmp/pinned`；校准其他轮次各自run.sh和原输出。
- P13 `cd development/loon-practice/phase-13; bash run-tests.sh`；P14 `node --test *.test.cjs`；P17 `node --test settings-core.test.cjs settings-lab.test.cjs independent-journal.test.cjs`。其它各阶段README逐条命令/依赖、源码、fixture、测试和预期，详见 [能力地图](../loon-practice/phase-30/CAPABILITY-MAP.md)。P30代表性复验从仓库根执行 `bash development/loon-practice/phase-30/known-regression.sh`（10命令，须固定P14依赖和jq）。
- 目标插件 dossier 和 snapshot 对应实际测试及固定证据；不要执行无许可证或来源不明的第三方脚本；原生真机另行验收。
- 新协作工具的命令见本目录 README。备份脚本只读Git，先扫描敏感数据与许可边界；不可自动打包账户配置、.git credentials、未脱敏HAR，不能声称扫描证明绝无敏感信息。
- V1独立验收合成回放：[paper-demo](acceptance/paper-demo/) 从该目录执行 `python3 -B build.py; node --check candidate.js; node fixture.cjs; node test.cjs; sha256sum -c SHA256SUMS`；只在 .invalid 目标与自造HAR，不可部署，非真机。印象笔记缺原配置时 `python3 -B development/handover/acceptance/yinxiang-synthetic.py` 构造独立合成 fixture 重跑原工具。输出不得冒称历史真实验证。
