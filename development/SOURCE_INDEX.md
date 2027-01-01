# 源码、JS 与发布基线索引

初建 2026-12-12。权威 GitHub 源码基线 commit `7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e`，主服务器 Vercel 部署 `dpl_5UW4SpTc458aFmXYd9cC5nPdsG5K`。档案中链接固定 commit，完整源码/规则/开关/图标引用由 Git 历史长期保存，不在说明文档重复粘贴。未来每次变更追加新版本与对应 commit。下面为本次实际读取后的比较结果；UID 与 Git blob SHA 是不同标识体系，不直接比较。

## 主生产项目：18个文件
稳定域名 https://loon-sunsun.vercel.app/ 。实际对比所有8个正式插件及5个正式JS：4个插件完全一致，4个差别仅在 JS URL（GitHub raw vs Vercel），5个JS完全一致。不得直接把 GitHub plugin 覆盖到线上导致改用 raw；恢复生产时按此映射或已验证 Vercel 快照。

| 文件 | GitHub 基线 | 线上关系 / Vercel UID |
|---|---|---|
| [daysmatter.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/daysmatter.plugin) | `fb4beed543cdbaff73b5cf3d5a22976bcea6e7dd` | 完全相同；`884912409dc9be9fd7a3ef26900e9f461895f584` |
| [gamersky.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/gamersky.plugin) | `4035fcda7d44a1c9d47b28260e8bcc25905d2f6d` | 仅2处JS URL替换；`0e4948798865a9193550bdf39725e19db670918b` |
| [heybox.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/heybox.plugin) | `6b86bd3c2bcd0536aebb8f55303623ab6aa246cb` | 仅1处JS URL替换；`ee0f61d05faa7dbcb1418a1e13ed1b4b3f548e03` |
| [hupu.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/hupu.plugin) | `5d3e3f4e5738adef5f2e278a134d11195d9f4624` | 完全相同；`63d0aaedefb9288ac2e6a1ce6d917d28b8f9b6f0` |
| [ithome.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/ithome.plugin) | `b32aaf7204a600d8205b87dd8d3b56a00f0bac7c` | 完全相同；`60017d8e4c9d4c93694baf149b26bb866bcb2a9b` |
| [sunlogin.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/sunlogin.plugin) | `31ba2bbb12568fbae9bf84269461fa85afb0128f` | 完全相同；`1fe341f4a765af1b80c003f9a3b80050642fab0d` |
| [yinxiang.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/yinxiang.plugin) | `bd08a0f0dc14191a5a5777247bdd80a3e57888d3` | 仅1处JS URL替换；`90a2a47bffc12f9110e5f76c761318063de616f5` |
| [zhibo8.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/zhibo8.plugin) | `fc844fca1011e7829d2358cf764ff540522d5317` | 仅1处JS URL替换；`06b628c0c17da8ae3cb02f35b2a9da3efb70f5d8` |
| [gamersky.js](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/gamersky.js) | `00025b5e551bbbc978219ea08048b09db343c0e3` | 完全相同；`43f1a6d5c83fcf6cbe45c52a55cb559b2526b93a` |
| [heybox_store.js](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/heybox_store.js) | `95f08e2dd1f6a070cde0fb25a6f926e8beb99a92` | 完全相同；`d484ce679599cbe6b5a580569a96c8c7d92aa41e` |
| [hupu_nav_request.js](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/hupu_nav_request.js) | `714858f4327ff5613440ef73cb4e8d56d2ab98ac` | 完全相同；`9746ef2e2d444c0fff43984fc8b0872fcf94c65f` |
| [yinxiang_promo.js](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/yinxiang_promo.js) | `6e3687847019d474e253f1ffb8689d2055584f54` | 完全相同；`53bedb5e3e60a73d6452e58ba0790dc743ec3adf` |
| [zhibo8_compact.js](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/zhibo8_compact.js) | `e2e55e457269d0e2e2c3589809e57332b98973ce` | 完全相同；`37f575dfd3f85471ac26799971b48fd08a0ee843` |
| bilibili_manga_test.plugin | 基线根路径404；[线上源码归档](snapshots/2026-12-12/primary/bilibili_manga_test.plugin) | 200；00dd71ed6de4e5fa87c3871611d9aca545f97c9d |
| bilibili_manga_banner.js | 基线根路径404；[线上源码归档](snapshots/2026-12-12/primary/bilibili_manga_banner.js) | 200；bec382ce3060f43b395efb7edf3c0af7434d1a85 |
| index.html | 基线根路径404；[线上源码归档](snapshots/2026-12-12/primary/index.html) | 200；b060d6bc29cbae972c183961ec4ba81eb49a0984 |
| hupu-icon.jpg | 线上图标，未重复上传二进制 | 86a51dffb48c5644017e555fecbdcfe2b8ba4b17 |
| yinxiang-icon.png | 线上图标，未重复上传二进制 | 9790399358aef20b0f3fe680cc844a5886351690 |

### 生产版本重建映射（仅用于授权部署，不在本次执行）
游民星空、小黑盒、印象笔记、直播吧的正式线上引用分别为 https://loon-sunsun.vercel.app/gamersky.js、heybox_store.js、yinxiang_promo.js、zhibo8_compact.js；GitHub 对应位置是 https://raw.githubusercontent.com/zjsunsun1-eng/loon-/main/ 加同名JS。仅替换上述实际匹配位置可重建本次线上版本；其他规则、时间戳、开关完全一致。虎扑已使用主服务器 JS 版本参数，勿改。此映射已通过实际源代码逐行对比确认。

## 漫画独立项目（后续复核补充，A）
- 正式订阅 https://b-manga-clean.vercel.app/manga.plugin ，HTTP200，内容与 [仓库 manga.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/manga.plugin) 完全一致（blob 1f95229a71a24739b928f69bccaf22b2a327a2fd，24开关，12-11 18:17）。Vercel dpl_FSXaSLLjk7cPPsmUQ4NV81Ajubwr READY；manga.plugin UID 7ce1a726071d9a2d6af83bd4e26c422063ce2cc6，index.html UID 50f3fe4480499d82d4697cff5f88c9aaddc5b29f，manga-icon.png UID 6d2b3cd1376bcf8b5a03993b22ab9483834a77ae。
- 另一横幅测试 https://manga-banner-test.vercel.app/banner.plugin 与 banner.js，HTTP200，dpl_CMH18WKLizy97EKsVzP2q6Fr19GD READY。匹配 /twirp/card.v1.Card/GetCardMockBanner，code=0 且 data 是对象时置 {}；见 [plugin](snapshots/2026-12-12/manga-banner-test/banner.plugin) 和 [JS](snapshots/2026-12-12/manga-banner-test/banner.js)。主项目 Comic/Banner 则清 data 数组，两接口不同，不可混用。真机结果仍未找回。
- 图标及公开现有资源保留 URL/UID，不复制大文件或私有原始素材。现有项目/订阅不因档案而变更。

## 历史测试源码
GitHub 已有 [虎扑图片实验 plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/test/hupu-image-size.plugin) 和 [JS V2](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/test/hupu-image-size.js)。后续轮次若未保存源码则标缺失，不能自行伪造旧文件。历史提交索引参见 GIT_HISTORY.md，各独立插件文件保存真实技术过程。原始 HAR、IPA、图片截图不上传。

### 本次进一步恢复的 Vercel 历史代码
[虎扑会员七轮源码](plugins/hupu-vip-test-history.md)：7部署/8份文件；[搜索、专区、视频导航源码](plugins/hupu-navigation-test-history.md)：7部署/10份文件；[图片布局源码](plugins/hupu-image-test-history.md)：5部署/10份文件。合计19次历史部署、28份实际源码（包含各次重复版本，非28个不同脚本），全部记录部署 ID、文件 UID 和原始文本；没有读取失败的文件。原始测试结果按 hupu.md 的证据等级理解。

## 2026-12-21 06:01 北京｜微博净化 05:55 版补档（不部署）

微博净化：正式地址不变，源码基线 `54c2957a6307dfee53208f156ac0c36bfd0850dd`，现行 3 个运行文件和旧插件、合成测试共 8 个精确字节副本，详见[源码清单](snapshots/2026-12-21/weibo-cleanup-0555/MANIFEST.json)与 [微博净化接手与回滚](snapshots/2026-12-21/weibo-cleanup-0555/README.md)。


