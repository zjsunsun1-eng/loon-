# 第三方 Loon 插件研究资料集（第一批）

更新日期：2026-12-22  
用途：为 Dot 提供可追溯的第三方插件样本、上游 JS 源码入口、技术研究任务和 Loon 版本兼容基线。

## 版权与源码读取原则

本目录属于公开 GitHub 仓库。用户上传第三方插件配置，不等于获得将完整配置或 JS 重新公开分发的许可。因此本档案保存用户提供样本的分析摘要、上游项目/JS 链接、文件识别信息和研究任务；不镜像未经明确许可的第三方完整源码。Dot 必须从下列作者原始仓库读取 JS，记录读取日期、上游 commit/版本、文件大小和 SHA-256（如可获取），不得把本仓库摘要误当成源码副本。

## 样本清单与 JS 入口

| 样本 | 作者/来源 | 声明 Loon 版本 | JS 是否存在 | 上游 JS |
|---|---|---:|---|---|
| 星巴克中国去广告 | 杏九 / xingjiu29 | 3.5.3(1014) | 是 | [Starbucks.js](https://raw.githubusercontent.com/xingjiu29/Starbucks/refs/heads/main/Starbucks.js) |
| 优酷去广告 | 杏九 / xingjiu29 | 3.5.3(1014) | 是 | [Youku.js](https://raw.githubusercontent.com/xingjiu29/Youku/refs/heads/main/Youku.js) |
| 天猫去广告 | 杏九 / xingjiu29 | 3.5.4(1028) | 是 | [Tmall.js](https://raw.githubusercontent.com/xingjiu29/Tmall/refs/heads/main/Tmall.js) |
| 腾讯体育开屏广告测试 | CG-Bai | 3.5.1(983) | 否（纯 Rewrite 实验） | 无 |
| 猫眼去广告 | 杏九 / xingjiu29 | 3.5.3(1014) | 是 | [Maoyan.js](https://raw.githubusercontent.com/xingjiu29/Maoyan/refs/heads/main/Maoyan.js) |
| 贴吧 Lite | nekosayax | 3.5.1(983) | 是，两个 Loon 脚本 | [settings.js](https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js) · [proto.js](https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/proto.js) |
| 淘宝去广告 | 杏九 / xingjiu29 | 3.5.4(1028) | 是，三个 JS | [Taobao.js](https://raw.githubusercontent.com/xingjiu29/Taobao/refs/heads/main/Taobao.js) · [TaobaoBadge.js](https://raw.githubusercontent.com/xingjiu29/Taobao/refs/heads/main/TaobaoBadge.js) · [TaobaoGlobal.js](https://raw.githubusercontent.com/xingjiu29/Taobao/refs/heads/main/TaobaoGlobal.js) |
| 知乎去广告 | 杏九 / xingjiu29 | 3.5.3(1014) | 是 | [Zhihu.js](https://raw.githubusercontent.com/xingjiu29/Zhihu/refs/heads/main/Zhihu.js) |

## 本次源码可访问性检查

本次从上游 raw URL 成功读取以下 10 个 JS 文件（这是读取成功，不代表逐模块审计或运行验证）：

- Starbucks.js — 17,738 字符
- Youku.js — 53,038 字符
- Tmall.js — 27,496 字符
- Maoyan.js — 25,800 字符
- TiebaLite settings.js — 14,415 字符
- TiebaLite proto.js — 78,824 字符
- Taobao.js — 52,860 字符
- TaobaoBadge.js — 2,756 字符
- TaobaoGlobal.js — 9,072 字符
- Zhihu.js — 59,285 字符

腾讯体育样本没有 JS，属于通过新版 Rewrite 条件和 response body mock 实现的实验性配置。

## 初步值得研究的方向

1. **大型参数化插件**：知乎、优酷、淘宝、天猫的细粒度开关组织、参数复用、默认保留策略。
2. **App 内设置面板**：优酷、知乎的内置设置面板；贴吧 Lite 的 settings.js 设置入口。
3. **多接口职责拆分**：猫眼按 Tunnel、Shark 配置、业务数据、演出页拆分处理。
4. **二进制/协议响应**：贴吧 Lite 的 proto.js 与 binary_body_mode；猫眼 Tunnel 的 binary-body-mode。
5. **压缩/编码兼容**：淘宝/天猫的 Accept-Encoding 与 Available-Dictionary 处理，必须先理解数据编码协商，不能盲目照抄。
6. **云端配置与动态运营数据**：优酷、知乎、猫眼等配置接口的过滤方式；严格保留未知字段和正常业务。
7. **纯 Rewrite 实验**：腾讯体育对远程配置接口的实验性 mock。其描述已明确可能影响正常功能，只作为风险案例研究。
8. **规则与脚本协同**：区分域名拦截、Rewrite、Request Script、Response Script 的职责与误伤边界。

## Loon 版本基线与开发政策

本项目当前开发目标基线设为 **Loon 3.5.4(1028)**，因为本批用户提供样本中淘宝和天猫已声明此版本。其他样本声明的 3.5.1/3.5.3 只代表作者配置头部标注，不表示其 JS 在 3.5.4 上已验证。

开发时：
- 新插件默认按 3.5.4(1028) 的官方文档和可用能力设计。
- 不能因为新版支持某能力就强行使用；先核对需求、语法和兼容性。
- 保留对旧语法/旧插件的兼容判断；必要时在配置头部或文档中明确最低版本。
- 每个新 API/语法都必须标注官方文档来源、引入版本、测试样本和失败回退。
- 不宣称已在真机通过，除非真实 Loon 3.5.4(1028) 设备验收。

## Dot 的持续学习机制

Dot 不应只“读一次源码”。按以下闭环执行：

1. **固定基线**：维护 `development/loon-compatibility/MATRIX.md`，记录 Loon build、官方文档、语法/API、引入版本、插件权限、已知行为和项目测试状态。
2. **官方变更监控**：每次准备开发前检查 Loon 官方文档、官方更新日志/App Store 版本记录及官方公告；发现新版本先建立变更条目，不自动把生产基线升级。
3. **差异审计**：逐项比较新旧文档/API/语法，区分新增、变更、废弃、修复和仅 UI/性能更新；不能从版本号猜功能。
4. **能力验证**：用最小隔离插件验证新语法/API，再做模拟测试、抓包回放、真机测试；记录设备、Loon build、iOS 版本和结果。
5. **兼容决策**：评估新能力收益、最低版本门槛、旧用户影响、权限要求、回滚方案；由项目维护者批准后才调整正式基线。
6. **样本回归**：把本批第三方插件作为参考案例，不复制应用专属域名、接口、字段或业务过滤逻辑。
7. **知识沉淀**：每轮把可复用模式、反例、测试用例和官方引用写入开发手册，并回读核验。
8. **上游追踪**：对 JS 上游 main 分支的变化记录 commit SHA/文件哈希和日期；发现更新先审查 diff，不直接自动覆盖本项目代码。

## 交给 Dot 的执行任务

- 先读取 `development/AGENTS.md`、`development/HANDOFF.md`、`development/LOON_DOT_PLAYBOOK.md`、`development/SOURCE_INDEX.md`。
- 读取本档案全部样本索引。
- 逐一访问上述 10 个 raw JS URL；确保不是只读 .plugin/TXT 配置。读取失败要逐项报告，不得声称完整读取。
- 每个 JS 先格式化/拆分模块（保留原始上游链接，不改写上游文件），输出模块地图、关键函数、参数流、请求/响应入口、数据结构、错误处理和副作用。
- 对贴吧 proto.js、猫眼 binary tunnel、淘宝/天猫编码协商、优酷/知乎面板和云控列为优先专项。
- 建立跨插件可复用技术卡：模式、代码证据、适用范围、风险、最小测试、真机验证状态。
- 核对官方 Loon 3.5.4 文档，重点研究 Plugin、Argument、Rewrite、Script、Script API、MitM、binary body、插件权限和脚本运行记录。
- 建立 3.5.4(1028) 兼容矩阵；同时为后续版本建立 changelog/diff 追踪流程。
- 先只研究、测试和写文档；不修改现有正式插件、不部署、不扩大 MitM、不改用户生产订阅。
- 任何新版本能力都先最小复现和真机验收，不允许直接推断兼容。
- 完成后将研究报告、测试和矩阵写入 GitHub，回读核验，并明确区分静态阅读、模拟、回放和真机验证。

## 状态

- 8 份用户提供配置已读取。
- 10 个上游 JS raw URL 本次均成功读取。
- 腾讯体育样本无 JS，按 Rewrite-only 案例处理。
- 本档案是来源/学习索引，不是第三方源码镜像。
- 逐模块源码审计：待 Dot 执行。
- Loon 3.5.4(1028) 真机兼容验收：待执行。

## 第一阶段实际交付（2026-12-22）

上方「待执行」是立项时的历史状态。现已交付[逐文件报告与完整读取证据](phase-1/README.md)、[兼容矩阵](../loon-compatibility/MATRIX.md)及[独立测试](../loon-compatibility/lab/RESULTS.md)。10 个指定上游 JS 已完整读取并逐字节比对。保护相关分支未分析或复现；真实第三方抓包回放和 iOS 真机均未执行。

## 补充样本：1688（2026-12-25）
- 杏九 xingjiu29；固定提交 `50a410bd1549c2e2439501349bdb026d5c4933e8`；27开关、19 Rule、4 Rewrite、1 Response Script、3 MitM项；[完整静态借鉴报告](1688-xingjiu-2026-12-25.md)。学习跨层组件图、预取、异步绑定、事件尾项字节数与正常业务保护；未经真机验证，不复制上游源码或宽网络规则。

## 补充样本：必胜客、瑞幸咖啡（2026-12-25）
- 杏九 xingjiu29 两份配置与JS均实际完整读取：[双样本研究](pizzahut-luckin-xingjiu-2026-12-25.md)。必胜客固定提交 `d34044709e0a280059394242dc45922b398ae0b2`；瑞幸固定提交 `fcff62e6edea3b6270e29bb0405710313a659b80`。未见旧专项研究，细粒度缓存、场景分派、兼容参数与业务保护纳入共同经验，禁迁移身份数据和加密分支。

## 补充样本：12款酒店、商超、票务、直播（2026-12-25）
- [逐款学习报告及固定来源/哈希](multi-app-12-2026-12-25.md)：Hilton、锦江荟、亚朵、华住会、麦当劳、沃尔玛、大众点评、山姆、大麦、3HK、飞猪、斗鱼。12配置与15实际引用JS完整读取；斗鱼Codeberg提交SHA查询超时，实际原文SHA256保留。可迁移方法及反例已入索引，未运行、未改正式插件。
