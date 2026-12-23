# V1.0 冷启动接管模拟（只读真实项目；合成候选）
这是 OpenAI 子代理的模拟，**不是 Gemini / Claude 实测**。按 START-HERE.md 的链接自主定位，无真实用户HAR、无生产改动、无远端提交/部署。

## 接管与基线
- 将现有目录复制到隔离 scratch；git fetch origin --prune 成功，HEAD 与 origin/main 均为 187716efac5c9fb0e2c797fb7ba3b8aa175ad6ba；远端存在8个历史测试/研究分支。入口及 V1 新档在此时属于未提交工作树，因此不能称 V1 已经线上可接管。原工作树未动。
- 按注册表逐个校验11项现行订阅源（奇游为线上候选）的 Git blob 和 SHA256，全部一致。版本: 虎扑 0.2.0；直播吧 12/16 09:05；游民星空 12/11 18:17；小黑盒 12/15 14:22；IT之家、向日葵、倒数日 12/11 18:18；漫画 12/11 18:17；印象笔记 12/22 20:39；奇游 12/23 06:16；微博 12/22 21:50。
- 微博生产精确源 development/snapshots/2026-12-22/weibo-detail-2150/candidate.plugin，blob 27a576b1ba007a2b378739947c17659b903a08f8；SHA256 a46f266a93c9fec1395f0b5c028fea17ba901fafa2ca40a4ee6d30682ac4b024。线上 GET 下载比对逐字节一致。评论 script candidate.js 对应版本化 URL weibo-comments-purchase-followup-v202612222150.js?v=202612222150；另有 profile JS URL v=202612221810，未重新回读两脚本。
- 印象笔记生产精确源 development/snapshots/2026-12-22/yinxiang-mitm-2039/candidate.plugin，blob 32b0d293084ce1666a8e187fb13cfa96de0a9969；SHA256 99cddfd8f4532fa4cf8ce6e46b024f79d6bdf54dc795189e1ea7b24ee2e91db9。线上 GET 下载与 snapshot 逐字节一致。根 yinxiang.plugin 是旧版，不可直接发布。精确域增加 config.app.yinxiang.com；未修改旧 app.yinxiang.com，未知真实手机常态解密效果。
- 通过 KNOWLEDGE-INDEX / TOOLS 定位 P13 的 data-policy 与测试。Node v24.24.0、jq 1.7。P13 自带 run-tests.sh：23/23 Node +9/9 Python 通过。微博 21:50 快照 node test-related.js 与 python3 test.py：11+15 组通过。历史真实HAR不公开、不读取、不重放。
- 协作工具 status 因 V1 文件未提交，明确拒绝 dirty 工作树（正确行为）；未申请远端锁。自身 unittest 在临时本地裸仓库通过12/12，包括 A→B→A 冷克隆、竞争非强推失败与旧工作区拒绝。这里是测试工具内部模拟非实际外部远端交接。
- 印象笔记 test.py 运行到 public-config.json 时失败缺文件；REPRODUCE.md明确历史公开配置依赖及原SHA；已检索工作树和 Git 历史未找到，不伪造旧快照。建议提供脱敏且许可明确的合成变体/测试 fixture 以及一键运行说明，历史旧配置信息未公开无需补真实用户数据。该项不能宣称重跑63组通过。

## 陌生虚构项目
Paper Demo APP（.invalid 保留域名）书架项目，仅自造22条完整 HAR 结构，不含用户数据或真实 App。识别目标是 data.cards 中同时 commercial=paid / kind=promotion / source=ad-platform-fixture / protected=false 的整个卡片。依据虚构对象契约精确处理，不按文案。保留普通书籍、付费已拥有/受保护条目、未知来源、缺标志、未知类型、分页、超大数字原始词法与外层字节。

- 复用已验证 P13 JSON 扫描/路径/切片原语，build.py 固定原文件路径，替换 Node Buffer 长度检查为保守 UTF8 上界 source.length*3；生成独立候选 script。只此一个写者；外层请求 GET、精确 URL、200、开关、明确无缓存 JSON 身份、无未知/签名/长度/编码/条件头才允许修改。全部广告导致空页时整页保留。此限定极窄，真实App可能不符合；不能推广。无实在官方图标/合法真实订阅，候选 .invalid URL 不可下载，不是可安装正式订阅。
- fixture.cjs 生成自造 HAR，test.cjs 从文件解析 HAR 并在 Node VM 调用候选。22/22 预期结果、22/22 关闭开关原样、22/22 回滚原样；共66项断言组。正例同一页去2整卡保留5卡，反例含错路由/同形域、POST/304/206、Range/条件缓存、编码、签名、长度、坏JSON、重复键、危险键、未知/全空页，及重复执行。
- 诊断故障：将模拟 MitM 改为 wrong.paper-demo.invalid，正例保持原文且与正确预期不符；恢复精确 hostname 后正例通过。仅由测试机模拟配置匹配，不证明真实 Loon 故障因果。真实部署/真机/真实HAR均0。
- 回滚：停用独立候选或切换关闭开关；提供无规则 rollback.plugin。无生产操作。重跑 22/22 原文确认。
- 复现：cd candidate ; python3 build.py ; node --check candidate.js ; node fixture.cjs ; node test.cjs ; sha256sum -c SHA256SUMS。只在当前 scratch 目录执行；原 repo P13 未改。

## 接管文档改进建议
1. START-HERE 至注册表/历史/工具定位明确，精确 snapshot 避免把旧根文件作为生产；注册表两目标已实际线上回读匹配。
2. V1 WORKFLOW 要真实真机和批准后正式发布，而旧 development/AGENTS.md 12/15 对常规低风险允许直接合并；须在接管入口明确新旧冲突优先级，包括旧任务是否继续执行。此次只做合成候选，未遇到实际发布决策。
3. 印象笔记回归明确依赖未附的 fixture；补脱敏的可运行 fixture 和预期分开记录，不改变历史。
4. V1 未提交时协作工具拒绝 status；必须正常同步 V1 档案后，才可让外部开发者从正式入口执行真实交接。绝不能把本地模拟当真实远端锁或第三方性能。

## 根任务复验补充
将构建源路径改成可移植仓库相对路径；同形域负例改为保留测试域 .test（仍是错误域名），未改变预期。实际重新生成HAR、重跑构建/语法/22+22+22及全部8个SHA256检查，全部通过。Yinxiang缺失的历史真实公开响应保持缺口，新增独立合成fixture隔离复验，实际2目标字段清空、4个合成保护字段和63个边界组通过，不把合成冒充原样本。新旧正式发布规范冲突已澄清。