## 第三方技术研究

- [优酷去广告（杏九）](third-party-research/youku-ad-cleaner-xingjiu.md)：用户提供配置并读取上游公开 JS；初步研究多层过滤、细粒度独立开关、远程设置面板、云控接管及多运行环境适配层。仅技术摘要归档；上游未见明确许可证，未复制完整第三方源码。Dot 后续逐模块审计与隔离测试，不改正式插件。

## 第三方插件研究资料集

- [第一批插件目录与 Dot 学习任务](third-party-research/first-batch-plugin-catalog.md)：星巴克、优酷、天猫、腾讯体育、猫眼、贴吧 Lite、淘宝、知乎；10 个 JS 上游入口已逐一读取确认，Dot 待逐模块审计。项目开发基线为 Loon 3.5.4(1028)，后续版本需按官方变更记录与最小真机验证流程更新。

## 2026-12-22 · 第三方样本研究证据

- [原始入口与逐文件报告](third-party-research/phase-1/README.md)、[固定提交、Git blob 与字节指纹](third-party-research/phase-1/SOURCE_PROVENANCE.json)。
- [Loon 开发兼容矩阵](loon-compatibility/MATRIX.md)、[原创隔离测试资产](loon-compatibility/lab/README.md)。公开仓库不复制第三方源码；测试资产不进入正式订阅。

- 2026-12-22 续研原创实验：[说明](loon-compatibility/lab/surface-filter/README.md)、[模型](loon-compatibility/lab/surface-filter/surface-model.mjs)、[测试](loon-compatibility/lab/surface-filter/surface-model.test.mjs)。无外部源码、HAR 或正式组件；原始第三方来源仍见第一阶段清单。

- Loon 第三阶段：[原创离线对照代码](loon-practice/phase-3/compare.py)、[脱敏运行日志](loon-practice/phase-3/REPLAY_RESULTS.json)、[报告](loon-practice/phase-3/README.md)、[开发前清单](loon-compatibility/PREFLIGHT.md)。稳定源码仍以 08:27 冻结清单为准；真实原始抓包保留在授权私库，不进入本仓。

- 微博第四阶段：[提取器](loon-practice/phase-4/extract.py)、[对照](loon-practice/phase-4/compare.cjs)、[脱敏日志](loon-practice/phase-4/REPLAY_RESULTS.json)。冻结合规源脚本，原始 HAR 不入库。

- 2026-12-22 第五阶段：[当前各插件 GitHub blob 和线上只读哈希](loon-practice/phase-5/PROJECTS.json)、[独立测试代码](loon-practice/phase-5/cross-lab.test.cjs)、[真实回放计数](loon-practice/phase-5/RESULTS.json)。原始 HAR 不入库。

- 第六阶段：[小黑盒独立 jq、脚本性能与脱敏日志](loon-practice/phase-6/README.md)；正式配置与独立候选分开。

- 第七阶段：[游民星空冻结源码与线上 SHA](loon-practice/phase-7/README.md)、[代码](loon-practice/phase-7/guard.cjs)、[脱敏回放](loon-practice/phase-7/RESULTS.json)。正式文件未改。

- [性能回归工具、实包摘要与规范](loon-practice/phase-15/README.md)只在 development；[P16 合成实战](loon-practice/phase-16/START.md)不进入正式发布。

第十七阶段 [设置实验索引](loon-practice/phase-17/README.md) 仅在 development：原生 Generic 预览、配置核心、Node 快照及独立测试，不属于生产插件。

第十八阶段 [参数及恢复组件索引](loon-practice/phase-18/README.md)，包含独立盲测与真实 Linux 子进程记录，全部研究目录，未接入正式插件。

第十九阶段 [源码与测试索引](loon-practice/phase-19/README.md)，自有 wire、文本转换、Node 宿主压缩与合成混合层，隔离适用边界，未改正式插件。

第二十阶段 [源码与测试索引](loon-practice/phase-20/README.md)：生命周期、单写者关联、Node 缓存与 mock bridge，独立隔离代码不接入正式插件。

