# 微博详情页广告

2026-12-19 06:37 北京时间：仅隐藏正文与评论之间的商业广告卡，保留正文、分享工具、评论、互动及推荐。

- 主仓库正式树无自有微博插件。独立候选提交 [49a42f80](https://github.com/zjsunsun1-eng/loon-/commit/49a42f80d7623c6b015e21da2c0ab3cdc4124897)，未改其他插件，未部署 Vercel。关闭候选开关或删候选插件即可回退。
- 证据：用户截图确认界面位置；公开参考 [weibo_json.js](https://github.com/ddgksf2013/Scripts/blob/master/weibo_json.js) 提供接口及 adType 标签候选；独立实现。实际该页 HAR 未收到，不假定候选字段命中真机。
- 仅匹配 api.weibo.cn /2/statuses/container_detail 成功响应，处理顶层及页头 items 的显式广告标签，跳过明确正文和评论类别；不按内容关键词、宽泛卡片编号或整接口拦截。
- 9/9 JS 模拟验证正常、无广告、结构异常、畸形、相邻路径及域名、评论接口、仅文字/卡片编号、重复执行。无真机 Loon 验收、无正式订阅。


## 2026-12-19 06:47 北京｜微博测试订阅改用 Vercel

- 用户指定 Vercel、不要 GitHub 订阅。[微博独立测试订阅](https://loon-sunsun.vercel.app/weibo-detail-ad.plugin) 与同域脚本已验证 HTTP 200、全文匹配源 e798bf85。Vercel dpl_GVxQKCPQA85a87jtd73UZ9aHaeJz READY，原生产回滚点 dpl_2ao9Ve2mvxmwxfQvARWazUZ9Ds1o。
- 只新增微博两个公开测试文件，现有 19 个地址均 HTTP 200、长度/内容 SHA-1 与原样一致，服务文件 UID 不变（清单目录前缀规范化对比）。未触及 GPT Translate。仅确认分发，广告是否隐藏仍待真机。


## 2026-12-19 06:50 北京｜微博测试版补图标

源 ead851ad。只加 App Store 微博（350962117，SINA Corporation）的 Apple CDN 512×512 JPEG 官方图标及更新时间，不改脚本、规则、订阅地址。Vercel dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm READY，回滚点 dpl_GVxQKCPQA85a87jtd73UZ9aHaeJz；21 个地址实读 HTTP 200/原文或哈希一致，清单仅微博插件 UID 变化。已通知刷新原 Vercel 测试订阅；真机图标与去广告效果仍待反馈。


## 2026-12-19 06:58 北京｜微博独立测试版真机未通过

- 用户真机截图显示正文下方、转发/评论/点赞栏上方的「广告」卡仍在（素材与初次截图不同，同位置）。现有 Vercel 测试版源 `ead851ad`、部署 `dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm`。此前 9/9 是模拟结果，仅证明脚本在样本条件下工作，不证明实际命中。没有本次广告出现时的 HAR 或脚本命中日志，无法判断是其他来源、字段不符、缓存还是规则竞争。
- 保留失败记录，不合并正式版，不扩大到整域/整个评论接口，不仅凭创意文案判定，不重复发布同一规则。下一步仅需从打开微博详情前到广告出现的一次最小抓包，核对该轮实际广告结构与规则命中；保留分享、正文及评论，不上传原包或敏感信息到公共仓库。无部署改动。


## 2026-12-19 07:04 北京｜微博实包定位与测试订阅更新

授权的本次单页 HAR 已还原，5 片、5,549,823 字节、65 请求（57 微博相关）。同一详情接口 3 份响应中，广告位都在 `pageHeader.data.items`，没有旧规则依赖的 `adType`。真实结构为 `is_ad_card=1`、`is_detail=true`、`promotion` 对象，且分别为 wboxcard/236（有视频对象）与 card/222（有反馈按钮对象）。只删除该路径严格匹配的两个结构，原正文及其余字段保持原始 JSON 字节片段，不按文案、素材、用户或宽泛编号误删。HAR 不入仓，临时文件清除。

实包回放 3/3 各去一张，62 条其他请求原样放行；合成断言 8/8（含大数字原样保留、错误路径、缺标志）；无真机复测。开关及最低 Loon 3.5.4 (1028) 不变，官方图标 HTTP 200。源 03e7e6d1；独立 [Vercel 测试订阅](https://loon-sunsun.vercel.app/weibo-detail-ad.plugin) 原地址，部署 dpl_DRozadyoqQMggLx99PcUqR7w2MPM READY，21 个在线文件比对通过，只变微博插件和脚本。回滚：关闭独立开关或撤回至 dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm（完整保留发布快照，不动其他插件），未合并正式版。待用户在 Loon 刷新后重新打开微博详情。


## 2026-12-19 07:16 北京｜微博 V3：解决 Rewrite 与 Script 冲突

用户反馈此前微博详情广告仍在，要求独立复核。重新读取 HAR1358（5,549,823 bytes，65 请求），零基 11/32/60 原始与改写后响应各三份：已有去热搜 Rewrite 删除 itemid=top_searching，三次 _loon.rewrite 均含该规则、_loon.script 均为空、modifiedResponse=true。广告仍在 pageHeader.data.items，原始5项、改写后4项，均含一张目标广告。Loon [官方 Script 文档](https://nsloon.app/docs/Script/script_v2/) 明确响应正文 Rewrite 命中会禁止 Response Script；[Rewrite 文档](https://nsloon.app/docs/Rewrite/rewrite_v2/) 说明匹配 Rewrite 可依序执行。因此旧 JS 即使离线正确也可能完全不执行；这不是证明 V2 已在该次抓包安装。改为原生 response.json.jq，沿用 V2 两种严格广告结构与同一开关 detail_ad 默认 true，MITM api.weibo.cn、最低 3.5.4(1028)、官方图标均保持，不触及评论接口。未知结构兜底原语义；旧 JS 文件保留但不再调用。jq 1.7 本地实包 6/6（原始+改写各3份）精准去一张，其余结构及大数语义相同；与既有去热搜 Rewrite 两种顺序 3/3 一致、幂等、负例6/6，65请求URL仅3条命中。Loon 自身 jq 实现和 UI 尚待真机确认，不承诺成功；图标旧版已验证、本轮直链重新访问受限，原样保留。源测试分支 test/weibo-detail-ad-20261219 commit 449dd9887c2cbe0032102b96f6d0cb254690f4fe blob 3aa3074d55ea5f5e856ad5515d67df7c80ed1603，经 GitHub 回读匹配；Vercel dpl_Cuq3xaiDn7w8yK9B9NxAGpjXyZnr READY，正式域名指向正确，独立订阅 https://loon-sunsun.vercel.app/weibo-detail-ad.plugin HTTP200 与源码完全一致；21文件仅目标插件 UID 变化，其他20文件含旧JS不变。单次部署，未碰 GPT Translate。回滚：关独立开关或恢复 dpl_DRozadyoqQMggLx99PcUqR7w2MPM（仅在无后续生产变化时全部署回滚）。待刷新原订阅、原微博插件保持开启、重新打开详情页，观察广告、热搜、评论和正文；若仍失败，检查新 HAR 的 _loon.rewrite 和 _loonOriginal，而非重复修改 JS。原包不入仓。

## 2026-12-19 09:12 北京｜微博 V4 独立实战：同一接口的图片广告分支

- **证据**：独立还原并核对获授权的当次 HAR，共 77 条交换；在本机受限临时目录做结构核验，原 HAR、响应正文、请求参数、密钥、标识和用户数据均不写仓。目标为 `POST api.weibo.cn/2/statuses/container_detail`、HTTP 200，共 5 条原始/改写后配对。5 条都记录与固定 V3 源表达式一致的原生 Rewrite、既有去热搜 Rewrite，以及同类的一条 Script 记录。Script 记录不单独用来推定执行阶段或是否接管正文；V3 后串联实包记录中的去热搜 jq 能精确复现 5 份实际处理后 JSON。因此本轮观察不支持“V3 未命中 / Script 冲突”作为这两条漏过的解释。没有观察到不同目标接口、HTTP 状态或广告数据来源。
- **根因**：同一 `pageHeader.data.items` 的 5 张均是外层 `wboxcard/236`；有 `cardData.ad_video` 对象的 3 张（内层类型 244）实际已去；另 2 张（内层类型 224）是图片广告，内层有 `pic` 和显式广告/反馈字段，没有 `ad_video`，被 V3 的视频条件排除，且两张确实留在改写后响应。不是旧版已失败的 `adType` 问题。
- **改动**：只在既有 `wboxcard/236` 规则并列补图片结构，要求外层原有广告、详情、推广标记，内层 `card_type == 224`、数字 `is_ad_card == 1`、推广/反馈对象、非空图片字符串。旧视频与 `card/222` 规则不变，不增 host 或接口，不动评论响应。现行独立 `detail_ad` 默认开启，既有去热搜开关不改。最低 Loon 3.5.4(1028) 不变，官方微博 Apple CDN 图标 200 / JPEG 512×512。
- **实包回放**：原始 5 + 改写后 5 = 10/10，两种 Rewrite 顺序及重复执行一致；除有证据的广告外，完整 JSON 与预期相同，保留长数字 ID、正文、分享和正常项目。其余 72 条不命中（含独立评论接口 5 条）。同包 V3 对照复现 3 删 / 2 留。
- **离线验证**：候选 30/30，覆盖旧支路、新图片条件缺失、普通卡片、相邻接口/域、304、开关隔离、双 Rewrite、未知结构、正文/分享/评论、游标和 64 位 ID。仓库第 1–8 轮现行历史回归脚本正常退出；旧实现和故意打坏的对照按预期失败。未运行 Loon 真机，不把实包回放写成 UI 通过。
- **订阅**：[独立 Vercel V4 测试](https://loon-weibo-detail-test.vercel.app/weibo-detail-ad-v4.plugin)；独立项目 `loon-weibo-detail-test`，部署 `dpl_6Ghtnngv4gzuPmfC36ySt4nQRjrK` READY，仅含一个目标文件。无认证 HTTP 200，字节与 GitHub 固定源一致；插件 blob `9582e3b4943d4b036392a4765859665cf21c5916`，正文 SHA-256 `97159ea9a86d2785b61cc3c0a521f56e185a6c5b291eb22a33a1bc3c0b777d8f`。生产别名仍指向原 V3 部署 `dpl_Cuq3xaiDn7w8yK9B9NxAGpjXyZnr`，原 V3 订阅 HTTP 200 且字节不变；未部署原项目，不影响其他插件。
- **回退与待验**：真机 A/B 只把本次 V4 和原 V3 独立实验插件互换，不停用已有微博净化或去热搜。停用 V4、重开原 V3 即可恢复，不回滚整项目。独立审核和真机还未做。现在不用补抓；仅在 V4 同一广告位还有漏过时，保留配置，只从打开该详情前抓到该广告出现，标注页面出现时刻，供同一交换匹配。
- **固定交付源码**：[V4 源与离线断言](https://github.com/zjsunsun1-eng/loon-/tree/3f17157a21a66c6b84430d6caaa9c5d6fa833f2c/test/weibo-detail-ad-v4)。

## 2026-12-19 09:15 北京｜微博原订阅更新
根据用户 09:14 更新指示，V4 的图片广告修复已替换到原 [微博订阅](https://loon-sunsun.vercel.app/weibo-detail-ad.plugin)，用户只需刷新原订阅，不另加插件。部署 `dpl_AuhJUvYUhZZwahmMor3VVPp7huS9` READY；原地址 HTTP 200，正文与本次归档源码逐字一致。原 21 个文件中，仅 `weibo-detail-ad.plugin` UID 变化，其余 20 个（含旧 JS）一致。现有显示名、官方图标、独立开关及默认值不变，与独立 V4 仅显示名不同，规则字节相同。旧 V3 固定部署 `dpl_Cuq3xaiDn7w8yK9B9NxAGpjXyZnr`；如需服务端回退只恢复微博文件，保留其他项目后续变更，临时可关 `detail_ad` 开关。手机真机与独立审核仍待验证。未上传原始抓包及敏感信息。

线上同版源码 `test/weibo-detail-ad/weibo-detail-ad.plugin`。


## 2026-12-20 11:07 北京｜微博三张截图：单份实包分流修复

- 读取 10:52 实际微博 HAR，37,324,226 字节，48 片，387 条请求。仅保留脱敏结构和汇总；不归档请求、响应原文、身份或密钥。
- 推荐流 `container_timeline_hot` 的一条通知引导为 `cell/title`，含原生 `notifyguidev2` 跳转和独立按钮。评论接口 `container_detail_comment` 的一条铁粉条是 `detail/comment_header_tip` 搭配专属字段；满意度卡是 `card/236` 且有 `comment_list` 场景和五档问卷。已提供仅供离线验证的 jq 过滤器；应用不能并行运行两条响应正文脚本，而且新的正文 Rewrite 可阻断旧脚本。抓包确认这两个路由已有独立旧 Script 实际改写，只有改写后响应、无原始对照。仅凭标签不能保证其来源和配置与公共版本相同，**没有在这两个路由把离线规则上线**。下一步先核对用户当前微博净化订阅或规则版本，在隔离副本集成，回归旧广告后再发。无需重传这份抓包。
- 正文详情 `container_detail` 的热文指数为 `detailInfo.status.tag_struct` 中双重 `hot_rank_darwin` 强标记，正文与评论之间分享横栏对应 `pageHeader.data.items` 的 exact `detail/share`。新增独立开关 `detail_extras` 默认开；既有 `detail_ad`、原规则、最低 Loon 3.5.4(1028)、官方图标、MITM 和订阅均不变。正文、普通标签、评论、转评赞与排序不动；不对实际可见的其他端内元素作无证据承诺。
- 实包回放 6 份：详情删两处、推荐流删一处、评论区删两处；三份控制响应不变。保留受影响流及评论序列内其他 27 项（含正常评论头/排序）；正反例、原 V4 与新增规则双顺序/幂等、16 位以上整数原样、开关和源结构规则验证通过；均为 jq 1.7 离线，不是 iPhone 真机结果。
- 详情更新由独立预览 `dpl_C4svzsT9PwKFZh1RyrKqt5ZADXro` 验证 HTTP 200/全文，生产 `dpl_BhatHobZfLm9AwK77wKipHXiDniH` READY，别名指向已核对；部署清单 21 项仅微博 plugin UID 改为 `f955ab383c551f73936a83bcdbb9b2f2d8e57fef`，其余 20 项 UID 沿用。原订阅 [Vercel](https://loon-sunsun.vercel.app/weibo-detail-ad.plugin) 不变，源码 SHA-256 `d32130e4f4a76405067b74da074b78db5e4d62405c2e3b0f2da812ddef635300`。紧急只关 `detail_extras`；服务器仅恢复本文件至先前 `dpl_9x1tj725j44HnewhZ2sNXkhj5w9J` 的对应文件，不回滚其他插件。待真机确认热文指数与横栏消失且转评赞可用。

## 2026-12-20 21:10 北京｜微博「我」页净化：待核实包

截图显示「我的钱包」推广区、推荐超话和多张活动卡，目标限「我」页；保留账号、设置、底部导航和实际必要功能。公开脚本的 `/profile/me` 路由和 `items` 结构仅为线索，未证明此版本三个模块的键或原有 Rewrite/Script 归属；不能整页拒绝、删除所有 items 或仅凭文案匹配。当前附件为截图；抓包收件箱有一份临近时段新加密档案，读取权限/原文未确认，不能认定其 App 或已分析；旧微博详情样本不能代替该页。下步：还原并核查被授权的实际 HAR，先对比请求与原始/改写后正文、旧规则执行记录，再精确过滤模块，未知结构原样。正式订阅及其他页面未改。

## 2026-12-20 21:34 北京｜微博「我」页：真机脱敏报告与离线候选

直传0.2.1真机选取、私库写入/回读与Dot独立读取通过。仅归档结构及计数，不复制报告或原HAR。原抓包250条交换，输出4条允许响应；其中3条 `api.weibo.cn/2/profile/me`，两份各13个模块、一份空增量。截图目标分别是 `items[4:12]` 内钱包、超话及六张独立活动卡，标题文本来自 `header.title.content`；不是位置过滤。候选 `test/weibo-profile-me/profile-me.jq` 仅针对已确认结构及已知标题，保护账户标识组、常用入口、管理和未知模块，未将首页/评论/详情纳入。jq 1.7 脱敏结构重建样本 15 项通过，未回放原始HAR，也没有Loon真机验收。

本报告只包含改写后结构，未记录该路由的已有 Rewrite/Script 命中。旧第三方脚本公开源码已有同路由处理；不能假定启用新的正文Rewrite不会让旧的Profile脚本失效。待确认当前配置是否已有该路由的正文脚本后再选合并方式。当前只写离线候选，未加入插件或 Vercel。


## 2026-12-20 22:17 北京｜微博「我」页：原始 HAR 已回读

手机上传的是单个未脱敏、未分卷 HAR。经私库受控读取，34,744,365 字节及 SHA-256 与服务端元数据完全相符，解析 250 条交换，微博主机有 60 条。`/2/profile/me` 返回三次 HTTP 200：两份 13 项完整响应均含本人页哨兵，并各出现 1 个钱包推广模块、1 个超话推荐模块、6 个已知活动模块；另一份 `items=[]`，不能当完整页。活动模块都带 `body` 和 `header.desc`。这次确认证据来自原件。归档仅留结构计数，不复制原始 HAR、签名参数、账户标识或完整正文。

完整响应包含 Loon 私有元数据标记，但本轮未确认既有 Rewrite/Script 具体命中和执行次序；不能从元数据存在直接推定无冲突。正式订阅没有改动。下一步先就既有响应规则做针对性回放，保护导航、账号与未知模块。


原始 HAR 离线回放补充：现有 `profile-me.jq` 对两份完整响应各削减 13→5，保留受保护节点及其余顶层字段；空增量 0→0。三份 `/2/profile/me` 的 `_loon` 均有一个 Script 记录、零个 Rewrite 记录，证实存在同路由脚本处理线索，但短计数不揭示脚本来源与真实执行先后。不能直接叠加 Response Body Rewrite，否则可能影响旧脚本；正式订阅保持原样。未做 Loon 真机验收。


## 2026-12-20 22:32 北京｜「我」页独立兼容测试版

同路径的三条原始抓包均记录旧响应脚本标签「微博去广告以及去除各部分推广模块」。公开 zmqcherish 与 fmz200 同标签脚本都在两份完整原包上因 `itemId` 缺失触发 `.match` TypeError（4/4）；手机实际安装来源未从标签单独断言。仅对上游测试夹具补缺失 ID 守卫后，候选关闭新过滤的旧行为对照 4/4 同结构；候选开启后两份 13→5，保留顺序与其他字段，另测 64 位 ID、异常响应、路由隔离和关开幂等。受控网络隔离回放 50637475428 的日志以构建任务 156249890374 为准；原始 HAR 不写插件仓。

测试订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 默认关闭。只接管 HTTPS api.weibo.cn/2/profile/me 的 HTTP 200，不叠加 Rewrite。安装后置于旧微博规则之前，开测试开关；关开关/删测试订阅即可回到旧规则。原有微博详情订阅与其他文件未更改。Vercel 首次直接部署路径重复前缀，马上回滚原 `dpl_BhatHobZfLm9AwK77wKipHXiDniH`；重建后先核对旧 21 个 UID，全部相同且仅新增两文件，再把 `dpl_HhMpzhvqek3AJ4h8V2LVm8x9UxRn` 推广。生产 HTTP 已实际读取测试订阅 851 B／SHA-1 `afdf8fe25df219fa4efae009aae28dec54d8575b`、脚本 4364 B／SHA-1 `df64c8a4f8ea24ba44e3038eacaca9c6053a7f8b`；旧微博与虎扑订阅 HTTP 的 SHA-1 均与原版本相符，整体可回滚至上述原部署。真机排序、开关及显示效果待验。

## 2026-12-21 05:03 北京｜微博「我」页圈选三块

- 读用户已上传的原始单文件 HAR，有 115 条请求，微博 90 条；4 条 `/2/profile/me` HTTP 200 中只有一份带本人账户哨兵。新目标不是上一轮钱包推广大卡。
- 仅在 exact host/path、HTTP 200 且 `profileme_mine` 存在时工作。实际八快捷项目为 `100505_-_top8` 并校验八个标签；最近浏览为 `100505_-_recentlyuser` 且标题和列表形状吻合，桌面组件引导位于该模块底部；任务区需要 WBox 专用结构及四个已知标签，未知变体默认放行。不删除账户区、管理入口或客户端原生导航。已有推广过滤、正式微博详情订阅和其他插件不变。
- 候选 `f199302bc8608c0d9004c255fd730d68bb308b5e`；模拟和真实 HAR 离线 50679487297 / 156381568584 通过：完整页 5→2，账号及管理项目和其他顶层字段原样保留，增量 3/3 放行、关闭新增开关 4/4 逐字节一致、幂等。未记录原始数据、请求参数或账户信息。不是 Loon 真机结果。
- 预览 `dpl_HR15JUJWBScw9J2iBJQa2mKfrmG1`，正式别名所指 `dpl_4zkjt5Tara1aPffABTr1QvfTuvAw` READY，23 个文件中仅兼容测试 plugin/JS 更新。公开直读 50679615381 / 156381964369：测试订阅、脚本、旧微博详情、虎扑及官方图标均 HTTP 200；测试订阅 SHA-1 `3dff1da1e37113735f72a66af303ede3748e8ca1`、脚本 `b20ee013c24a4308a8201e4533935ac2a43f7020`。URL https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 保持，更新后需开启原有推广开关及新开关。关闭新增开关可立即回到上一版行为；若须恢复文件，仅恢复上一部署 `dpl_HhMpzhvqek3AJ4h8V2LVm8x9UxRn` 的对应两文件。

## 2026-12-21 05:11 北京｜微博「我」页更多功能横条

- 读取最新原始 HAR，7,932,554 字节、52 条请求，服务端摘要校验一致。完整个人页一份，发现单独的 `100505_-_manage`；类型 `cardEditor`，`title.type=text`、`title.content=更多功能`，图标列表及 group/scheme 跳转相符。其他管理卡同名或异形不删，账户哨兵、同一路由/状态限制沿用。
- 新开关 `weibo_profile_more` 默认开启，现有测试总开关和已有用户配置不改。下载地址保持 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 。关闭新开关即可恢复横条；服务器回滚仅恢复上一部署 `dpl_4zkjt5Tara1aPffABTr1QvfTuvAw` 的两个测试文件。
- 模拟与真实 HAR 回放 50680426295/156384495050：两种前次圈选设置下各只去掉一个横条；关新开关两组逐字节与上一版一致，账号与剩余项目保留。当前不视为 iPhone 真机确证。
- 候选源 94ea927d5f2b3c2b97a8d1c4b5aa236cbd3f5948，预览 dpl_HGagQh5HVh9jN5w81QwHnihaH7QD；公开测试订阅所在部署 dpl_6EtiaY7jw1iXeh8YM477iDQ7wcC6 已 READY，23 个文件仅测试订阅与 JS 变化。新 UID 分别 `4c14b5cd1fb7e3e85da06bf4112f489dab78a58c` 与 `3a82b1f6bca43a35496d520c82b1a7e201622484`；原微博详情、虎扑和其他订阅未修改。

## 2026-12-21 05:39 北京｜评论区铁粉关系横条兼容测试

- 最新已授权单份原始 HAR 通过字节数与摘要完整性校验，共 69 条请求、30 条微博。三条 `api.weibo.cn/2/statuses/container_detail_comment` HTTP 200 均包含 `detail/comment_header_tip`，同时命中旧脚本标签「微博评论区广告」。抓包仅验证标签，安装源未直接暴露；公开 fmz200 的 `Loon/plugin/split/partW/WeiBo.lpx` 同标签同路由，`weibo_ads.js` 固定 blob `d3d271685eb9c0be69c792546d9b493009278940` 作兼容基准。不替换旧订阅或其他路由。
- 精确匹配横条类别、tip 业务字段、固定文案前缀和专属 scheme 类型；保留旧脚本对 trend 与 commentAdType 的过滤。响应仅限原路由，失败放行，超长整数保留。新独立测试订阅默认开启，置于旧微博评论广告脚本上方；关闭测试即可恢复旧处理。评论满意度问卷、推荐通知条不在本次范围。
- 测试 50683433240/156393995347：最新 3 个实包分别 11→10、10→9、10→9，真实及注入广告共 6 组对照仅额外去掉铁粉条；排序及其他字段保留，开关/路由、幂等和大整数离线通过。未上 iPhone 真机。无原始 HAR、账户、会话或请求参数写入公开仓。
- 候选 4f850cae8343f2db5dda2b9fe560f0615c9f343e，Vercel dpl_7uWNBvdrCdQJuYJTQKowemHXWQD5 READY，同现网原 23 个文件 UID 完全相同，只新增 `weibo-comment-iron-fan.plugin` 与 `weibo-comment-iron-fan.js`。上一部署 dpl_6EtiaY7jw1iXeh8YM477iDQ7wcC6 保留；仅关闭该测试订阅或还原这两个新增文件，其他不回滚。

- 2026-12-21 05:43 北京：微博「我」页测试订阅按直播吧净化同款 `#!date` 与 `#!author=The Last of Us` 展示版本日期及署名。仅改插件头，脚本、现有开关、订阅 URL 与其他 24 个文件不变。线上 dpl_7TW8ezjSbm8nexLP98jogQKH8euv READY；该文件 UID `246530a8ef5a2923934b0fd32161d337550b6bb7`，可只恢复上一部署 dpl_7uWNBvdrCdQJuYJTQKowemHXWQD5 的单个插件文件。

- 2026-12-21 05:47 北京真机反馈：第二份授权原始 HAR 完整性通过，87 请求中两份评论列表仍匹配旧「微博评论区广告」，没有新兼容脚本记录。离线同条件 22→21、10→9，仅移除目标行。私库验证运行 50684342205/156396852115；未发布新规则，先确认测试插件启用及最终命中顺序。

- 2026-12-21 05:50 北京：按用户确认，同一 App 后续直接在现有使用的订阅内加独立默认开关，保留原址与按文件回滚，不要求用户重复导入。铁粉横条合入现有微博「我」页订阅；仅更改该 .plugin，旧三个开关、原个人页脚本、铁粉脚本及其他 24 个线上文件未变。旧独立铁粉测试 URL 保留作回滚/留档，不再要求使用；若已启用可关闭独立版，避免重复。 dpl_B5JBBXYJ6yy6wvdhgtUyGhGovD7W READY，新 UID `8bfd07ff5d0c5dc7686ff517ab25a56846d8b92e`；只恢复 dpl_7TW8ezjSbm8nexLP98jogQKH8euv 的同一 .plugin 可退回合并前，用户也可关闭新开关。设备端需刷新原订阅后重新请求原评论页；未把部署或离线测试算作手机验收。

- 2026-12-21 05:55 北京：应用户要求，将微博「我」页、铁粉横条和微博详情功能合为「微博净化」，仍沿用用户已有 Vercel 订阅地址。两个详情开关、两个回复脚本和两个详情 Rewrite 完整继承，其他 24 个线上文件不改。旧详情和独立铁粉订阅保留作回滚/旧安装兼容，更新后如已同时启用可分别关闭，避免重复。今后自维护插件采用「App 名＋净化」命名；同一 App 用现有订阅增加独立开关，不为小功能拆新订阅。 线上部署 dpl_6yStanspZNJRJZcX5eJw4ge1RtAT READY，单个插件 UID 2abb8396798aefc095f71c696f1db4819e50f194；上一部署 dpl_B5JBBXYJ6yy6wvdhgtUyGhGovD7W 留作单文件回滚。两条详情开关保留原默认值；跨旧订阅的手动开关设置不会自动迁移。

## 2026-12-21 06:01 北京｜微博净化 05:55 版补档（不部署）

05:55 规范核查、真机分级、源码备份及回滚：[微博净化接手与回滚](../snapshots/2026-12-21/weibo-cleanup-0555/README.md)。本轮仅归档，不触发发布。两个旧默认关闭开关原样；铁粉开关默认开但未置顶、标签未标实验；JS URL 无版本参数，留下一次真实改 JS 补齐，不越界调整。

## 2026-12-22 04:44 北京｜微博净化评论文字与二级广告

04:36 版回放通过但 04:42 用户真机反馈广告仍在、评论不能正常使用（具体客户端机制尚未确认）；已回滚上一正常05:55正式版本，废弃删除提示组件和二级回复同路由 JS 的做法。抓包确认二级回复已存在正文 jq 和旧脚本记录；旧 jq 会补加 ad_from_comment，因此该字段不能用作必要条件。

151 条实际抓包请求（完整性校验通过）；主评论共9份原始/改写后真实响应，72/72开关组合通过，2个独立页面的提示字段（原始和改写后各2）仅清空 tip_msg，不删除组件或改变其他字段；旧铁粉关闭/开启行为按上一版对照。二级回复2个真实响应各原始/改写后，23→20、8→7，jq 1.8.1 四份实包/四组负例通过，使用稳定广告结构，不依赖旧 Rewrite 后才出现的 ad_from_comment。两项须真机验证。

04:44 修正版源码 85e03a7cf539f8681a3f5f2be6ffec184afe6b95，正式 dpl_HQAyWanec66xXmuF92BXgtRzjN9R READY，已 promote；原址 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin ，26个部署文件，24个非目标文件原字节一致；28个HTTP200线上逐字节回读（含两个脚本版本参数）通过。官方图标HTTP200；原6开关与默认值保持，新置顶开关 weibo_block_tip、weibo_reply_ad 默认开启；作者/最低版本/非目标规则不变。回滚 dpl_6yStanspZNJRJZcX5eJw4ge1RtAT，04:36失败部署 dpl_42WT4a3fYELmvaUE19Dew18aZiwN 不再使用。
- [04:44最新回滚与源码](../snapshots/2026-12-22/weibo-cleanup-0444/README.md)，[04:36失败版本](../snapshots/2026-12-22/weibo-cleanup-0436/README.md)。

## 2026-12-22 04:52 北京｜微博净化独立荐读卡片

04:48 上传的实际 HAR 完整性校验通过，82条请求；4份有datas的回复原始响应共9个普通广告、1个荐读，04:44真机改写后9张普通广告已消失，仅荐读剩余。71个普通回复原顺序与内容保留，唯一变化为原有外部 jq 补加 ad_from_comment；未发现 ID 数值或其它字段变更。另一份无datas、只有comments的增量完全不变。主评论一份20条正常评论对象逐一完全相同，仅按既有规则过滤铁粉/广告，本包未捕获30天提示；用户04:53解释该提示已去掉，发送评论仍待单独真机确认。
新开关 weibo_reply_rec（默认开启，置顶），沿同一路由独立原生 jq，严格匹配与普通广告相同的多重结构，唯一不同 adType 精确等于「荐读」；不改先前8个开关、主评论 JS、其它规则和MITM。最新5份回复的原始/改写后10响应×4种开关组合，40/40，两个规则顺序互换结果一致；普通广告9张、荐读1张（不双计原始/改写后），其余数据不变。
源码 bdf02411c6497e1e9cc01e8dcba1b534b77d06c4，生产 dpl_GR49BWmYL1epBYEhMPUmCfZUiMpY READY，原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin ，04:52版，26文件仅主插件 UID 变化，25个其余文件未变；28次正式HTTP回读、目标全文与GitHub源码一致。回滚 dpl_HQAyWanec66xXmuF92BXgtRzjN9R。04:52荐读真机待确认。
[04:52快照](../snapshots/2026-12-22/weibo-cleanup-0452/README.md)。

## 2026-12-22 05:01 北京｜移除拉黑提示空条

用户真机已确认 04:52 的荐读消失且右侧评论按钮能发评论；04:59 反馈拉黑提示文字清空后，带 × 的整条仍占空间。05:01 改成仅删除严格匹配的 `detail/comment_header_tip`（类型值 0/0＋原警告文字序列），不删除按热度、正常评论、入口或其它空白组件。沿用 `weibo_block_tip` 默认开启；使用新版本化脚本路径，04:52 的旧脚本字节保留。匹配旧真实原始/改写后 9 份主评论响应、72 个开关组合，去掉两个警告（原始/改写后共四次），其它字段和所有正常行均与基线旧逻辑一致。节点格式未知则不扩展。真机待确认新版本空占位消失及评论发送。

单一 Vercel 原订阅不变，源码 08bd4a8ce42b7116aed06db5b98d5c24cf786e51，生产 dpl_HfWFk9tftLvHfk62RDRjT7AUTVhj，回滚 dpl_GR49BWmYL1epBYEhMPUmCfZUiMpY 或只恢复 04:52 主订阅，旧 JS 一直保留。27 个文件，25 个旧文件完全不变，仅主插件变化并新增脚本。 正式 HTTP 回读 28/28，两个目标正文与源码逐字节一致。实包回放运行 50897877858（157110515072），发布回读 50898040907（157111041955）。

## 2026-12-22 07:05 北京｜帖子标签与罗伯特总结

维持原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin。新增四个独立且默认开启的实验开关：帖子下方热搜讨论、热文指数（含爆文）以及作者橱窗；评论列表中的罗伯特总结卡片。三个标签只在首页、详情和详情转发的指定帖子数据对象中删除已证实的 tag_struct 元素。罗伯特只删除评论响应 items 中 title、类型、scheme、opinions 均吻合的 card/236，继续使用原评论脚本路径的运行方式，改用独立新版本化脚本。保留原广告、荐读、拉黑提示、铁粉逻辑和其它开关；不改评论提交或正常评论。未匹配的格式保留。

277 条真实抓包请求；20 份首页/详情/转发原始或改写后响应 × 7 种非空标签组合，140 次通过；16 份主评论原始或改写后响应 × 16 开关组合，256 次通过。分别在现行/原始响应命中热搜 1/1、热文指数 1/3、作者橱窗 1/1、罗伯特总结 2/2；同一抓包的原始/改写不是不同页面。正常内容、互动、数组顺序、非目标字段及大整数回归；VM执行与实包回放不是 Loon 真机。二级回复规则未改。热搜实包命中详情转发，首页的同形标签按同一严格判据，未在本包证实首页热搜实显。

源提交 `ddfcbde1f9fd10c409bd789f5a7f3d5e50b509ad`。Vercel `dpl_BTMHjtcsA3XQzFZT9aCNiFnqfPet` READY，原域名 28 个公开资源 HTTP 200，26 个旧非目标资源逐字节不变；主订阅、新脚本及三个带版本参数脚本请求按预期比对。官方图标 HTTP 200，最低 Loon 3.5.4(1028) 不变。手机上待刷新后验证四类 UI 和评论入口，不标为真机通过。回滚：独立关闭对应新增开关，或用 05:01 冻结主插件，仅恢复微博文件；整站若无更新才可回到 `dpl_HfWFk9tftLvHfk62RDRjT7AUTVhj`。

[实测与回滚快照](../snapshots/2026-12-22/weibo-cleanup-0705/README.md)

## 2026-12-22 07:16 北京｜铁粉横栏、相关推荐、快捷评论框及商业评论

原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 不变。07:05 四项已获用户真机确认；保留全部旧逻辑。新加四个默认开启且可独立关闭的开关：详情铁粉参与互动横栏、详情相关推荐作者卡、首页两种快捷评论框、明确带商业标记的博主购买评论。铁粉只识别详情卡片 227 + 按钮“评论”及两个精确 guide 字段；相关推荐只处理有对应标题和结构的 143/10 作者分组；首页只关闭 feed/status 两种 comment_guide，不修改已有评论按钮、底部互动或正文。

图 3 的目标是普通布局的博主回复，但数据有 commercial_id=1 并附 url_type=39、origin_object_type=adFeedTextLink 的“官方购买链接”。匹配作者、两个商业信号及已证实际跳转类型才隐藏主评论卡，不按第几条、是否置顶或仅有链接区分；未核到置顶标记。实包只有一条满足，另一条有同名购买链接但无商业标记，正常保留。子回复、发送接口和上一版脚本文件都不改。

实包共 386 请求。16 份首页/详情相关响应中 22 个单规则与 6 个组合顺序通过；9 份主评论 × 32 开关组合通过 288 次，VM 走 Loon 入口、反例和幂等另查。目标链实包有 Script、无覆盖它的 Rewrite；正常评论、Loon 入口、大整数字段与原语义回归。原始和改写副本各自统计，不当不同帖子。07:16 仍待真机使用反馈。

源 `fee52e068085af62f10b5383d4b06806f8256218`，部署 `dpl_ARWWT3k6fUkpMGfVsWFQBcUdGfS8` READY；同域29个资源实际读取 HTTP200，比对27个旧非目标资源不变；三个带版本缓存参数脚本核对一致，官方图标 200；只改主订阅并新增专用脚本。仅回滚微博文件，或分别关闭开关；目标前一全站部署 `dpl_BTMHjtcsA3XQzFZT9aCNiFnqfPet` 仅在其他应用未再发布时才使用。

[实包与回滚快照](../snapshots/2026-12-22/weibo-cleanup-0716/README.md)

## 2026-12-22 07:50 北京｜补齐微博相关推荐和评论变体

原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 不变。继续原开关，不加新开关：① 详情“相关推荐”下的原生作者卡照旧，新增严格匹配内外均标广告的 Card10 WBox 作者组；② 首页的 `comment_guide` 增加“这里在等你的评论哦”文案，普通发评按钮仍不触及；③ 商业评论保留 07:16 判据，并额外仅在博主主评论**整条仅为该广告短链**、具有同一 `adFeedTextLink`/类型39/微博购物跳转、并有同一个博主的明确店铺回复时隐藏该条。缺失商业证据时不凭链接、排名、文案或所谓置顶删除。本轮目标不是下面另一整条首页荐读。

240 请求新实包与 386 请求旧实包；22 次首页/详情改写对比，16 份真实主评论响应×32 开关组合共 512 次，精确新增命中一条广告评论；包含普通讨论追加文字、无博主店铺回复、非广告链接及非博主反例。抓包原始/改写为同一次网络交换副本。手机实测仍待确认；07:16 实包的旧条件在回放保留。

源码 `ec09f418e4a870fc2bc4bf10c3636d0d140378ec`，生产 `dpl_65CEimvZYUnKQdEc6zTyjDFjFynX` READY；原地址 30 个资源均 HTTP 200、28 个旧非目标资源逐字节不变；主插件、新脚本、带版本的三个脚本入口均回读。图标 HTTP200，最低 Loon 3.5.4(1028) 不变。旧版 `dpl_ARWWT3k6fUkpMGfVsWFQBcUdGfS8`；仅回滚微博主文件或关闭对应开关，其他插件发布后不得回滚整站。

[实包与回滚快照](../snapshots/2026-12-22/weibo-cleanup-0750/README.md)

## 2026-12-22 08:02 北京｜补微博首页品牌推荐广告

仅在 `api.weibo.cn/2/statuses/container_timeline_hot` HTTP 200 的顶层 `items` 处理明确广告：同一条须有 `category=feed`、`item_category=status`、数值 `is_ad=1`、对象 `promotion` 与 `ad_object`，且平台来源字段标注「微博品牌推荐」。不按作者、正文或广告词过滤，不动普通视频、正常评论入口、详情页及其它规则。新增独立默认开启开关 `weibo_feed_brand_ad`（隐藏首页品牌推荐广告（实验））；初始 MITM 主机和 Loon 最低版本不变。

139 条真实交换中，仅首页推荐接口 2 份原始与 2 份实际改写后响应进入回放；同一次广告交换两份副本各删一张，另一份响应原样。12 个合成反例通过（普通/缺广告标志/类型异常/大整数），返回结构与预期完全一致、重复执行不变。手机显示仍待真机确认，实包回放不等于真机通过。公开仓库不含原 HAR 或用户数据。

原[微博净化订阅](https://loon-sunsun.vercel.app/weibo-profile-compat.plugin)不变。源 `0cece0f00036fa1909a1d71020bc23cc7ea73417`；线上 `dpl_FkpaH1VKyatQ2hGX1CwGMjLGpz7` READY 并核对正式域名。30 个资源 HTTP 200，按实际响应内容 SHA-1 与发布清单比对，29 个非目标资源不变；新主文件 SHA-256 `6ecb97b7916d4cac3419be3296a6acdcf25505b49142fc28fb3066287a6a4ec5`；官方图标仍 HTTP 200。若有误伤，关闭 `weibo_feed_brand_ad` 即独立回滚；源快照含 07:50 旧插件，生产旧部署 `dpl_65CEimvZYUnKQdEc6zTyjDFjFynX`，后续有其它插件变更勿回滚整站。

[快照](../snapshots/2026-12-22/weibo-cleanup-0802/README.md)

## 2026-12-22 08:12 北京｜补齐首页品牌广告变体

08:08 上传的真实抓包含两次 Apple 广告响应。现沿用原开关，补一种有明确平台标记的广告结构，不按广告主或文案拦截。联通回归通过，未匹配的普通内容验证不变；地点标签未在本包复现，未改。30 个线上资源已回读，29 个非目标文件不变，手机真机待验。

仍限 `api.weibo.cn/2/statuses/container_timeline_hot` HTTP 200 顶层信息流 `items`。基础标志仍为 `feed/status`、数字 `is_ad=1`、对象 `promotion` 和 `ad_object`，原品牌推荐来源分支不变；新增并列严格分支要求数字 `ad_state=1` 与 `page_info` 对象，不依赖广告主或来源文字。原生 jq，其余规则、MITM 主机、开关与默认状态不改。

真实回放：3 包 119/139/240 交换，各 4 份同路由原始及改写响应。Apple 2 次交换的 4 份副本精准去除，联通 1 次交换的 2 份副本继续去除，第三包零删除，剩余 JSON 逐项等同；幂等和 13 个合成反例通过。用户已确认的旧功能不改，不用回放代替本版本手机验收。

Vercel `dpl_DKDnuSMQ9wNeTa4AJUuN1yBp7aAz` READY；30 文件响应 HTTP 200、发布文件清单与响应哈希一致，29 个非目标文件逐字节不变、官方图标 HTTP 200。当前主文件源 `4219283d133eaa477630cf68d65699579b478995`，SHA-256 `649228c7fcc6263d841d9f45e9ad07c5854d9b6279443e5d4627776a94720e46`。原订阅 [微博净化](https://loon-sunsun.vercel.app/weibo-profile-compat.plugin)；独立回滚点 `dpl_FkpaH1VKyatQ2hGX1hCwGMjLGpz7`，旧主插件见 rollback，不影响其他文件。也可关闭原首页品牌广告开关。

每次确认成功读取实际 HAR 后，按实际上传时刻先回执北京时间几点几分，并区分「已读、命中、未命中」；截图时间不算上传时间。

## 2026-12-22 08:18 北京｜过滤首页「荐读」广告卡

新增独立默认开启的 `weibo_feed_rec`，只隐藏首页推荐流内有平台双主题「荐读」标题及商业标记的整张卡。普通推荐、视频、评论入口、二级评论荐读开关、Apple/联通广告规则不变；地点标签未涉。08:12 上传的新实包与三份旧实包复测；手机验证待确认。

仅对 `api.weibo.cn/2/statuses/container_timeline_hot` HTTP 200 顶层 `items`。定位 `feed/status`、数值 `is_ad=1`、`mblogtype=1`、`promotion` 和 `ad_object` 对象，并要求亮/暗主题的 `content_auth_title` 同为「荐读」。旧包有缺失 `ad_state` 的同类真实商业变体，所以不将该字段设为必要条件；不按作者、广告文案或普通推荐匹配。沿用原生 jq。

4 份真实 HAR，共 683 条交换；16 份推荐流原始/改写响应，识别 4 次网络交换、8 个同目标副本。Apple/联通 3 次交换（6 个副本）不受新规则影响，旧广告规则仍命中。新增规则与旧首页广告规则两种顺序等价、幂等、11 个合成反例通过。详情和评论路由不命中。公开文件没有 HAR 或账号数据。真机效果待验证。

原订阅 [微博净化](https://loon-sunsun.vercel.app/weibo-profile-compat.plugin) 不变；源码 `e75902c5a4b4a8169ddc93afa91aadfa2b1331c6`、Vercel `dpl_AoTGUmsfrXTgHTxgMDGvci9rdYLj` READY，30 个公开资源 HTTP 200，29 个非目标资产内容不变，官方图标 HTTP 200。关闭 `weibo_feed_rec` 可独立退出；原主文件及回滚部署 `dpl_DKDnuSMQ9wNeTa4AJUuN1yBp7aAz` 保留，不要在其他插件变更后回滚整站。

[开发回滚快照](../snapshots/2026-12-22/weibo-cleanup-0818/README.md)

## 2026-12-22 08:27 北京｜补齐首页显式标记的图文广告

08:22 上传的包内，目标卡在首页 API 的原始与当前两份正文均存在。它不是仅本地缓存：现行分支要求品牌来源或 `page_info`，该卡两者均未满足，双主题标题实际为「广告」而非「荐读」。

仅沿用原默认开启的首页品牌推广开关补一个分支，不新增开关。同一 `container_timeline_hot` HTTP 200 和原有 feed/status、数值 is_ad=1、promotion 和 ad_object 对象门槛不变；新分支还需 ad_state=1、mblogtype=1、两个主题的 content_auth_title 均精确等于「广告」。不按作者、题材、图片或正文删除。旧品牌分支及荐读规则保持逐字相同。

实包通过固定流程读取 147 条交换，对照原始与已处理后的结构；以脱敏字段重建最小样例，jq 1.7 测到新分支去除该结构、保留普通帖/长整数并保持 Apple、联通和荐读规则效果，另有 14 个合成反例。**不是完整原始正文重跑，未作手机真机验收。** 抓包分析只改参数，未编辑 Actions 工作流。

源 `5734073e982dcecba73281bf6afb0568655c63f9`；Vercel `dpl_CrWdpnCW4y5Z89DyCX9UZGRh29iS` READY，原订阅不变。30 个公开资源 HTTP 200，29 个未改资源与发布前的 SHA-1 一致，主插件 SHA-256 `685eb22dfdd170345f5321cf9575046b381341a20f88cce067ebb7999dd406b5`，官方图标 HTTP 200。回滚点 `dpl_AoTGUmsfrXTgHTxgMDGvci9rdYLj`，仅恢复旧主插件，其他插件有更新后不得回滚整站。

[回滚快照](../snapshots/2026-12-22/weibo-cleanup-0827/README.md)

### 2026-12-22 · 第三阶段离线 A/B

[微博原始响应比较](../loon-practice/phase-3/README.md)：冻结现行 08:27，首页同输入全部 64 个开关按各自原顺序，640/640 等价。历史 04:36 真机失败不撤销；真机未跑，不修改现行插件或部署。

- 2026-12-22 第四阶段：仅对字符串 0 的普通评论风险做隔离 A/B；192 组真实离线无回归，实际有效性样本缺失，iPhone 未验。本轮未改正式订阅。[报告](../loon-practice/phase-4/README.md)。


## 2026-12-22 21:50 北京｜微博详情与推荐流四项净化
[研发、测试与回滚](../snapshots/2026-12-22/weibo-detail-2150/README.md)。21:32:12、21:39:15两份实包，共1591网络记录。定位相关评论228/143组及10条supp评论、推荐关注4/143/30组、汇川内层222广告、首页comment_summary。保留旧开关及MitM；新增两独立默认开关，已有关注/广告沿原开关；真实原始/当前回放无正常内容差异。最终严格补充ad_from_comment===true，31个真实标志均符合，11组末版JS与15组jq合成测试通过。Loon真机待验。

已上线：dpl_2MK3XC1G3rnHxiph2ytcmaiSWatj READY；31/31线上资源字节回读，29旧资源完全不变、只更新微博主插件和新增独立版本JS，带版本参数实读一致。原19:18回滚保留；iPhone真机待验。

## 2026-12-23 13:30 微博最新微博同步净化（独立线上测试，未转正）
- [候选/基线/工具/回放证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-latest-1330)；[测试订阅](https://loon-weibo-detail-test.vercel.app/weibo-latest-1330.plugin)。
- 上传13:29:51，282请求；四条原推荐专用规则扩展精准最新接口，80单规则+10链式实包、168离线断言通过。最新3广告+12荐读+6组标签清理，75正常状态保留；快捷评论未知类型不扩判，热评实样未出现，待真机。旧测试资源保留，正式21:50字节不变；禁叠加，关闭测试恢复正式，未批准不转正。

## 2026-12-23 13:46 微博正式发布（13:49 线上验收）
- 用户明确要求普通净化直接发布正式版、异常回滚；最新政策见 [RELEASE-AND-ROLLBACK](https://github.com/zjsunsun1-eng/loon-/blob/main/RELEASE-AND-ROLLBACK.md)。13:30候选已转正，原[正式订阅](https://loon-sunsun.vercel.app/weibo-profile-compat.plugin)不变。
- [正式源码、旧版备份与33项线上回读](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-promote-1346)；正式 dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe READY，前部署 dpl_CbGEpFtxFmjWuUQGAtxPmHFFTKGK；32非目标资源不变，168离线断言再次通过；13:29:51上传的90项实包回放沿用（规则完全相同）。真机待使用反馈，不再阻塞普通发布，未知快捷评论与热评实样缺口保留。旧测试仅历史，禁叠加；回滚单文件优先。

## 2026-12-23 13:52 微博最新流快捷评论框结构变体正式修复
- 13:51截图确认快捷评论框残留。13:29:51上传282请求，最新75处缺失 comment_guide_type 而具有启用/非空提示/扩展结构（截图同提示11处）；原默认开关复用、两接口互斥、30项实包/104项合成断言通过、其他类型保留。29开关、22 Rewrite、2 Script、1 MitM。原订阅不变，[源码、证据、回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-comment-guide-1352)；dpl_Ft4s1agyufxLJpJXryeBUk3vp1yK READY，32其他源UID稳定、目标和两个脚本在线字节一致；回滚dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe。真机修复后待使用反馈。


## 2026-12-24 20:12 北京｜微博信息流显式广告补漏
20:07:27普通聊天框上传原始HAR 28,929,117字节/316请求；20:05:06截图广告的 feed/status 明确 is_ad=1、ad_state=1、mblogtype=1、mblogtypename=广告、readtimetype=adMblog、adCountInfo.isAd=true，而亮暗标题为空且无page_info/品牌来源，现有严格旧分支漏判。复用原默认开启 weibo_feed_brand_ad，增加组合判断，不按关键词、不扩接口或MitM。实包5推荐流，删除5广告、57幸存项保持，38次jq调用（实包及反例、幂等）；29开关/22 Rewrite/2 Script/1 MitM保留，真机待反馈。生产 `dpl_E9RuwpDrB68Mv2pmgP4fbNa4iinD` READY；35线上资源HTTP200及字节核验通过，34非目标不变；源码 `1d49970199882b9f80295f4551e5ea21f134db96`、blob 480bef05b26e360ddb3fadfd62d6b50e1aaa10dc。原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 不变；回滚单文件 `development/snapshots/2026-12-24/weibo-feed-ad-2012/formal-before.plugin`，不回滚其他插件。测试归档 `development/snapshots/2026-12-24/weibo-feed-ad-2012`，无原始HAR上传，Actions 0次。


## 2026-12-24 22:06 北京｜微博橱窗热卖与星宝净化
22:00上传的1434原始HAR，50,058,604字节/628请求；定位详情页橱窗热卖原生 wbox feed_ad 商品组，以及 profile/me 星宝 mine/card5（itemId 100505_-_xb）；独立默认开启两项。12详情+1个人页真实回放，删除各1整卡，25其他顶层项保留，50断言通过；旧功能、MitM和2脚本调用保持，新脚本独立URL避免缓存。31开关/23 Rewrite/2 Script/1 MitM。正式 dpl_Gn8kkLrcXGDJgjjnP2jndm5o2UiY，36资源HTTP200及全文一致，34旧非目标资产不变；初次部署路径重复src已立即修正。旧版备份与[源码、测试、回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-24/weibo-goods-star-2206)；关闭两新开关或只恢复旧插件订阅字节即可回滚。真机待确认，未提交原始HAR，未触发Actions。


## 2026-12-27 09:37 北京｜微博「我」页轮换活动整卡
09:33:06 上传 HAR 1480（11,209,668 bytes，169请求），09:32:20.364 原始 profile/me HTTP200，13项，六张 mine/card5；现行实际脚本改写后4项（个人资料＋WBTI、年度报告、跨年三卡）。IPA 16.12.3未砸壳的资源中 emodel-mytab.json 辅助识别模板，实包证实，不屏蔽整个账户接口。新增默认开启 weibo_profile_campaign：仅已证实 mine/card5、grid、组件三段、活动图片资源路径、同一活动链接在标题/主体/脚钮中一致；不依赖中文标题，不触及独立 AI/星宝开关。原包4张新判据命中（电竞旧规则已删），其余两张仍由旧推广规则处理；实机已处理响应三卡→0、账号资料保留。原始与当前各32个旧开关组合、关闭开关逐字节等价、幂等、边界、VM 共215断言。7份评论正常发生旧逻辑改写，未有确认的广告漏出证据，不改详情/评论。32开关、23 Rewrite、2 Script、1 MitM，正式订阅原地址不变。生产 dpl_DYcVtLBFYJzNDC3HNz3B5td2mAua READY，59/59 HTTP200实际字节匹配，57原非目标文件UID和字节完全不变；新脚本带版本参数；真机待反馈。旧版单文件回滚 development/snapshots/2026-12-27/weibo-campaign-0937/formal-before.plugin，旧部署 dpl_J6mj5ZnoDJkaHZgNkqK5nvZwSMQm（其他插件更新后不得整站回滚）。原始HAR、IPA和私人资料不提交。
[源码、完整回放与回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-campaign-0937)。


## 2026-12-27 10:02 北京｜微博「我」模块变体优化
09:33:06 上传 HAR 1480（169 请求，SHA-256 3de0c0c5449efa8c043ae4217f2ec1285ea6e0afeb1c455a34f086199d2fcaa6）结合 IPA 16.12.3 的已验证 mine/card5 结构。原始13项中6张活动卡：旧独立活动判据命中4张，新补「无点击标题」真实变体1张（年度推荐），同一 body Wbox 链接在两个不同 Wbox 底按钮之一重复，仍须原有 card5/grid/组件/活动图联合特征，改名也可识别；任务中心不同 browser/Wbox 组合不扩大，旧独立开关保持。原始仅活动开关五张命中，8项留存；此前已改写响应三卡全部删除、账号头保留。开关关闭与09:37版逐字节等价，64组×3及额外保护共224断言；32开关、23 Rewrite、2 Script、1 MitM不动。IPA仅静态存在的 card5_1/card6/card6_1 保留放行，不猜测。正式 dpl_7SNCBxqYAJsLEsQyWvhMBvnEoYZw READY，60/60 HTTP200实际字节核验，58个原非目标资源SHA256完全不变；09:37旧脚本及单文件备份保留。真机待反馈，未改IPA/未新增拦截接口。回滚优先单插件 [旧版](development/snapshots/2026-12-27/weibo-module-1002/formal-before.plugin)，不整站回滚。
[源码与回归](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-module-1002).


## 2026-12-27 10:38 北京｜微博正文单图缩小三分之一（实验）
10:34:05 上传 HAR 1481（133 请求、9,502,180 字节、SHA256 a1fcb7caf3010ca1f06983c6b16fc042db1fbf06235a341ebae3124124b0be02），第50项（零基）为截图目标正文；09:33:06 HAR1480作为对照。两份共12个真实详情响应：8个符合普通单图，实际仅修改 large.width/height 两字段，4个其他详情完整不变；目标960×1023→640×682；原图URL及 original/largest/mw2000、largecover、首页、多图、视频及评论不改。12/12重复回放幂等，4个缺字段/异常样本原样通过。原始资源尺寸并非已证实的 UI 布局宽度；实际像素未压缩、真机布局效果待确认，可能因本地缓存或客户端等比铺满无变化。直播吧历史方案是展示模式切换，不直接移植。新开关 weibo_detail_compact_photo 默认开启，可立即关闭，旧32开关及规则不变。正式 dpl_9BsrkEQRCVckCYC8koyef9FbkzFF READY，60/60线上HTTP200字节校验，59个非目标资源完全不变。插件SHA256 048895e6a0f46c0cfa92e8f74a567efa37f8e8953f8c519bc9fa48883d373862。未改IPA/无新增MitM。回滚优先关新开关或恢复旧版单文件。 [源码与回归](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-photo-1038)。


## 2026-12-27 10:42 北京｜微博正文单图半宽/四分之一档位
用户10:41反馈2/3不明显，改两个独立开关：weibo_detail_photo_half=true（1/2）、weibo_detail_photo_quarter=false（1/4），同时开启以1/4优先，均关闭原样。沿用10:34:05 HAR1481及09:33:06 HAR1480，12真实详情×4组合共48次，8单图每档仅修改large宽高，4个其他详情不变；目标960×1023→480×512或240×256，重复回放幂等，原图URL、原图信息、多图、首页及原有32个其他开关和规则保持。仍属尺寸元数据试验，实际布局未验证，不宣称图片显示一定缩放。正式部署dpl_5pVdxKDk7SnwGyTAbzyEqjLLzZrm于10:42 READY（插件头预标10:45，实际线上时间以部署为准）；60/60线上字节校验，59非目标资源不变；SHA256 43e929c2a002bb173b5590d1012309e4f6ca629bb61d45b10206c6cb570f66e5。旧版及两个档位源码备份：[档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-photo-1042)。


## 2026-12-27 10:50 北京｜微博正文相关推荐横幅与缩图失败归档
用户10:47确认1/4档真机无变化；撤销2/3、1/2、1/4尺寸元数据尝试，恢复10:02正常净化基线；没有证明Loon能控制原生单图视图宽度，后续有新的显示字段/布局证据才研究，不盲改原图分辨率。10:46:42上传1482 HAR（79请求，6,907,953字节，SHA256 bdcd49979025d28ccfcd6e64ca6066cf81d1f103ec09ceccc6669be7ed67f7a4）第20项零基 /2/statuses/container_detail 原始及改写均残留相关推荐广告group/vertical。已有规则只处理带is_ad_card/promotion的222/236及作者推荐组，漏掉原生card22。新判据为广告关闭图标、feedback removeSection且153动作、双子卡143/22、card_ad_style=1、auto_flow=1、两个 actionlog type 同属活动、真实图片项scheme一致；不依赖文案或具体活动type，不删除正常相关推荐。旧detail_ad开关保持；原32开关、2脚本、1 MitM不变。三次抓包30份原始/改写详情，2个同目标整组精准移除、28不变，18保护、2轮换、3异常、30幂等；线上部署dpl_E5n3ZrbDWMJMRoiXquFozEWYZ8L1 READY，60/60文件回读，59非目标不变，SHA256 da3342e136b8d9a83a4caa79e5242eb8279582b52edb56bb799b71638b9337c7。真机广告效果待验。当前IPA之前仅局部资源与我页模板实读，用户10:50要求全模块反向审计；另行标注待做，不能把先前局部结论当全覆盖。 [实证源码](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-banner-1050)。


## 2026-12-27 11:08 北京｜微博IPA全模块反向覆盖审计与开屏补齐
按用户要求重取完整原IPA，分卷合并后331,474,969字节，SHA256与09:28原件一致（df57245c12b8b86e26085132ae483955622bd010d8a85715ed8278de53acf570）。全ZIP10734条CRC、10436文件分类，1196相关资源、71嵌套包、33个Wbox manifest及可读代码、18个原生头/未加密区域实际扫描；17个加密二进制与1个加密子成员不解密。原版资源与完整矩阵已存私有iOS档案[接手入口](https://github.com/zjsunsun1-eng/iOS-App-deb/blob/main/Records/Weibo/2026-12-27-IPA全模块反向审计/README.md)。新增开屏独立默认开关 weibo_boot_realtime_ad，仅POST bootrealtime.uve.weibo.com/v3/ad/realtime返回200{}，与今日三份实包既有改写结果一致（1480#164、1481#131、1482#78，原服务器响应不可得，不宣称真机验证）。378非目标请求+4边界不命中。保留32旧开关，新增1精确MitM主机，不泛化。正式 dpl_Dks9JjMk1WBu5RMevKJcqbvYYxkQ READY，60项线上字节核验、59非目标不变，SHA256 feaf20c1ec796e0c23eee5bf88518569a7f52dd4e5b2070c8ca1281e5c75cb73。
发现页弹窗 e2tymx47d6、互动开屏 a7hyx4xtgc、发现广告窗口 vortj0z422、悬浮广告 mqaxh72dt4 为明确静态广告模块但本轮三份HAR未捕获，不将模块ID冒充HTTP路由，不笼统删通用Wbox；9dstukzrq3 已在3份真实评论原始中出现且改写后均消失，既有规则覆盖。正文card22 10:50已修。作者榜单v_plus_darwin八项仅非商业标签候选、stock正常股票链接保留。图片：1482#20真实large960×1490→240×373但用户确认界面无变化，photo/info三条全{}，IPA本地timelineConfig与ng7mmtmgv1设置原生门控证实，不再盲改。用户11:08截图通用设置无微博样式与浏览设置，图片清晰度不是布局；不修改IPA。待真机与新证据。[源码及回读](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-ipa-audit-1108)。


## 2026-12-27 11:17 北京｜四个静态广告Wbox模块测试开关
用户11:11明确授权，沿用微博正式订阅，新增4个默认开启且独立可关闭、带「测试」前缀的开关：测试｜隐藏发现页广告弹窗 e2tymx47d6 (pages/discoverdialog/discoverdialog)；测试｜隐藏发现页广告窗口 vortj0z422 (pages/cny/cny, pages/discoverwindow/discoverwindow)；测试｜隐藏全局悬浮广告横幅 mqaxh72dt4 (pages/banner/banner)；测试｜隐藏互动开屏广告 a7hyx4xtgc (pages/index/index)。只对精确ID及已证实页面路径、明确广告容器或Wbox模块进行清理；不封通用Wbox、正常正文、评论、视频、发现页或其他业务。仅现有api.weibo.cn的限定UI端点，未增加MitM；不修改IPA。三份原始/改写HAR（1480 09:33、1481 10:34、1482 10:46）55条相关请求93份JSON响应保持不变，326其他请求不进入；离线16开关组合、16幂等、29正例、44保护反例通过。四ID未在实包出现，正例为模拟，未取得真机触发/效果证据；如异常逐个关闭。线上dpl_AYJUtRgdZr3HU3vNu257QG9nWeXp READY，60/60线上字节校验，59非目标未变；SHA256 0890bad1bd3b5ed3116e901ffb2500de58e872a2a0de387bd30a7259a588b9e1，回滚dpl_Dks9JjMk1WBu5RMevKJcqbvYYxkQ。 [测试及交接](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-static-ad-test-1117)。


## 2026-12-27 11:25 北京｜微博四测试开关真机失败回滚及230视频广告精准补齐
11:21用户报告详情视频广告、我页推广全面复现，已回滚至11:08部署 dpl_Dks9JjMk1WBu5RMevKJcqbvYYxkQ，线上旧版SHA一致。实读1483_1798341599907.har（11:20上传，75请求，SHA256 10b66499293461921305f1d54163c97839efee3dedd15af21b379ef98940c815）：#25/#54 container_detail_comment及#40 profile/me 新增4个原生rewrite命中，script为空，日志Modify response body by rewrite/Forward fake response；旧1480-1482同端点原生rewrite为0、原脚本在场。证明新增原生改写与原JS执行路径冲突，不是仅静态ID过滤的正确性问题。用原脚本离线复放#25/#54评论17→14项，#40个人页13→1（用户明确开启原全部个人页开关配置；保留账号卡）。用户11:24确认我页恢复，新微博无广告。
1484_1798341745210.har（11:23上传，178请求，SHA256 baeb1f6eddd6d79d7a5e658ab65305397cd97eaf2923f108a30ca065d63186f8）#19/#59/#109/#132四条新微博的236广告原有规则均移除，5个评论请求中原JS恢复；#156与1483 #24/#53为同一微博，实际重新请求，230视频广告仍保留，不能将全部残留归因缓存。仅在11:08基线现有detail_ad判据增加 card230+is_ad_card=1+is_detail=true+promotion对象+close_button对象+video_info.video对象+promotion.mark含_reallog_mark_ad:；未增rewrite/开关/MitM/脚本，撤回全部四测试开关。44份真实详情原始/改写复放，6份新增移除（同一微博3次请求的两份响应副本）、38份保持与基线一致、44幂等、8保护反例通过。生产 dpl_7WyeHtvVkDycpewJa7VQFH82qMwf READY并显式promote，60/60线上实读，59非目标不变，SHA256 100e5e87d8917c22c99ed120c2406182da246cd7b3aa89cfcb5ff998a0699823。无额外部署重试，回滚仅变更alias。真机230修复待用户确认。长期规则：对依赖JS的接口禁止直接加全局response.json.jq，如需新增模块应并入既有处理器并复测真实请求的script/Rewrite执行链；否则离线数据测试通过也不能转正。 [实证](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-1483-1484-recovery-1125)。


## 2026-12-27 11:35 北京｜四个Wbox广告模块合并测试与执行链防回归
用户11:31/11:32要求合并四规则并复用经验。Loon官方文档[Script 执行顺序](https://nsloon.app/docs/Script/script_v2/#rewrite-与-script)说明命中响应正文改写会禁止响应脚本；[Rewrite 参数与字符串](https://nsloon.app/docs/Rewrite/rewrite_v2/)支持带类型参数及双引号模板。11:17失败证据已在1483 #25/#40/#54记录，旧原生广泛rewrite抢占原JS；1484原脚本恢复。此次基于11:24含230修复的稳定版，27个原有response条件逐项文本完全相同、2原Script匹配和tag/超时/参数原值保留、Rewrite数量不变、MitM完全不变。一个默认true的测试总开关 test_weibo_wbox_combined，精确ID和页面（e2tymx47d6、vortj0z422、mqaxh72dt4、a7hyx4xtgc）。只在已有5个native jq入口内合并过滤器（timeline_hot/timeline、searchall、container_detail、extend、build_comments），同一个原guard起效时执行；已有2个脚本（profile/me、container_detail_comment）在原处理结束后运行同一语义过滤器，不扩大匹配，也不覆盖第三方脚本。关总开关后原逻辑不变；如果某原处理器关闭，其入口无新增覆盖。对未证实 client/launch、cardlist 等新端点不盲挂，不宣称四广告所有真实入口全覆盖，不拦原Wbox下载。保护正文、评论、正常视频/通用模块，精确长整数避免JS精度损坏。
五份实抓包1480/1481/1482/1483/1484（09:33/10:34/10:46/11:20/11:23，分别169/133/79/75/178请求，634合计）重新下载并SHA均与已档原件一致。56份原生相关JSON、49份原JS相关响应（实际重跑196个case，旧脚本有效变更54种配置副本）开关前后与基线相同；原生25正例/36保护，五既有入口合成20正例，JS20正例/60保护，全部通过。实际四ID无正触发证据，真机尚待验证；若异常先关闭总开关，或回滚11:24部署dpl_7WyeHtvVkDycpewJa7VQFH82qMwf。线上 dpl_6y5V13dnijG1HhWyhi71r5GXiQDQ READY，62文件实际字节回读，原59非目标不变、新2脚本保留旧资源，主插件SHA256 21a830f6e1af674b1410ade8bde452ac8cdfe3e5c7a2d540626e44801980d3e1。未新增Actions。[公开规则与完整测试](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-wbox-merged-1135)。


## 2026-12-29 12:45 北京｜我的访问记录模块净化
实读12:40:19上传HAR1526（34请求），#7 profile/me 原始13模块、旧脚本实际执行且Rewrite为0，改写仅剩账号资料与访问记录。`100505_-_recentlyuser` 稳定模块ID未变，仅标题从「我最近看过的人」改为「我的访问记录」，旧文案条件漏判。沿用原唯一脚本，新增默认开启独立开关 `weibo_profile_visit_history`，按顶层itemId+group/horizontal+items结构整块去除，原快捷入口/任务区开关迁移该职责；无新增Rewrite或MitM，脚本其他逻辑不变。128种实包配置、418断言、Python精确数字与非目标字段一致；实际旧版输出精确复现设备改写，开启后仅账号模块。12:45:11生产 `dpl_Bh8h5gudc41UCu5KwqjidTZmNQYe` READY，70/70真实HTTPS正文SHA校验，68原有非目标文件不变，官方原图标可读。源码 `67b7608c7f313ee9d7e1fc463a03bcc97f9b704c`，Actions 0。真实设备待验；关闭独立开关可恢复模块。原始抓包不上传公开仓库。[完整档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-29/weibo-visit-history-1243)。

## 2027-01-01 09:54 北京｜微博消息汇总角标隐藏（实验）
实读09:17:24上传HAR1556（3,677,901字节、70请求）。全局未读和消息列表汇总实际均为 dm=2、dm_single=2；没有底部独立字段。仅新增默认开启的 weibo_message_aggregate_badge，精确GET/200 api.weibo.cn 的 /2/remind/unread_count 根和 /2/direct_messages/user_list 的 .unread_count 两个数值字段置零，不改变会话未读、消息内容、系统通知、其他未读分类及推送请求；不调用已读API。上部汇总数字也可能消失；仅真机能验证显示。两路原先均命中外部核心脚本且已有不同过滤；用户确认另有两个第三方微博插件，先停用二者再使用自研。禁止覆盖、加载或分发第三方源码。jq 1.7 原始/改写共4真实响应和边界共53项断言通过，70请求仅2命中；原开关、Script、Rewrite及MitM保留，新增1开关/2精确jq。正式订阅原址不变，生产 dpl_9eu27J3B7LtRzU8qFsVb9RJkfCbr READY，72/72线上HTTP200；68文本资源SHA1一致，4图片HTTP200且对应旧源UID不变，71非目标源UID一致。仅目标SHA1由 41d427772d28e7adc4fead56b1e81708825f6595 变为 258940450e5a6a4afeb55eb0b0b2acbaf0cd6d14。关闭该开关精确回退，旧生产 dpl_DbC6ufr6Q8zHfLs8zabqvWu9ripL 与 before.plugin 保留。未真机验收。无原始HAR、个人信息入仓。
[专项档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-01/weibo-message-badge-0954)。

## 2027-01-01 10:13 北京｜微博全部消息未读角标隐藏
用户明确授权全部隐藏（含会话数字）。09:17:24原始HAR1556，09:58:45及09:59:48抓包助手真实兼容索引；上一版最新响应的dm/dm_single已零但真机底部红点仍显示，实际会话未读2及1。此次沿用同一个默认开启开关 weibo_message_aggregate_badge，标签改「隐藏全部消息未读角标（含会话数字）」。精确GET/200 /2/remind/unread_count：仅显式消息汇总字段数字置零；/2/direct_messages/user_list：同样聚合字段、current_dm_unread及每个第一层user_list[].unread_count 数字置零，完整保留会话、正文、ID、排序、其他字段与服务器未读状态。新增 /2/remind/group_unread 精确结构覆盖，仅 count 置零，force/default不变（实包原为0，未声称非零正例）。不递归通杀，不调用标已读，不改后台推送、账户设置、动态/首页未读、其他非消息字段；其他46开关、旧规则、2个Script和MitM原样。jq 1.7 67/67断言通过：09:17完整原始/改写5真实响应，09:58/09:59共4真实字段投影（后两份为脱敏抽样，非完整HAR），70请求仅3匹配，异常与未知类型放行，保留正文及长整数ID，关开关原样。不保证本次底部UI消失，待真机。正式订阅原URL，生产 dpl_9LQ2Fbfg8h6KfMyHXuQbhsMfMeG9 READY，72/72稳定HTTP200；68文本SHA1一致，4二进制图片HTTP200且源UID未变，71非目标路径及UID全部相同。目标SHA1 c0482abdd695348be619d2c311241d78f0a704c5，上一版SHA1 258940450e5a6a4afeb55eb0b0b2acbaf0cd6d14。关闭独立开关即恢复未读UI字段，亦可只恢复 before.plugin（09:54版）；旧部署 dpl_9eu27J3B7LtRzU8qFsVb9RJkfCbr 保留。不公开原始HAR及个人信息。
[专项档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-01/weibo-all-message-badges-1013)。
