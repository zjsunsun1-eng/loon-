# 历史知识与训练索引（按需读取）
证据等级见 [MEMORY](development/MEMORY.md)：A直接源码/部署，B真机明确反馈，C历史摘要待证，H假设。GitHub主分支盘点基线1108文件、5,250,750 bytes；未截断，阶段3–30目录真实存在（722个 loon-practice 文件），另有校准60、三方20、快照187、插件档案26。所有源码保留不重复黏贴。
|范围|入口 / 说明|
|---|---|
|最早聊天、旧历史、真实失误|[MEMORY](development/MEMORY.md)、[GIT_HISTORY](development/GIT_HISTORY.md)、[SOURCE_INDEX](development/SOURCE_INDEX.md)、[CHANGELOG](development/CHANGELOG.md)、[接口](development/API.md)、[开关](development/SWITCHES.tsv)、[测试历史](development/TEST_HISTORY.md)、[诊断](development/DIAGNOSTICS.md)；早期未提交记录不能保证全部恢复。|
|首次专项校准（不同于后续30阶段）|[calibration](development/calibration/README.md)，round2–8；R1 15/15，R2 24/24，R3八题书面原答，R4 14/14，R5 9/9+独立16/16，R6 14/14+补训13/13/独立8/8，R7 12/12+补训10/10（初始2/10、独立7/7），R8 6/6+旧111；原失败与remediation保留。|
|P1 第三方技术研究|[phase-1](development/third-party-research/phase-1/README.md)，8样本10JS静态阅读；自造28/28，4条本机合成HTTP，真机0；上游精确URL/SHA/摘要，不镜像无许可源码。|
|P2 资料缺口|[PHASE-2-ARCHIVE](development/loon-practice/phase-21/PHASE-2-ARCHIVE.md)，无独立第二阶段报告；相邻1b0d3d1d:development/loon-compatibility/lab/surface-filter/README.md 34/34隔离Node、HAR0/真机0，不补造。|
|P3–P12 真实插件专项|[能力地图](development/loon-practice/phase-30/CAPABILITY-MAP.md) 按具体阶段：微博首页/评论、跨项目、小黑盒、游民星空、IT之家、印象笔记、向日葵、倒数日、漫画。每阶段 development/loon-practice/phase-N/README.md、源码、回归与日志。|
|P13–P30 可执行组件与综合能力|[完整能力地图](development/loon-practice/phase-30/CAPABILITY-MAP.md)、[毕业报告](development/loon-practice/phase-30/README.md)、[日常清单](development/loon-practice/phase-30/DAILY-DEVELOPMENT-RELEASE-CHECKLIST.md)；包括JSON/二进制/压缩、碰撞检测、异步、并发、多帧、差分、诊断、版本缓存、HTTP双跳、性能与内存、盲测。P30最终34/34独立合成陌生工程，非真实App，原失败完整保留。|
|第三方虎扑独立研究|[Cloinhc](development/third-party-research/hupu-cloinhc-2026-12-22/README.md)、PROVENANCE.json，固定上游a8e2be2e...未见许可证，引用/独立实现；[第三方目录](development/third-party-research/first-batch-plugin-catalog.md)。历史fmz200、kelee、xingjiu29及其他早期借鉴代码/许可未完整恢复。|
|日常兼容/开发|[PREFLIGHT](development/loon-compatibility/PREFLIGHT.md)、[MATRIX](development/loon-compatibility/MATRIX.md)、[lab](development/loon-compatibility/lab/README.md)、[工具](development/handover/TOOLS.md)。|
|实际插件源码/测试/发布/回滚|[PLUGIN-REGISTRY](PLUGIN-REGISTRY.md)、[项目旧索引](development/PROJECT_INDEX.md)、[部署](development/DEPLOYMENT.md)、development/snapshots/ 与 Git历史。|
隐私限制：原始HAR不会进入公开工程；仅脱敏统计和自造样本，完整原始交互不能恢复。历史未提交代码、缺失许可证材料、非Loon IPA/EXE项目明确缺口。本工程不重新做训练。

