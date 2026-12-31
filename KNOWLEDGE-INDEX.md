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

## 2026-12-25 10:54 北京｜腾讯视频独立自研 V1（新版实包）
- 用户更换腾讯视频版本，报告第三方原方案实际失效，要求不完全复用。原始 HAR 1445，10:53:53上传，84,996,182字节、1,025请求、抓取10:40:03–10:41:01；仅私有原件读取，公开仓仅结构、汇总与自研代码，不上传个人数据或原始媒体。
- 从本次数据独立推导 5 条精确 Protobuf 路径、JCE 129278 真实广告列表及 129513 原生开屏配置。保留原生空广告状态及非目标字段，未知格式透传，不改请求、会员、授权或播放资源。
- 1025条实包逐条回放：22响应精准变换、32信息流/详情广告组件移除、16非空广告扩展恢复为原生空结构、4条真实播放广告移除且保留6空广告状态、4份开屏配置修改；387开关检查及22幂等回归，通过独立协议重解码；76影音请求逐字节不改。真机未验证（包括本地缓存、播放器等待及暂停广告），APP版本号未从样本可靠提取。
- 独立测试订阅 https://loon-sunsun.vercel.app/txvideo-independent-v1.plugin；原R2/画质及其余42个资源UID不动，新部署 dpl_GnRqWa9xZMQM9jXmezUpeu41HyzL READY，44资源树核验，脚本/插件稳定域名HTTP200全文一致。关闭旧腾讯净化（含其他第三方插件）及新插件对照，不叠加，异常停用V1回滚旧部署无需覆盖。官方图标未取到验证URL，不冒用。无新MitM外的远端调用。详见 [本次档案](https://github.com/zjsunsun1-eng/loon-/blob/main/development/case-studies/txvideo-independent-2026-12-25/README.md)。

## 2026-12-25 11:12 北京｜腾讯视频 V1 真机反馈及首版 MitM 规范
V1抓包时广告消失，非抓包仍有、个别视频慢；1448实包实证24响应修改、529回放无已知剩余目标。svv播放信息HTTP/1.1未完成连接与H2成功对照，未证明延迟根因或新广告域。保留V1，不盲目扩域；用户要求首次交付前完成精确MitM覆盖验收，已更新统一流程。[诊断档案](development/case-studies/txvideo-independent-2026-12-25/README.md)。

- 2026-12-25 腾讯视频独立 V2：首版V1真机抓包差异，新增3个原生广告配置开关，双实包1554回放，独立svv域名对照插件不改播放；旧版保持，待真机。[技术报告](development/case-studies/txvideo-independent-2026-12-25/README.md).

- 2026-12-25 11:25 腾讯视频：原svv MitM无改善，1451实包所有51条i.video接口有QUIC宣告，替换原辅助诊断为仅该域QUIC回退；不改V2正文/媒体。关闭抓包待真机，禁用诊断可回滚。[档案](development/case-studies/txvideo-independent-2026-12-25/README.md)。

- **2026-12-28 汉堡王与 Hey Surge 模块研究**：[汉堡王动态/静态响应](development/third-party-research/2026-12-28-burgerking-hey/BURGERKING.md)｜[Hey 13入口研究](development/third-party-research/2026-12-28-burgerking-hey/HEY.md)｜[来源及SHA](development/third-party-research/2026-12-28-burgerking-hey/PROVENANCE.json)｜[独立合成测试](development/third-party-research/2026-12-28-burgerking-hey/contract.test.cjs)。未改订阅，真机待证。

- **2026-12-28 霸王茶姬 CHAGEE**：[三端配置、装修 DSL、多层 JSON、共享网关与布局保护](development/third-party-research/2026-12-28-chagee/README.md)｜[来源](development/third-party-research/2026-12-28-chagee/PROVENANCE.json)｜[独立14/14合成测试](development/third-party-research/2026-12-28-chagee/contract.test.cjs)。仅研究，不改订阅、不部署。

- **2026-12-28 百度地图**：[复杂分段二进制、压缩、校验重建、17开关与导航业务保护](development/third-party-research/2026-12-28-baidumap/README.md)｜[来源](development/third-party-research/2026-12-28-baidumap/PROVENANCE.json)｜[独立18/18合成测试](development/third-party-research/2026-12-28-baidumap/contract.test.cjs)。只学习，不改订阅、不部署。


## 2026-12-28 21:48 北京｜微信净化 V1.0
HAR1500（21:31:47上传，45.2MB，811请求）首次取得两份原生公众号完整HTML及对应渲染JS；10独立开关，1 Response Script、1 MitM，采用现有 style-src 允许的CSS，不绕过CSP，不改聊天、支付、普通互动。811实包仅2正文变更、809不变；14,147 JS断言、1024静态选择器组合通过，真机未验。旧实验保留，停用旧测试插件避免同一/s脚本抢占。小程序卡片默认关闭。源码与脱敏证据：[开发与回滚](development/tests/wechat-20261228-1500/README.md)。正式订阅 https://loon-sunsun.vercel.app/wechat.plugin 待实际部署核验。

- **2026-12-29 美团外卖**：[模块分派、嵌套JSON、导航索引和业务保护](development/third-party-research/2026-12-29-meituan-waimai/README.md)｜[来源](development/third-party-research/2026-12-29-meituan-waimai/PROVENANCE.json)｜[独立17/17合成测试](development/third-party-research/2026-12-29-meituan-waimai/contract.test.cjs)。仅学习，不移植协议降级或大范围拦截，不改订阅、不部署。

- **2026-12-30 bilibiliEx**：[结构化模块、gRPC与漫画开屏差异]( development/third-party-research/2026-12-30-bilibiliEx/README.md)｜[来源](development/third-party-research/2026-12-30-bilibiliEx/PROVENANCE.json)｜[12/12独立合成测试](development/third-party-research/2026-12-30-bilibiliEx/contract.test.cjs)。仅学习，不移植非广告功能，不部署。

- **2026-12-31 神州租车**：[请求阶段模块拦截、响应层展示净化与安全边界](development/third-party-research/2026-12-31-car-inc/README.md)。仅静态学习，不复制或执行第三方程序。
- **2026-12-31 微博原生广告标记**：[实包证据、整卡过滤及回滚](development/snapshots/2026-12-31/weibo-native-ad-label-2047/README.md)。以明确广告标识为优先，不逐品牌补名单。