第二十一阶段 [流式边界、帧处理及混合组件索引](loon-practice/phase-21/README.md)，完整事务实验而非Loon流式API。第二阶段相邻续研 [原始报告](https://github.com/zjsunsun1-eng/loon-/blob/1b0d3d1d2eece93ad4a19447accc84a19b210a29/development/loon-compatibility/lab/surface-filter/README.md)，原文未标正式阶段号，[时序证据](loon-practice/phase-21/PHASE-2-ARCHIVE.md)。

第二十二阶段 [结构差分、HAR合成提取/投影、故障诊断及最小候选索引](loon-practice/phase-22/README.md)，历史固定源[清单](loon-practice/phase-22/HISTORICAL.md)，不更新正式源码。

第二十三阶段 [诊断、审计与最小复现组件](loon-practice/phase-23/README.md)，严格匿名合成输入；不执行实际插件切换；归约非全局因果证明。

第二十四阶段 [版本资产、证据链及只读公开地址清单](loon-practice/phase-24/README.md)，实验文件限定development，不改变正式发布。


第二十五阶段 [规则语言组件及实际测试](loon-practice/phase-25/README.md)；[正式规则静态索引](loon-practice/phase-25/FORMAL-SURVEY.md)，固定10份配置，不执行输入正则、JS或jq。不修改正式源码。


第二十六阶段 [原创内容保护、jq与系统实验](loon-practice/phase-26/README.md)、[冻结十插件审计与历史展示证据](loon-practice/phase-26/FORMAL-JQ-SURVEY.md)。无新增原始HAR、未执行正式jq；仅研究文件。


第二十七阶段 [HTTP信封、loopback双跳与优化实验](loon-practice/phase-27/README.md)、[官方规范及历史证据](loon-practice/phase-27/FORMAL-HTTP-POLICY.md)，独立原始测试结果及失败版本；未部署，未读新实包。


第二十八阶段 [内存与预算源码、冻结门槛、真实双跳日志/失败、独立验收索引](loon-practice/phase-28/README.md)，未替换默认、未执行原始私有HAR/生产/真机。


第二十九阶段 [自有社区协议、冻结独立样本、内容/校验器/版本/HTTP/观测源码及记录](loon-practice/phase-29/README.md)，[实际测试源SHA256](loon-practice/phase-29/BUILD-MANIFEST.json)。严格预算失败保留，未部署。


第三十阶段 [三类合成陌生工程毕业报告](loon-practice/phase-30/README.md)、[公开合同、封存先后](loon-practice/phase-30/PRE-FLIGHT-GATES.md)、[实际代码SHA256](loon-practice/phase-30/BUILD-MANIFEST.json)、[独立完整日志](loon-practice/phase-30/GRADUATE-BLIND.log) 与能力地图、SOP。初次失败和修复均保留，未部署及未读取真实私有HAR。

### 2026-12-22 虎扑第三方源码专项对照（只读维护）
- [Cloinhc 虎扑 vs 自研完整对比](third-party-research/hupu-cloinhc-2026-12-22/README.md)：锁定双方源码及线上资产；20 个独立合成场景断言通过，未新增原始 HAR 回放、Loon 引擎或 iPhone 验证。保留自研、禁止叠加；优先关注推荐直接接口及赛事逐项过滤证据，湿乎乎放行和所有既有真机待办保留。无正式插件、MitM、Vercel 部署或设置变更。

- 2026-12-22 16:12 微博快捷评论框第四种精确文案：[源码、抓包脱敏记录与回滚](snapshots/2026-12-22/weibo-cleanup-1612/README.md)、[线上30资源逐项回读](snapshots/2026-12-22/weibo-cleanup-1612/DEPLOYMENT-READBACK.json)。13:09 上传抓包130条，实际首页字段路径定位；23项 jq 合成回归，未做全响应 HAR 回放及真机。

- 2026-12-22 16:16 微博快捷评论框文案无关结构识别：[源码、真机反馈、28项 jq 回归及回滚](snapshots/2026-12-22/weibo-cleanup-1616/README.md)、[30资产发布回读](snapshots/2026-12-22/weibo-cleanup-1616/DEPLOYMENT-READBACK.json)。同13:09抓包直接定位「爱评论的人运气不会差」；仅关闭已知 feed/status type0 专用显示开关，正常功能及其他插件不动。

- 2026-12-22 16:40 微博首页活动推广标签整项过滤：[脱敏结构证据、34项合成测试及回滚](snapshots/2026-12-22/weibo-cleanup-1640/README.md)、[30资源线上核验](snapshots/2026-12-22/weibo-cleanup-1640/DEPLOYMENT-READBACK.json)。16:37:19抓包340交换，四个独立目标；按结构非文案，新增独立默认开启开关，原规则/JS保持。真机待验。

- 2026-12-22 18:03 微博推荐流底部整块标签去除：[源码、真实当前/原始HAR回放及失败教训](snapshots/2026-12-22/weibo-cleanup-1803/README.md)、[线上30资源回读](snapshots/2026-12-22/weibo-cleanup-1803/DEPLOYMENT-READBACK.json)。17:57:39抓包521交换，12/12真实响应jq回放、88项合成测试；移除专用tag_struct容器，保留原开关键/default、其他代码及MitM，待真机验证。

- 2026-12-22 18:10 微博我页AI伴聊整卡删除：[源码、32真实回放/55合成、独立开关与回滚](snapshots/2026-12-22/weibo-profile-1810/README.md)，[线上30资源核对](snapshots/2026-12-22/weibo-profile-1810/DEPLOYMENT-READBACK.json)。18:07:43私包32交换；MitM、旧开关、其他28线上文件原样，真机待验。

- 2026-12-22 18:20 微博详情AI观点投票与搜索相关搜索整栏：[真实16响应回放、78合成、源码、回滚](snapshots/2026-12-22/weibo-cleanup-1820/README.md)，[线上30资源回读](snapshots/2026-12-22/weibo-cleanup-1820/DEPLOYMENT-READBACK.json)。18:18:17抓包282交换；两个独立默认开关，保留普通投票和正常搜索结果，真机待验。

- 2026-12-22 18:35 微博综合搜索头部全部指定模块：[8响应实包回放、223合成、源码和回滚](snapshots/2026-12-22/weibo-search-1835/README.md)，[线上30资源回读](snapshots/2026-12-22/weibo-search-1835/DEPLOYMENT-READBACK.json)。18:27:17私包109交换，主导航/普通结果/其它tab/原开关保护，真机待验。

- 2026-12-22 18:52 微博搜索广告、实时讨论底部条及抽奖公示：[80实包开关组合、152合成、源码及回滚](snapshots/2026-12-22/weibo-search-1852/README.md)，[线上30资源回读](snapshots/2026-12-22/weibo-search-1852/DEPLOYMENT-READBACK.json)。18:47:33抓包264交换，首页顶部实时tab、正文视频链接及分页保留，真机待验。

## 2026-12-22 19:18 北京｜微博话题综合搜索残留处理
[候选源码、回滚、测试与实包证据](snapshots/2026-12-22/weibo-search-1918/README.md)。19:14:04真实HAR回放80组，合成103项，待上线读回/真机确认。仅两条既有规则，开关与MitM不变。

已上线：dpl_2hkZ3vTyjGR4ArHvxrfqXAzAJJMv READY，正式URL无参数回读 SHA256 3004d4c982a28159742f7db5a09080e6809499b5ba1f40e00e1a2c3a9df9a34f，30/30资源，29不变。源码 dcf72205cea15195fbff40f45759e8a5eb169d4c，回滚 dpl_9TdFUEDqT5cVFPnFqchZVz4kQSLy。iPhone待验。[部署证据](snapshots/2026-12-22/weibo-search-1918/DEPLOYMENT-READBACK.json)


## 2026-12-22 19:44 北京｜印象笔记顶部促销入口
[源码、证据、63组合成与回滚](snapshots/2026-12-22/yinxiang-topbar-1944/README.md)，[线上30资源回读](snapshots/2026-12-22/yinxiang-topbar-1944/DEPLOYMENT-READBACK.json)。19:33:03/19:41:26实包共418交换确认3份展示配置，实际CDN图像视觉匹配；匿名公开配置jq回放保护175字段、仅2展示字段置空。原开关/JS/MitM不变。生产部署 dpl_42vx1J1ZkVdY9aqoA14QZVkPH7ut，目标SHA256 9bb4b72c4c443259a0cb1368e33cd7a58227435a43bb9d9da559bd12f81b580b。待正常运行MitM及真机确认；底部智能推荐未找到专用展示开关，不修改权益或图谱真实功能。


## 2026-12-22 20:39 北京｜印象笔记常态 MitM 精确补充
用户20:37:46同意仅新增 `config.app.yinxiang.com`。19:51:09 HAR证实旧规则清空2个展示字段，175字段不变；用户实际抓包开/关对照支持普通模式未正常解密。只改插件日期及一个域名；原两开关、jq、JS、其他29资源完整保留。63组离线、公开配置回放及30/30线上匿名字节回读通过。部署 dpl_HVSFZAso1kisc8QR8DxSRJMuib2f，源 a6932ccdc011051ef5fcd981937498bc3cd14718，SHA256 99cddfd8f4532fa4cf8ce6e46b024f79d6bdf54dc795189e1ea7b24ee2e91db9，原版19:44可按目标文件回滚。关闭抓包真机验证待用户确认，底部智能推荐仍无安全证据。
[源码和证据](snapshots/2026-12-22/yinxiang-mitm-2039/README.md) · [部署回读](snapshots/2026-12-22/yinxiang-mitm-2039/DEPLOYMENT-READBACK.json)


## 2026-12-22 21:50 北京｜微博详情与推荐流四项净化
[研发、测试与回滚](snapshots/2026-12-22/weibo-detail-2150/README.md)。21:32:12、21:39:15两份实包，共1591网络记录。定位相关评论228/143组及10条supp评论、推荐关注4/143/30组、汇川内层222广告、首页comment_summary。保留旧开关及MitM；新增两独立默认开关，已有关注/广告沿原开关；真实原始/当前回放无正常内容差异。最终严格补充ad_from_comment===true，31个真实标志均符合，11组末版JS与15组jq合成测试通过。Loon真机待验。

已上线：dpl_2MK3XC1G3rnHxiph2ytcmaiSWatj READY；31/31线上资源字节回读，29旧资源完全不变、只更新微博主插件和新增独立版本JS，带版本参数实读一致。原19:18回滚保留；iPhone真机待验。

## 2026-12-23 06:16 北京｜奇游加速器净化初版（候选待生产回读）
5个默认开关，06:08实际HAR 166交换，602实包断言/672合成通过；保护登录、会员、加速及游戏数据。热游推荐与热门榜共用接口、常用工具本地客服待真机。详情、回滚、源码见 [奇游加速器净化](plugins/qiyou.md)。

## 2026-12-23 06:20 北京｜奇游加速器净化已发布（待真机）
- 源码 commit `2d99eaf42aa54aa41765d433a119ef277b74f08c`，订阅 https://loon-sunsun.vercel.app/qiyou.plugin，SHA256 `4479b637d6d8689bc8d10c73b17814c3c216296be7abe727e6ee25c28eec866e`，4564字节。
- Vercel生产 `dpl_qsjWbXqYZjsHfgyDePQja24kDgUK` READY、主域32资源逐一HTTP 200及SHA匹配，31旧资源字节全不变，仅新增 qiyou.plugin。旧部署 `dpl_2MK3XC1G3rnHxiph2ytcmaiSWatj` 保留，回滚优先删除本新插件或关闭对应开关，不影响既有项目。
- 06:08上传HAR已读取，602实包断言与672合成断言通过。默认开启五项；热游推荐与热门榜共用请求，可能同时清空热门榜；个人中心客服可能由本地硬编码，待真机，禁止宣称完全成功。无客户端会员/加速/登录修改。


## 2026-12-23 06:50 北京｜虎扑圣诞大战活动栏目
06:47 HAR 140交换/49虎扑JSON，导航完整响应38项，精确 gamexmas/圣诞大战整项删除后37，余项不变。独立默认开关 `home_christmas_tab`，旧40开关、49规则、JS、MITM不变；66组合及反例通过，真机待验。[复验与回滚](snapshots/2026-12-23/hupu-christmas-0650/README.md)。


### 2026-12-23 06:52 北京｜虎扑圣诞大战净化已上线
- 源码 `11cc2c68dcb58cc7b9a5696502758a2c4eb7806a`，正式 Vercel `dpl_VsfSMmRdxyH5ACsrSX7jx4nuQda8` READY；原订阅 https://loon-sunsun.vercel.app/hupu.plugin HTTP200、21671字节、SHA256 `1b31c4ebbbeb90556851bbd29b0ac343d12d9a4a228478513b95ef462d8d1833`。32资源逐一实读，31旧资源完全不变，仅虎扑插件更新；原图标及JS保留。41开关/50 Rewrite，新增开关默认开。旧部署 `dpl_qsjWbXqYZjsHfgyDePQja24kDgUK`，其他插件后续变化时不可整体回滚，关独立开关或仅恢复虎扑文件。原HAR回放 38→37，66合成断言、38冲突检测单测；尚未真机验证。私有收件两次短Linux作业，一次403后修复成功；Loon主源提交0 Actions，GPT Translate未改。


## 2026-12-23 06:59 北京｜虎扑兼容测试版转正
用户确认昨日测试体验尚可并授权；完整合并42开关、50原Rewrite、2脚本，今日圣诞大战保留，独立推荐r3字节不变。见 [转正与回滚](snapshots/2026-12-23/hupu-promote-0659/README.md)，合并版真机待验。


### 2026-12-23 07:01 北京｜虎扑0.2.0正式转正已完成
源码 7f86b1ed7a37d965e71bac443691e14ddd03d0b7；正式部署 `dpl_CbGEpFtxFmjWuUQGAtxPmHFFTKGK` READY，原订阅 https://loon-sunsun.vercel.app/hupu.plugin、固定版号 JS、图标及全部33资源HTTP200逐个正文哈希回读，31旧资源完全不变，仅更新虎扑plugin并新增原样r3 JS。正式plugin SHA256 7eaf467c93f7fc277242a0df696389277c384ea1b977c625cd3d43ef0a820e8b；JS SHA256 5d2e3d847c7f6e72e41e4d0f8e2be8bc7405768f4d5ffedac339cfabc7bfc160。旧06:52部署 dpl_VsfSMmRdxyH5ACsrSX7jx4nuQda8 与昨日测试 dpl_GCwW7EgcXt7FGS3goTk1ukt51U8V 均保留。无新HAR、实际用户测试反馈适用于昨日版本，合并版待真机；关闭独立测试订阅，更新原正式订阅。回滚关独立开关或恢复旧虎扑plugin单文件，不回滚其他插件。0 Actions。

## 2026-12-23 13:30 微博最新微博同步净化（独立线上测试，未转正）
- [候选/基线/工具/回放证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-latest-1330)；[测试订阅](https://loon-weibo-detail-test.vercel.app/weibo-latest-1330.plugin)。
- 上传13:29:51，282请求；四条原推荐专用规则扩展精准最新接口，80单规则+10链式实包、168离线断言通过。最新3广告+12荐读+6组标签清理，75正常状态保留；快捷评论未知类型不扩判，热评实样未出现，待真机。旧测试资源保留，正式21:50字节不变；禁叠加，关闭测试恢复正式，未批准不转正。

## 2026-12-23 13:46 微博正式发布（13:49 线上验收）
- 用户明确要求普通净化直接发布正式版、异常回滚；最新政策见 [RELEASE-AND-ROLLBACK](https://github.com/zjsunsun1-eng/loon-/blob/main/RELEASE-AND-ROLLBACK.md)。13:30候选已转正，原[正式订阅](https://loon-sunsun.vercel.app/weibo-profile-compat.plugin)不变。
- [正式源码、旧版备份与33项线上回读](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-promote-1346)；正式 dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe READY，前部署 dpl_CbGEpFtxFmjWuUQGAtxPmHFFTKGK；32非目标资源不变，168离线断言再次通过；13:29:51上传的90项实包回放沿用（规则完全相同）。真机待使用反馈，不再阻塞普通发布，未知快捷评论与热评实样缺口保留。旧测试仅历史，禁叠加；回滚单文件优先。

## 2026-12-23 13:52 微博最新流快捷评论框结构变体正式修复
- 13:51截图确认快捷评论框残留。13:29:51上传282请求，最新75处缺失 comment_guide_type 而具有启用/非空提示/扩展结构（截图同提示11处）；原默认开关复用、两接口互斥、30项实包/104项合成断言通过、其他类型保留。29开关、22 Rewrite、2 Script、1 MitM。原订阅不变，[源码、证据、回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-comment-guide-1352)；dpl_Ft4s1agyufxLJpJXryeBUk3vp1yK READY，32其他源UID稳定、目标和两个脚本在线字节一致；回滚dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe。真机修复后待使用反馈。

- 2026-12-23 20:07：菜鸟净化首次正式发布，Gemini 交付 commit 463cfaa77ab7849618638601bc7246c45259bffe；18:43上传原始 HAR 26,527,149字节、兼容索引48f541fba014ee783f0118126ab2a3362fb4973d。沿用其9/9 jq离线验收，不复跑；正式仅追加Apple CDN 512×512图标和19:57元数据，5开关/6 Rewrite/0 Script/2精确MitM不改。正式订阅 https://loon-sunsun.vercel.app/cainiao.plugin；预览 dpl_6WZnCpUs83FZGabdb7e7R7mfFS4G、正式 dpl_7CT5ANCCwZFeKwFh4YNTRvzCv5T2 均READY/HTTP200且全文一致，主域名指向正式，34资源仅新增cainiao.plugin，原33 UID完全不变。Git blob 7a3d0210d6eabff5d85a6d6531e5f91ec0154ac4、SHA-256 eb6a2d0ba5506cdb8cf6fa581aa306ab9f0179bd511489c4f0617d1af65d3574；首次发布，回滚优先用户停用菜鸟或单文件恢复（无旧菜鸟文件），旧生产 dpl_Ft4s1agyufxLJpJXryeBUk3vp1yK 备份；真机待使用反馈，不重复专项验证。证据 development/snapshots/2026-12-23/cainiao-release/evidence.json。

- 2026-12-23 20:45：菜鸟净化正式更新（插件20:30），Gemini 交接 `35ab06f4d85b8427ca6db586b0e0af5b9d651286`，使用其20:15上传抓包（18,911,627字节，兼容索引 `668b160209c994a658953886e1ed9a0a780ce32f`），沿用14/14 jq离线验收，不重复；恢复原图标，净化规则原样。12开关/14 Rewrite/0 Script/2精确MitM；开屏及我的页面推广默认净化。正式订阅 https://loon-sunsun.vercel.app/cainiao.plugin；预览 `dpl_GqQsXe8wAmY49M2v81W2Y9tGQuhm`、正式 `dpl_9A9XVzgAJ4zcqiw7hRuSzRXZKsmV` 均READY/HTTP200且全文一致，稳定域名指向正式，34资源中仅菜鸟UID变化。回滚旧20:07正式部署 `dpl_7CT5ANCCwZFeKwFh4YNTRvzCv5T2` 或单文件恢复 `5c3d7dbdee37b7039fc955486ad4466485bb5887`。真机冷启动与我的页待用户使用验证。


## 2026-12-24 09:45 菜鸟热启动防闪白（正式可关闭优化，待真机）
- 09:36上传实包4,584,226字节、247请求，直接私密附件回读SHA一致；09:35:22与09:35:38二次开屏同一精确POST路径、pit=553、SplashRTB、requestMode=2、无已缓存广告，返回HTTP200完全一致的空result，网络耗时857/818ms。另4次mode1已有禁开屏标记，原样保留。未捕获个人页精确CDN脚本请求。网络延迟是可验证的优化点，不能仅凭HAR认定原生白屏唯一根因。
- 新增默认开关 cainiao_warm_start_fast 与版本固定请求JS；仅原开屏净化与新开关同时开启、完整已知表单/模式2/无缓存广告形态匹配时本地返回原实包相同空广告成功结构；其余请求原样放行，原14开关、20 Rewrite和3 MitM全部不变。新增1 Script，未扩大MITM，不记录/传输HAR数据与凭证。原模式1和其他广告位置保留。
- 547项本地断言；247实包请求完整回放仅2命中且与实际响应结构一致，245放行；未知/异常/模式1/不同广告位与域名均放行；真机待反馈。关闭「热启动防闪白」即完整恢复上一版行为，不必停用其他净化。[证据与测试](development/snapshots/2026-12-24/cainiao-warm-start/evidence.json)。主域名稳定订阅不变；预览 dpl_Him45At4tog5caSbyPiz2PdvVcg7、生产 dpl_4WsvNyYcY5ELrQAsfKxo9uJSnn6N READY、两目标HTTP200正文一致、35资源仅菜鸟plugin及新JS变化，原33非目标UID不变。旧生产 dpl_2AaEUbGwbE723nH5LhEkUboJGy1w 和单文件备份保留。未触发Actions。


## 2026-12-24 09:58 菜鸟热启动实验真机失败，已恢复原正式版
- 用户09:56确认热启动仍闪白，重装无改善；09:57:56正确新实包（1,774,819字节，140请求，09:49:51–09:50:14）。模式2本地响应真实命中两次30/83ms，返回空广告200；但模式1四次真实执行请求脚本后 modifiedRequest=true、HAR请求头缺 Content-Type，响应HTTP415；09:36旧版同模式四次200并带禁止开屏标记。离线VM中 $done({}) 未能复现Loon实际传输层问题。故不再默认或保留实验规则于正式插件，不伪称解决白屏。
- 正式恢复22:03真机已验插件字节，14开关/20 Rewrite/0 Script/3 MitM；Vercel已重新提升原READY部署 dpl_2AaEUbGwbE723nH5LhEkUboJGy1w，稳定URL HTTP200全文一致。仅撤回新插件和依赖，33非目标资源均为旧部署同UID；保留失败候选代码、回读证据和历史版本，不重新部署其他内容。源代码恢复上一版，失败案例保留 [warm-start-device-failure.json](https://github.com/zjsunsun1-eng/loon-/blob/main/development/snapshots/2026-12-24/cainiao-warm-start/warm-start-device-failure.json)。下一步只做关闭整个插件的同场景真机对照，避免反复改变已成功净化；若关闭仍闪，优先判断APP原生过渡，不能根据HAR冒称因果已定位。


## 2026-12-24 10:04 菜鸟热启动 V2（用户要求继续，正式可关闭实验）
- 复核09:36与09:57两份真实抓包共387条。两份的主开屏mode1共8次，Content-Length 14,443–14,898；二次mode2共4次10,374–10,571。同一接口、方法、pit与其他静态头不能区分模式；Content-Length只是预筛选，不是语义判断。Loon官方文档明确不支持请求Body作if条件。新增限制当前App 8.11.1207、pit553、表单Content-Type及10300–10599字节范围；只有进入候选才解析正文精确核实mode2、无缓存、已知结构，匹配才返回真实空广告结构；未知正文显式返回原请求headers，保留原body，避免V1 $done({}) 的实机丢头问题。主模式8次在规则层全部排除，不进入脚本。
- 41断言、387次真实回放仅4候选命中且响应结构与原实包一致；383不触发脚本、8主开屏直接放行。独立开关「热启动防闪白」默认开启，旧14开关、20 Rewrite、3 MitM、原先净化功能不变。白屏成因及真机是否彻底改善待确认；体积变体超范围保持服务器原路径。若还有白屏，不反复无证据部署，先关闭整个插件单变量对照。V2前版本旧22:03可恢复。
- 预览 dpl_8tfFSMrNzANcZPSsi1HA8K5hedYB、正式 dpl_AyuGL7xKkVq4UYjQYdKvV8UP6m1Z READY；稳定地址两目标HTTP200全文一致，35资源仅菜鸟plugin和新版本固定JS变化，其他33 UID不变；[证据](https://github.com/zjsunsun1-eng/loon-/blob/main/development/snapshots/2026-12-24/cainiao-warm-r2/evidence.json)，未触发Actions。

## 2026-12-24 11:23 菜鸟热启动原生禁止展示 V3（正式可关闭实验，未真机验收）
- 11:18:49用户上传关闭插件实包 `1421_1798081972021.har`，244请求，11:12:53–11:14:52，SHA256 `cefa7f1a61bf23d25caef2bcdec8346ab009f98c072c5d98ca40c43075f1a1bc`。主开屏11:14:43原生缓存控制行与字符串false禁止标记分开；旧规则虽会改为true却删掉缓存控制行。11:14:51六个FlyAd候选无禁止标记，旧规则输出空列表。2351双开屏热、冷及总开关本已字符串false，realtimeRequestTimeout=1500，不改配置或超时。请求携带9/10缓存广告ID及1缓存素材ID，原生失效列表为空；无可靠失效ID类型验证，不自行填充或清除缓存。
- V3 复用 cainiao_warm_start_fast 默认开关：仅精确show.cn/1.0成功响应pit553，保留原生invalid_preloaded_ads、cachedControlDtoList、invalidCachedAdIds字段及内容，已有forbidSplashAdInfo只改字符串true，明确广告去掉；纯已识别开屏候选响应缺标志时按实包原生禁止控制结构合成一条无素材无追踪的禁止记录，动态使用本次时间戳，未知混合结构不添加，天然空响应保留。旧开屏规则互斥作为关闭开关路径；V2请求Script彻底移除，原请求正文、Content-Type、MitM及其他净化规则不变。15开关、21 Rewrite（互斥增加1）、0 Script、3 MitM。
- 两份旧+新共631请求范围回放，18条精确开屏响应、153断言通过：六广告变一禁止记录、原缓存行+禁止行两条保留，空响应不动，2351及未知业务/类型、所有原非热启动规则与默认值一致。未验证Loon客户端是否实际接受合成标记或消除白屏；不将离线通过等同真机修复。
- 正式 `dpl_4GwHRFJNcn23ey4H69Dr17ZPaykA` READY、稳定订阅原址HTTP200，35资源百分百SHA1/长度回读匹配，其余34个线上字节未改（内部源树额外src前缀但公开URL均正常）。旧V2部署 dpl_AyuGL7xKkVq4UYjQYdKvV8UP6m1Z、旧22:03版本 dpl_2AaEUbGwbE723nH5LhEkUboJGy1w、上一插件独立备份及请求JS历史均保留。关闭「热启动防闪白」即可恢复原开屏净化，不必关整个插件；若仍闪白，先停止实验，按真机对照确定是否App原生过渡。无GitHub Actions触发。证据、工具、回滚文件：`development/snapshots/2026-12-24/cainiao-native-r3/`。

## 2026-12-24 12:13 菜鸟热启动 V4（开屏 SDK 原生控制，单变量）
- 12:11用户真机确认V3仍闪白，12:12上传1422，实际回读5,349,082字节/72请求，SHA256 45683f3a1b0070cd6a947f8dd54d573ece0f6195b38cb0cc6f688e81b5ef063a；两次主开屏保留缓存控制与forbid=true，一次936ms只保留forbid=true，无FlyAd或415。另两GET为1028非开屏。V3真实响应层生效，但页面闪白未解决。
- 对照Cloinhc虎扑原生广告状态及SDK层设计（不复制第三方代码、-41或全局域名拦截）。新实证：mshow.cn 的1827→553六组ExtPidRule，一组NEVER及三false，五组ALWAYS/实时竞价、四组直连、两组预加载仍开启。仅新增精确响应jq，复用原生NEVER、三个false，保留非553、竞价ID、2351、2719、所有其他字段和原有V3。新独立默认开关 cainiao_splash_sdk_block，关即恢复V3；原有15开关、21 Rewrite、0 Script、3 MitM完全不变；新16/22/0/3。不动请求、Content-Type、缓存ID、频控或业务。
- 四份实包703请求，36 mshow成功响应，11配置/55组修改，795断言。本轮另离线确认精确show.cn+POST+nbnetflow-pit=553仅17请求（4次历史415），10个非目标GET保留；对比保留禁止记录、只保留缓存行、固定空列表，后者会丢真实动态控制，故不同时发布mock或频控实验。2351疲劳参数单位/客户端行为缺证。V4真机待测，不保证去闪白。
- 正式 `dpl_GaGuzbmJnux9aFwXMThmmd8JPQNW` READY；稳定订阅200，35线上文件逐一和期望字节一致、其余34不变。源码SHA256 aa0b777389a51e1d11b2c81b82bdaeb0ea761b6e8e5317e87b486e6112343489，Git blob 37e4160d682ec151d40a9f28b88bb038b2cb29ad；回滚V3 `dpl_4GwHRFJNcn23ey4H69Dr17ZPaykA` 或关闭新增开关。归档 development/snapshots/2026-12-24/cainiao-sdk-r4/。不触发Actions；未上传原HAR。

## 2026-12-24 12:45 菜鸟净化 V5 单变量
12:43用户反馈V4仍闪白。保留V4 SDK控制、原生forbid=true、原始缓存行、其他规则与开关，新增默认开启“开屏候选清空不补记录（实验V5）”。只取消V3对纯广告候选响应的合成禁止行，原有原生禁止行照旧，不伪造cache ID，不改请求、MitM、频控及正常业务。关闭新增开关精确恢复V4。
实包：09:36、09:57、11:18和12:12四包703请求、167断言。11:18 1421原始index5 6条广告，V4→1条合成禁止，V5→0条；index64原生cache+forbid仍2条且缓存内容一致。12:12的1422响应已经过V3改写，不能把记录来源误判为服务器原生；对其回放保持现有控制行。未断言真机闪白解决。V4源码备份previous.plugin；本次17开关/23 Rewrite/0 Script/3 MitM。未引入请求拦截或统一mock。若真机无改善，再单独评估精准即时响应（需保留动态控制的风险）或原生容器限制，频控单位无证不猜。
正式部署 dpl_FRe9qMWrCi4ioaxt836HqysJCHiW READY；35资源线上HTTP逐一对应字节一致，其余34不变。SHA256 b677c57b0b4ece2cc42c1caf5ad0216eb3e433fbd15a9d3f53ac8c9a4d0f2a13，Git blob ac5197a288644f80cb5a8ca054daae8a84939692。回滚 dpl_GaGuzbmJnux9aFwXMThmmd8JPQNW。测试、证据、回滚 development/snapshots/2026-12-24/cainiao-no-marker-r5/。无原始HAR上传，不触发Actions。

## 2026-12-24 12:56 菜鸟净化 V6 即时空响应单变量
12:53用户反馈V5仍闪白；1423_1798087925911.har（12:53上传，4,351,002字节，91请求，SHA256 098dcbe0ffa5fea15a4d925f9b3106d9e6057f37bce9f4f62d723daf73186102）确认两次1827配置全6组NEVER/false，553 POST index37/47/85耗时268/144/515ms、结果2/0/2，无实际广告，2个控制行仍有原生cache+forbid=true；GET 1028不属开屏。V5真实空响应已经生效。
V6新增默认开关“开屏即时空响应（实验V6）”；原生Rewrite response.body.mock，根据Loon官方 https://nsloon.app/docs/Rewrite/rewrite_v2/ 在请求上游前生成，精确URL、POST及大小写不敏感请求头nbnetflow-pit=553；仅总开屏、热启动及V6均开启命中。采用1423 index47真实空响应完整JSON封装和HTTP200、Cache-Control no-cache；不使用请求脚本、请求体或Content-Type修改，其他请求及原V5规则不变。无法取得上游动态缓存控制，这是可关闭的单变量诊断：关闭V6即时恢复V5。注意并不证明客户端白屏由网络等待引起，真机尚待反馈。若仍闪白且抓包确认mock即时返回，优先认定本地容器/渲染边界的可能性，避免继续无证猜测；必要时回滚实验。
五份实包794请求、20精确匹配（含历史4次415）、835断言；5个真实动态缓存控制响应将被本地静态空响应替代，风险明确记录；GET1028和其他坑位均不命中。验证原有jq不会再向空响应追加记录，18开关/24 Rewrite/0 Script/3 MitM。真机Loon引擎未实际执行，离线匹配及语法依据均有证，需用户验证。部署 dpl_HfvRmKvi5h21G27sEkBQpjstsaKy READY；35线上资源逐一HTTP字节核对、其余34不变。SHA256 bee0d0b90834ccc01e17db1c7d2516b68f06798d0d7ae6d6e7fcf9df7846fe2d，Git blob a2170845dcd8f9c73f560b6c3504c1598a0260f8。回滚 dpl_FRe9qMWrCi4ioaxt836HqysJCHiW，证据与代码 development/snapshots/2026-12-24/cainiao-instant-r6/。无原始HAR上传，无Actions触发。


## 2026-12-24 13:10 菜鸟 V6 真机初测成功 / 冻结版本
用户确认初测成功，Dot实读1424：120请求、553三次POST 41/15/33ms，均HTTP200且与V6真实空响应完全一致，415=0；长期稳定性待确认。保持V6（源码5e4a370f1a3132ee7f53507f81dd062fb1f3b693、正式部署dpl_HfvRmKvi5h21G27sEkBQpjstsaKy）无改动；关闭即时Mock独立开关恢复V5。动态缓存控制会被跳过，不宣称一定长期无影响。完整六轮排查、复用规范、真实脱敏证据见 development/case-studies/cainiao-hot-start-2026-12-24/README.md 与 device-1424.json。只归档，不部署、不继续优化、不触发Actions。


## 2026-12-24 13:20 虎扑热启动反向研究（只归档）
[专项案例](development/case-studies/hupu-hot-start-2026-12-24/README.md)：449实际历史请求、18个精确开屏999均为既有全局Mock，12月11日5–23ms，12月15日三次163–245ms但相同Mock；无法证明上游等待。待用户当前启用闪白与停用插件未改写两份HAR。虎扑正式/湿乎乎/菜鸟V6均未改动；未部署，无Actions。


## 2026-12-24 15:57 北京｜虎扑净化 0.2.2 正式转正
用户14:59确认圣诞大战开关恢复；15:46反馈偶尔轻微闪白，15:57明确批准测试版转正。直接采用14:54的0.2.2-warm-test（1283d4d…，blob 4d37ae010207771fa068c431017be85a0cb93d7b），只改名称、版本、日期、简介，所有功能配置逐行一致；原42开关、湿乎乎保护、两JS、三MitM保留，新增默认开启 splash_envelope_test，总43开关/51 Rewrite/2 Script/3 MitM。仅精确HTTPS POST getOther/v3 唯一pid=999换用既有备用空响应；关闭新增开关恢复0.2.0行为，其他广告位保持。继承13实包966请求、15680断言及57导航回归，不重复测试。此前4份新HAR对照（13:27–13:40，详见专项案例），偶尔极短闪白不能证实原生视图归因，不宣称完全消除；不继续试错。
正式订阅 https://loon-sunsun.vercel.app/hupu.plugin 不变；dpl_8wPt8pbMosj6VaSZLpD93C7Dohic READY，35/35线上HTTP200、34非目标资源逐字节一致（包括菜鸟V6/脚本/图标）。源码 c93cd8b40920d74c9b1ecafcecc6733344ee6c33，blob 50eb1abcb97074f65c07e399a46aff3a1994c085，SHA256 f3560c905ac51001eceaa1b662bc4d1afa15127a17410598ada6774edab48861。旧版单文件回滚 development/snapshots/2026-12-24/hupu-promote-1557/before/hupu.plugin；历史测试仍保存，设备关闭/移除独立测试，刷新原正式订阅，避免叠加。发布提交Actions 0次，未触发工作流；无需新HAR。完整证据 development/snapshots/2026-12-24/hupu-promote-1557/deployment.json。


## 2026-12-24 20:12 北京｜微博信息流显式广告补漏
20:07:27普通聊天框上传原始HAR 28,929,117字节/316请求；20:05:06截图广告的 feed/status 明确 is_ad=1、ad_state=1、mblogtype=1、mblogtypename=广告、readtimetype=adMblog、adCountInfo.isAd=true，而亮暗标题为空且无page_info/品牌来源，现有严格旧分支漏判。复用原默认开启 weibo_feed_brand_ad，增加组合判断，不按关键词、不扩接口或MitM。实包5推荐流，删除5广告、57幸存项保持，38次jq调用（实包及反例、幂等）；29开关/22 Rewrite/2 Script/1 MitM保留，真机待反馈。生产 `dpl_E9RuwpDrB68Mv2pmgP4fbNa4iinD` READY；35线上资源HTTP200及字节核验通过，34非目标不变；源码 `1d49970199882b9f80295f4551e5ea21f134db96`、blob 480bef05b26e360ddb3fadfd62d6b50e1aaa10dc。原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 不变；回滚单文件 `development/snapshots/2026-12-24/weibo-feed-ad-2012/formal-before.plugin`，不回滚其他插件。测试归档 `development/snapshots/2026-12-24/weibo-feed-ad-2012`，无原始HAR上传，Actions 0次。


## 2026-12-24 22:06 北京｜微博橱窗热卖与星宝净化
22:00上传的1434原始HAR，50,058,604字节/628请求；定位详情页橱窗热卖原生 wbox feed_ad 商品组，以及 profile/me 星宝 mine/card5（itemId 100505_-_xb）；独立默认开启两项。12详情+1个人页真实回放，删除各1整卡，25其他顶层项保留，50断言通过；旧功能、MitM和2脚本调用保持，新脚本独立URL避免缓存。31开关/23 Rewrite/2 Script/1 MitM。正式 dpl_Gn8kkLrcXGDJgjjnP2jndm5o2UiY，36资源HTTP200及全文一致，34旧非目标资产不变；初次部署路径重复src已立即修正。旧版备份与[源码、测试、回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-24/weibo-goods-star-2206)；关闭两新开关或只恢复旧插件订阅字节即可回滚。真机待确认，未提交原始HAR，未触发Actions。


## 2026-12-24 22:26 北京｜微信净化独立试验
22:22上传1435（338请求）匹配「近期头条回顾」六条 getainfo 链接元数据。请求原已携带6个链接，不是正文HTML；关闭元数据不保证正文链接消失。精准同一公众号六条匹配、独立默认开关，71断言通过；其他56公众号请求不命中。截图圈选订阅精选、二维码宣传、合集目录仍无可精确改写的明文，保留不误伤业务。测试订阅 https://loon-sunsun.vercel.app/wechat-recap-test.plugin，1开关/1 Rewrite/0 Script/1 MitM；官方图标HTTP200；测试上线 dpl_DYu3fTVESbedBWJQGFW7DHccfSLm，37资产线上字节一致、36既有不变、Actions 0。源码及实包证据（无私密原始HAR）[测试归档](https://github.com/zjsunsun1-eng/loon-/tree/main/development/tests/wechat-recap-20261224-2226)。关闭开关或停用测试插件回滚，未转为正式版，真机待反馈。


## 2026-12-24 22:38 北京｜微信净化 V2 独立实验开关
1436原始抓包323请求；V1 getainfo两次真实命中、ainfos清空，真机仍显示，确认只是元数据。关闭V1默认开关，新增五项HTML界面实验（头条回顾、作者宣传、喜欢作者、合集目录、AI摘要）及一项独立赞赏金额元数据实验；仅/s明文HTML与/mp/author精确响应，保留支付、聊天原生服务。70合成HTML+6真实及反例断言；原始HTML未捕获、公开访问403、快速阅读模板BSDIFF差分；订阅精选仍为加密原生流，无有效规则。未宣称真机通过。原测试URL不变，7开关/2 Rewrite/1 Script/1 MitM，正式插件不受影响；新部署 dpl_DkoGa9Nwbbfr5DByAsPwZovimxoe，38文件树中36旧非目标UID相同，插件及新增JS实际HTTP200全文一致。[测试、证据和回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/tests/wechat-recap-20261224-2238)，Actions 0。


## 2026-12-27 09:37 北京｜微博「我」页轮换活动整卡
09:33:06 上传 HAR 1480（11,209,668 bytes，169请求），09:32:20.364 原始 profile/me HTTP200，13项，六张 mine/card5；现行实际脚本改写后4项（个人资料＋WBTI、年度报告、跨年三卡）。IPA 16.12.3未砸壳的资源中 emodel-mytab.json 辅助识别模板，实包证实，不屏蔽整个账户接口。新增默认开启 weibo_profile_campaign：仅已证实 mine/card5、grid、组件三段、活动图片资源路径、同一活动链接在标题/主体/脚钮中一致；不依赖中文标题，不触及独立 AI/星宝开关。原包4张新判据命中（电竞旧规则已删），其余两张仍由旧推广规则处理；实机已处理响应三卡→0、账号资料保留。原始与当前各32个旧开关组合、关闭开关逐字节等价、幂等、边界、VM 共215断言。7份评论正常发生旧逻辑改写，未有确认的广告漏出证据，不改详情/评论。32开关、23 Rewrite、2 Script、1 MitM，正式订阅原地址不变。生产 dpl_DYcVtLBFYJzNDC3HNz3B5td2mAua READY，59/59 HTTP200实际字节匹配，57原非目标文件UID和字节完全不变；新脚本带版本参数；真机待反馈。旧版单文件回滚 development/snapshots/2026-12-27/weibo-campaign-0937/formal-before.plugin，旧部署 dpl_J6mj5ZnoDJkaHZgNkqK5nvZwSMQm（其他插件更新后不得整站回滚）。原始HAR、IPA和私人资料不提交。
[源码、完整回放与回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-campaign-0937)。


## 2026-12-27 10:02 北京｜微博「我」模块变体优化
09:33:06 上传 HAR 1480（169 请求，SHA-256 3de0c0c5449efa8c043ae4217f2ec1285ea6e0afeb1c455a34f086199d2fcaa6）结合 IPA 16.12.3 的已验证 mine/card5 结构。原始13项中6张活动卡：旧独立活动判据命中4张，新补「无点击标题」真实变体1张（年度推荐），同一 body Wbox 链接在两个不同 Wbox 底按钮之一重复，仍须原有 card5/grid/组件/活动图联合特征，改名也可识别；任务中心不同 browser/Wbox 组合不扩大，旧独立开关保持。原始仅活动开关五张命中，8项留存；此前已改写响应三卡全部删除、账号头保留。开关关闭与09:37版逐字节等价，64组×3及额外保护共224断言；32开关、23 Rewrite、2 Script、1 MitM不动。IPA仅静态存在的 card5_1/card6/card6_1 保留放行，不猜测。正式 dpl_7SNCBxqYAJsLEsQyWvhMBvnEoYZw READY，60/60 HTTP200实际字节核验，58个原非目标资源SHA256完全不变；09:37旧脚本及单文件备份保留。真机待反馈，未改IPA/未新增拦截接口。回滚优先单插件 [旧版](development/snapshots/2026-12-27/weibo-module-1002/formal-before.plugin)，不整站回滚。
[源码与回归](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-module-1002).

- 2026-12-28 17:21 游民星空找游戏推荐页：独立开关及精确列表脚本，`gamersky-feed-v202612281721.js`，实际17:18抓包定位。具体证据见 [归档](snapshots/2026-12-28/gamersky-game-library-1721/evidence.json)。

## 2026-12-29 07:06 北京｜Safari 谷歌搜索修复 V1.0 已正式发布：只对 HTTPS GET www.google.cn/search 及其参数原样作302跳转至 www.google.com；1独立默认开关、1 Rewrite、0 Script、1精确MitM，不改DNS/策略。06:40:11私有HAR29条直接读取，旧目标304/GEOIP直连且无rewrite，79离线断言（1/29目标、28未变），69/69线上HTTP200及SHA1/SHA256均一致、68旧资产原字节不变；真机尚未验证，关闭或删除本独立插件回滚。部署 dpl_BeqTVta1aYtLPhbGjktXHGQ7JPd2 READY，正式URL https://loon-sunsun.vercel.app/safari-google-search.plugin 。

[完整档案](plugins/safari-google-search.md)


- 2026-12-29 11:12 北京｜直播吧竞猜及球迷群推广：11:08:38 上传 HAR1519 共77请求，零基45、75同一文字直播页命中两类各1项，均live_pid=-13。竞猜仅匹配 m.zhibo8.com/appurl 的独立 type=quiz_live 查询参数与 -13；新增置顶 livequiz 默认开启。球迷群原 fangroup 保留 -9 及其他严格多字段条件，新增 -13，保留开关及旧标签。原 livepromo、评分、比分、评论、直播文字、其他路径、Script、MitM、现有120px图标HTTP200和订阅不变。10个实包列表96对象，4开关组合40次、幂等及负例共88断言；默认去除2个竞猜、2个球迷群重复响应中的目标，92正常对象原样，真机待验。源码 74d9895031ecc63151efa0510953c5c690fd96af，blob 747587045131b9ff75eef51327f2112b7f6db713。生产 dpl_3crTCY5F2bk4wKMqFbMK9CXF3Zsr READY，原 https://loon-sunsun.vercel.app/zhibo8.plugin HTTP200、SHA1 250bd9359cc79e12688900d47d1c99457919389d；69个部署资源逻辑路径及UID核对仅目标文件变化。旧部署 dpl_BeqTVta1aYtLPhbGjktXHGQ7JPd2，回滚优先关闭 livequiz/fangroup 或在最新站点单文件恢复旧UID，其他插件发布后不得整站回滚。Actions 0；原始HAR不上传。[脱敏证据和校验](https://github.com/zjsunsun1-eng/loon-/blob/74d9895031ecc63151efa0510953c5c690fd96af/development/tests/zhibo8-20261229-live-quiz/receipt.json)。


- 2026-12-29 11:17 北京｜**竞猜模块修复第二轮**：11:16:10上传 HAR1520 共69请求，零基45 page_10/1380.json 明确新版 livequiz 已匹配但竞猜仍显示，比赛第四节的 live_pid=4，与11:08第三节 -13 不同；因此不是缓存或增量路径缺失。只删除原 livequiz 的节次条件，以原 host/path 精确独立查询参数 type=quiz_live 定位整体模块，不依赖标题、图片或节次，原 fangroup、livepromo、其他开关不动。两实包24列表195对象，206断言、实际移除3竞猜与2重复群推广对象、保留190正常对象；覆盖 -13 与4真实值、全部模拟节次、非目标query、异常和幂等。11:12真机未成功，11:17待真机。源码 fc551bfdec4bf0fc3124bffa484b842aad60feed，blob 0b1c43d6744460b7d2c7cdb1523fff8eab705427；生产 dpl_E4Xp1QqJ87U4NwzCwDeTuK3sDjnA READY，69资源UID仅zhibo8.plugin变化，新SHA1 a3db3086224d736838d8d2f872a133af72c6e119，原订阅不变；回滚关 livequiz 或仅恢复旧文件。原始HAR不上传，[脱敏证据](https://github.com/zjsunsun1-eng/loon-/blob/fc551bfdec4bf0fc3124bffa484b842aad60feed/development/tests/zhibo8-20261229-live-quiz/receipt-1520.json)。


- 2026-12-29 11:22 北京｜**球迷群模块修复第三轮**：11:21:24上传 HAR1521 共60请求，零基35 page_10/1480.json，第四节 live_pid=4，「登蜜集结」推广其余身份/深链与第三节一致，11:17旧fangroup仍有节次限制。去掉节次判断，保留原严格 broadcaster=直播、m.zhibo8.com/appurl、mini_program_type、contact路径及siyu标记，整块移除，不按标题或号码通杀；livequiz保持11:17版。三实包27个列表219对象，230断言，3竞猜及3群推广重复响应目标被去除，213正常对象逐项相同；覆盖真实-13/4、合成各节次、非推广链接、异常及幂等。11:22真机待确认。源码 514bedaae149999da5090a4c3f7ebcfe5a1acc4d，blob 2f691a15a9b3c689795d675ecd8806537729322a，生产 dpl_DrB5h1n5LLy7hjSJc8ZfcseVRzT3 READY，69个资源逻辑路径/UID只目标变化，SHA1 23b52488ffda48d158045c4ff05692aa571e7e27，原正式订阅不变，旧部署 dpl_E4Xp1QqJ87U4NwzCwDeTuK3sDjnA。回滚单文件或关fangroup；原始HAR不上传。[脱敏回放](https://github.com/zjsunsun1-eng/loon-/blob/514bedaae149999da5090a4c3f7ebcfe5a1acc4d/development/tests/zhibo8-20261229-live-quiz/receipt-1521.json)。

## 2026-12-31 05:54 北京｜虎扑净化0.2.6 开屏上游配置整模块实验
实际重读12月25日19:44:18上传的HAR1463（12,209,905字节、324请求，虎扑8.2.81）；index319 GET /3/8.2.81/config/app HTTP200/278ms，code=1、data.page_pid[175] 包含唯一 {page_id:"boot",boot:{pid:999,position:0,tt_slotId_list,ylh_slotId_list}}，旧规则没有配置入口；index8/318 999 POST 已原生空响应8/11ms。新增默认开启独立 splash_boot_module，与原 splash_fast 共同控制，只在精确GET/HTTP200/成功JSON及唯一已证形状匹配时移除整块boot；不匹配或歧义原样放行，不改缓存容量、频控、SDK超时、其他174页面、其他42个data键、所有旧规则/开关、JS、MitM和湿乎乎保护。真实回放175→174、362断言通过；线上72/72资源实际HTTP200/UID及字节一致，71非目标不变。Vercel dpl_5Xg7vPErXhhLihf6dD4Buo46txQh READY 2026-12-31 05:54:21，同正式订阅 https://loon-sunsun.vercel.app/hupu.plugin 。用户明确要求试试；未做真机渲染测试，旧缓存或原生启动容器仍可能闪白，不承诺消失。关闭新增开关恢复旧功能；旧完整0.2.5保留 [备份](development/snapshots/2026-12-31/hupu-boot-module-0554/before.plugin)，其他插件不回滚。原HAR不入仓、仅脱敏结构及测试，详 [专项档案](development/snapshots/2026-12-31/hupu-boot-module-0554/README.md)。


## 2027-01-02 05:32 北京｜联机宝净化模块补齐（已上线，真机待验）
- 05:24:08 上传 HAR1563，6,758,407 字节、87 请求，原始响应真实读取。原插件只匹配 client_type=20，新增联机宝 iOS client_type=30 的独立广告接口整组删除（实证5组：10/9/3/2/7、同组 adv_type 一致）；同一活动的横幅、竖版与大学生特惠素材已实际提取/读取。
- 游戏内促销弹窗 game_notices：3次原始响应中的整条非必读 PIC 推广模块（客户端30/35），以实际专用活动落地模板联合结构匹配，不按活动ID、标题、品牌猜测。工具 customize/list 的2个商业跳转卡整项删除，5个实用工具原样保留。未删除游戏公告非推广类型、会员权益、设备/游戏列表、加速参数、绑定、教程与未知加密配置。未证的本地内容保留。
- 3个默认ON独立开关；原5开关、7规则、MitM及图标保持不变；候选8开关、10 Rewrite、无JS。完整87请求遍历，5原始响应改变（5广告组+3促销模块+2工具=10模块），82不命中；门禁11回放（5正例+6同主机跨接口实际保护），另9合成负例；纯广告门禁新增适配器25单元通过，旧微博34真实回放通过。真机未验。
- 原订阅 https://loon-sunsun.vercel.app/qiyou.plugin 不变。源码 `1bff875a511b02742a0bc3aa6ab4476efb706802`、Vercel `dpl_EPGXx8n4gdUdFVAYT9FPtXi61nmW` READY，72/72稳定URL HTTP/字节SHA匹配，71非目标资源不变；本次 SHA256 `5fe6e8ec057075a3684dd6858e5cd609b0353ea5034a414ff44de251245afbcb`。原版本保留，关闭新增对应开关可恢复。
- [本轮证据与回滚](snapshots/2027-01-02/qiyou-module-0532/README.md)，公开档不含HAR、用户数据、图片或私人链接。