### 初始盘点的精确机器索引
- [基线全部1108文件与Git blob/字节](development/handover/baseline-file-inventory.tsv)（原资产，未重复保存正文）。
- [歷史源码版本路径/Git blob/可复现提交](development/handover/history-source-inventory.tsv)，覆盖已取得分支及Git历史的插件、脚本、工具；P3–30完整阶段文件在基线清单和各阶段目录，细粒度旧版本保留于离线历史映射与Git。
- [初始分支 SHA](development/handover/initial-ref-inventory.txt)，不是当前锁状态；实际工作前实时查询。

- **真实实战案例：菜鸟热启动闪白 V1–V6（2026-12-24）**：[完整六轮排查及复用方法](development/case-studies/cainiao-hot-start-2026-12-24/README.md)｜[1424真实验证证据](development/case-studies/cainiao-hot-start-2026-12-24/device-1424.json)。原生精准即时Mock、缓存风险/独立开关/回滚；V6真机初测成功、长期待确认，冻结优化。

- [虎扑热启动与已有原生Mock的反向研究](development/case-studies/hupu-hot-start-2026-12-24/README.md)：已有即时响应不能重复部署；真实原始协议与现场白屏关联待证，茶话区/湿乎乎保护不变。

- 虎扑0.2.2热启动经验已转正：[真实证据与边界](development/case-studies/hupu-hot-start-2026-12-24/README.md)，保留独立回滚开关、旧版与真机反馈；不再无证试错。

- **微信 V1–V2 失败复盘（2026-12-24）**：[两轮证据、适用边界、复用及回滚](development/case-studies/wechat-recap-2026-12-24/README.md)；元数据清空不等于UI消失，HTML合成测试不等于原生阅读链命中。暂停但可在新证据下重启，不限制其他微信广告或其他App开发。

- **1688 杏九源码借鉴（2026-12-25）**：[组件图一致性、预取／回填、事件流尾项及共享网关边界](development/third-party-research/1688-xingjiu-2026-12-25.md)。完整配置与JS静态阅读；不复制无许可源码，不套用宽域拦截，不改正式插件。

- **必胜客 / 瑞幸咖啡（2026-12-25）**：[显示资源缓存清单、跨端场景分派与开关迁移](development/third-party-research/pizzahut-luckin-xingjiu-2026-12-25.md)。未见既有专项记录；源码静态分析，排除身份凭据/加密及业务状态伪造分支。

- **12款酒店／商超／票务／直播第三方净化（2026-12-25）**：[学习与逐项证据](development/third-party-research/multi-app-12-2026-12-25.md)。静态实读12配置、15 JS；静态配置缓存联动、DPObject表示层、模块索引一致、共享接口场景分派、原生即时响应及业务保护；不复制加密/凭据/未许可源码，无真机结论。

## 2026-12-25 05:29｜腾讯视频 R2 初测通过、自研差距已复盘
用户报告暂时生效。旧 V1–V3 与 R2 同一1437实包对照：旧各5/124、5份AdResponseInfo均残留，R2 9/124响应、2/124请求、6/24 JCE、1配置改写，共18/274，0异常；旧V4素材规则0命中。完整[技术复盘及可复用测试工具](development/case-studies/txvideo-self-vs-zen-2026-12-25/README.md)。当前R2不修改，等待用户更换APP版本后独立抓包开发；不照搬旧协议，不保证全部广告均已去除。


- **腾讯视频二进制协议专项补强**：[完整技术档案与测试](development/case-studies/txvideo-self-vs-zen-2026-12-25/protocol-study/PROTOCOL-VALIDATION.md)：独立 wire/JCE 解析、Any 路径、长度回读、未知字段与失败透传。1437 实包 124 tRPC 响应及124请求回读，6 JCE修改双封套回读，48/48合成；播放/字幕/弹幕/NBA等真机专项仍待新版本独立验收。当前R2冻结。


- **墨鱼 QX / Surge 开屏模块迁移学习**：[来源核对、转换计数及缓存经验](development/third-party-research/cuttlefish-qx-surge-2026-12-25.md)。原始两个链接404，改读作者新版配置和冻结的 Walvez 衍生模块；11/11合成，协议正确空结构、预载缓存、最小范围与多客户端语义，不直接导入447个MitM域；无真机结论。


- [腾讯视频独立画质优先 R1](development/case-studies/txvideo-quality-2026-12-25/README.md)：720P/1080P偏好候选、原始自动档请求与真实格式验证，27/27离线，未验证真机；不更改权益或原净化插件。
