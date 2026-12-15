# Loon 永久开发档案

初建：2026-12-12（北京时间）。基线：[7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e](https://github.com/zjsunsun1-eng/loon-/commit/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e)。档案不参与插件运行。

证据等级：A＝本次直接读取的源码、提交、脱敏抓包结构或部署元数据；B＝用户明确真机反馈/原聊天可见记录；C＝恢复的历史摘要或此前助手结论，待原始证据复核；H＝假设；缺失＝没有足够记录。部署成功不等于真机成功。

## 测试标准
- 测试前：记录 App、Loon 版本（用户未给则缺失）、正式开关/测试开关、抓包编号及时间、原始截图。区分同一文件重复上传；不要假定抓包代表服务器原始响应。
- 控制变量：先独立测试，旧规则冲突时仅关闭对应开关；必要时关闭正式净化抓原始对照。冷启动、页面入口、返回/分页/刷新、深浅色和正常功能均按目标验证。不要无必要要求卸载/重装、清缓存或登录退出。
- 验证链：HTTP200/规则命中/结构变化只是技术验证；UI消失且正常内容仍可用才是真机成功。截图及用户明确反馈记录为 B。无反馈标待确认。必要时验证脚本是否缓存、启用 MitM、复写、脚本和 regex。
- 成功后：将已测试规则原样合并，改用户指定默认值，保留其他功能；正式版再验证，关闭/删除独立测试插件避免双重修改。

## 已验证的有价值方案
- 虎扑 1207/1208 空增量 → 1209 JS 改版本号0 → 1210完整列表与隐藏/排序。顺序稳定、播放保留目标；真机确认两个开关。
- 虎扑专区先清背景/球队，申请变查看版主，清 adminList 后两个专区实测净化；搜索提示清 result.list 成功。
- 直播吧：按明确 news 数据类型删大图展示字段，不删除文章，右侧小图真机成功。
- 游民星空：异常放行、非空 feed 保护、评论不误删；印象笔记：二进制精确协议匹配；小黑盒：按栏目边界处理空隙。后3的具体逐轮用户反馈需补证据。

## 失败不再重复
- 虎扑 video_support=0 未隐藏频道；原生 request.url.replace 在该轮没有观察到参数修改，JS 成功。会员卡片七轮失败及清缓存，详见 hupu.md；不能据此证明未来所有版本绝对无解。
- 虎扑图片宽高、比例、CDN 缩放、HTML 样式无可靠布局改变；CDN 缩小只模糊，恢复画质。原生固定布局是可能原因，非已证明。
- 倒数日绿色数字关插件也可能清除，点击消息后清除，不能把相关性当因果。
- B站漫画购买弹窗冲突：关闭/拆分通用 blockAds 后恢复，避免误伤购买及资源。直播吧大范围第三方合并曾回滚，单项验证优先。
- 早期游民星空本地中文脚本路径疑似空白，原因未完全验证；不要将脚本被识别等同已执行。

## 记录模板
日期北京时间；插件/版本；App/Loon版本；证据级别；抓包编号（无原包）；需求/预期；实际接口和字段；修改摘要/commit/部署；原始及改后数据形态；真机反馈；正常功能回归；状态（成功/失败/待验证/搁置）；原因（证据/假设）；下一步与回滚点。禁止把未发生测试写成成功。

- 抖音抓包诊断：1231/1232/1233缺核心业务，用户多次报错；临时全局禁UDP443后1236捕获306条且播放正常。记录为用户实测改善，不推广为所有APP必然有效。压缩请求先检查magic，Zstandard使用支持的解压工具；未知二进制/签名不得盲目重写。

- 2026-12-14 17:08 北京时间：HAR1306 实际读取 2,657,701 bytes/111请求。曼城 /topics/192 HTTP200，tab 四项 lastest(2),newest(1),24hoursHots(4),digsh(3)，tagShowDefaultTab=lastest，tagShowDefaultPosition=2，topicZones=[]；三次帖子列表请求 tab_type=3/4/2，耗时78/103/69ms。抓包开启时快，未确定关闭抓包慢的原因。V4新增曼城专用默认开启开关，只删除榜单与精华、保留两种排序和默认字段；其他专区沿用V3，两正则互斥，不改发布按钮或列表。实际HAR jq回放验证仅tab改变，保留两项；真机未验证，整栏隐藏仍未实现。源码 development/tests/hupu-forum-layout-v4.plugin commit e2489568e08b58a70c65b1c26c35f2c5db5e19b1 blob ec2dca471d49fe1b88692049a77ec0a5d65ac898；部署 dpl_5yK5RLsHAZgZKEAfq2emcrqsciUm READY/HTTP200，在线源码一致；原订阅 https://hupu-forum-layout-test.vercel.app/forum.plugin，回滚V3 dpl_8vJqR9TnwGeNCuGkekRgWro5jFt3。正式35开关插件未改。待确认榜单/精华、全部与排序栏显示和正常刷新。原HAR不上传。

- 2026-12-14 17:22 北京时间：用户反馈V5目前还行并明确要求合并正式版。新增 forum_tabs、man_city_tabs、wet_forum_tabs 三个默认开启开关，35→38，原规则及开关不改；仅复制V5三条互斥规则。GitHub commit a434292fca621a10b1263db09bf6118398bd4817 blob ad823890c206973f603d9d12714767eb0f85658a。首次发布 dpl_8h5QFh12juTxPKw85Hn5hw1rtCrE 发现8个非目标文件HTTP内容不一致，立即回滚 dpl_9ndK741jF2r7tjMYia9VPyxnx7Mo 并确认35开关恢复。改用原文件UID引用构建预览 dpl_69YxNjq7Pc8vH9BKcC7ffj22aHLP，18文件仅hupu.plugin UID变化；由预览重建生产 dpl_2NdEeWjDtQhHhaCbpvgRexLGrnTe 并promote，READY，正式订阅HTTP200，源码一致，38开关，其他17文件UID与原部署一致。正式订阅 https://loon-sunsun.vercel.app/hupu.plugin；独立V5仍可回退测试但合并后应停用避免重复规则。用户反馈为初步正常，未证实整栏隐藏或加载卡顿永久解决。保留旧生产回滚点。

- 2026-12-15 13:10 北京时间：用户反馈关闭抓包时湿乎乎常白屏，开启后正常，要求排查插件冲突及抓包模式差异。HAR1322 实际读取31802863 bytes/363条；三次 /topics/getTopicThreads topic_id=177,page=1,tab_type=2 均HTTP/2 200/code=1，10帖，ad_flow=[]，2737761/2737729/2737692 bytes，460/476/649ms，receive=322/337/346ms；三次 /topics/177 109/97/96ms，tab仅lastest(2)/newest(1)，默认lastest。抓包可能为改写后数据，不能认定原始ad_flow为空或关闭抓包时协议。正式38开关源码与线上一致，发现 forum_ad 对大列表总做jq重写。稳定性V1完整克隆正式版，新增第39开关 wet_list_passthrough 默认true，开启时仅 topic_id=177 列表跳过原forum_ad jq，关闭恢复；其他38开关、规则和脚本保留。实际正则测试177前后参数不命中、1770/192/无topic_id仍命中。独立替换测试需暂时停用正式虎扑净化，不与V5重复启用。源码 development/tests/hupu-stability-v1.plugin commit 371b506d92b448038331b1459840b5c267f70382 blob b39ea278b1a806f1017c10401a03c584911abbf7；另独立网络测试 development/tests/hupu-transport-v1.plugin commit 9926b22b199b720d8176d03dfdef8e9f28ce88aa blob 9b1be140ff391f32e08f00a4e7ddd893601face6，仅AND DOMAIN bbs.mobileapi.hupu.com + PROTOCOL QUIC REJECT，尝试回退TCP，非全局UDP禁用，不等于开启抓包，未证明关闭抓包使用QUIC。先单测正文放行，失败再恢复正式版并单测网络插件。两份及旧forum.plugin 同项目部署 dpl_GFXhtbJojTJL7yABZULGJsad8AfA READY，三个URL HTTP200且分别与源码一致；https://hupu-forum-layout-test.vercel.app/stability.plugin 和 /transport.plugin。正式订阅未改，V5回滚 dpl_HrckhT847ciybky5cywb3D5UpPJB。待真机关闭抓包多次冷启动测试；不要上传原HAR或私人内容。未能证明其他第三方插件无冲突，需实际配置/失败请求或开关对照。

- 2026-12-15 13:16 北京时间：用户截图反馈文章底部9个球员标签未去掉。HAR1323 实际读取5102730 bytes/175请求，/3/8.2.77/threads/refactor/{id} 返回 code 字符串200、success=true、data.cardList 9项，均 cardType 数值30，title 顺序与截图一致；原 tagInfoList 已为空。另一 refactor 样本 cardList 为空。V1独立球员标签测试，默认开启 player_cards，仅匹配 refactor 数字ID路径，成功响应数组中过滤数值30，其他类型、正文、搜索词、评论接口不改；实际jq回放9→0、空数组不变，比较整份JSON仅目标数组变化。源码 development/tests/hupu-player-tags-v1.plugin commit 8826162ccf989971c6ead834fc8ed2aa1278802f blob c1edb5153ecd689f4cac1bfd38187762aaed5fae；独立订阅 https://hupu-forum-layout-test.vercel.app/player-tags.plugin，部署 dpl_BxndFDoCJYR4jEGUwX8D44rBYoJf READY/HTTP200，四个测试文件在线源码均一致，之前三份不改，正式38开关不改。可与正式或稳定性测试其中之一配合，待真机验证多条新闻与正文链接；成功后并入现有 article_tags 开关，不新增正式开关。原HAR不上传。

- 2026-12-15 真机反馈（B）：用户明确反馈 https://hupu-forum-layout-test.vercel.app/stability.plugin 能正常打开湿乎乎话题区。稳定性V1正文放行方向初步成功；其余38开关保留，新增 wet_list_passthrough 只针对 topic_id=177 的列表响应绕过 jq。此反馈未单独确认抓包开关、备用 transport 插件开关、重复冷启动次数及长时间稳定性，故不宣称根因已证实。无需立即引入 QUIC 拦截；保留稳定性V1源码与订阅，等待正式合并指令或进一步验证；球员标签修复仍单独待测。正式38开关保持不变。

- 2026-12-15 13:20 北京时间：用户截图反馈魔术、76人球队标签漏网。HAR1324 实际读取8115756 bytes/134条；/threads/refactor/{id} 成功响应 data.cardList 两项，均数值 cardType=31，title 魔术/76人，与截图相符；tagInfoList=[]；另两份 refactor 的 cardList 均为空。本地 jq 对三份实际响应验证 2→0、0→0、0→0，完整对象比较仅目标数组变化。V2在V1原开关及精确接口基础上过滤数值30与31，其他卡片、正文、评论不改。源码 development/tests/hupu-player-tags-v2.plugin commit 3e650bb3f0aae114121c6221599c029ae716632f blob 9331877952342ea010ea95d9cb32d1cb98258e68；部署 dpl_LhgkPw8JmskxSfnimnAmB8kCxmzw READY，四份测试订阅HTTP200且分别与源码一致，稳定性V1和网络测试不改。原订阅 https://hupu-forum-layout-test.vercel.app/player-tags.plugin，回滚点 dpl_BxndFDoCJYR4jEGUwX8D44rBYoJf。正式38开关不改；待真机确认球员与球队标签，成功后与已反馈正常的稳定性V1合并正式版。原HAR不上传。

- 2026-12-15 13:25 北京时间：用户再次反馈湿乎乎话题区正常，并明确要求将湿乎乎稳定性与球员/球队标签修复合并正式虎扑净化。正式 hupu.plugin 保留原38个开关及原始规则，新增默认开启 wet_list_passthrough（仅 topic_id=177 的 getTopicThreads 跳过 forum_ad jq；关闭恢复旧规则）；将标签V2精确 refactor 数字ID接口过滤 cardType 数值30、31 的规则挂到原 article_tags 开关，保留原 tagInfoList 规则，不新增标签开关、不引入 QUIC 网络测试。逆向差异校验仅上述改动及时间戳，39开关。GitHub commit a66786c246e62f947c130acd6d713731b6c094de blob 1e0a4985324a972e2d9855c9098661f161a6e7ae；采用原文件UID复用，预览 dpl_CrWwjeMoWrUxM7RRj2fTHV9qb5ox READY、HTTP200、源码一致、18文件仅hupu.plugin UID变更；生产 dpl_CfhgZRvuMxwCHSTNVmXts4qZKsEg READY、正式域名指向正确、HTTP200、全文与GitHub一致，其他17文件UID不变。原正式订阅 https://loon-sunsun.vercel.app/hupu.plugin，回滚点 dpl_2NdEeWjDtQhHhaCbpvgRexLGrnTe。独立测试订阅保留备份但正式更新后应停用避免重复规则。湿乎乎真机反馈正常，根因及长期稳定性尚非严格证实；用户未逐项明确确认球员/球队标签真机效果，按其明确合并要求发布，仍需正常阅读复核。原HAR不上传。

- 2026-12-15 16:49 北京时间：用户要求隐藏虎扑帖子正文与评论间整条「全部回复/默认/最新/最早/最亮」栏及占位，保留正常评论。HAR1330 实际读取2225361 bytes/61请求；两份传统 /threads/{id} HTTP200 根对象均 canScoreSort=1、defOrder=asc，offline_data.data 为对象；两份 refactor 详情 moduleConfigList 无回复栏模块；两份 getsThreadPostList 请求 order=DEFAULT_SORT、sort=0、page=1，返回2/13条回复，无栏显示字段。截图对应帖子标题未在本包中找到；分析基于同专区另两帖。canScoreSort 真实语义及整栏是否由原生视图控制待确认。独立V1仅在传统数字ID详情、已存在 canScoreSort=1 且符合结构时置0；本地jq对两份实际响应回放，完整对象比较仅该字段变化，defOrder/回复数/分页不动。源码 development/tests/hupu-reply-sort-v1.plugin commit 241e236cc456b537dad56c1473ab67ba0929ba45 blob 7b3850496fd5da1e7bdd30581f18d1a9cb1dcfed；部署 dpl_6kNTyan7oqmndW8ferwDMuWgFxd2 READY/HTTP200，在线全文一致，原四份测试文件UID不变，独立订阅 https://hupu-forum-layout-test.vercel.app/reply-sort.plugin。正式39开关不改。该实验可能只影响评分排序或完全无效，不能宣称整栏隐藏。真机确认标题、排序、占位和正常评论加载，失败则停用，不删除回复数组或伪造回复数。原HAR不上传。

- 2026-12-15：用户明确要求今后常规净化修改直接合并正式插件，新增实验开关置顶、默认开启，异常可关闭或回滚。已在 development/AGENTS.md 追加覆盖旧独立测试默认流程的约定并回读校验。本轮将回复排序栏V1原规则与 reply_sort_bar 开关原样合并 hupu.plugin，开关位于第一位且默认true，39→40；原39开关、规则、脚本不变，逆向差异校验通过。GitHub commit 0bcde5ce762f6803e54060a035c67498a7add469 blob 19e21deb78f4fb8eeace869fc54a8b66f4e5cd3c；复用原文件UID，预览 dpl_CHRn5fGbYPBQifV5TuD3XxvLyJP8 和正式 dpl_83R3m5pjJTV1EMbNx1idY5QgXZEZ 均 READY，正式订阅 https://loon-sunsun.vercel.app/hupu.plugin HTTP200、在线全文与GitHub一致，18文件仅hupu.plugin UID变化，其他17不变。旧生产回滚点 dpl_J95nkZ19bZUJ2dYppL3i2kK3bVcs，独立测试订阅可停用避免重复规则。本轮仅验证发布与规则合并，整栏隐藏效果仍待真机，不能宣称已成功隐藏；异常关闭首个开关即可恢复旧行为。

- 2026-12-15 16:56 北京时间抓包 HAR1331，用户截图确认回复排序栏仍在（真机失败）。实际读取6728638 bytes/478请求；4份传统 /threads/{id} HTTP200 根 canScoreSort=0、defOrder=asc，offline_data.data.defOrder=asc；5份 refactor 详情 moduleConfigList 均仅 jfb/topic/redpacket/title/user/content，无回复栏模块；4份 getsThreadPostList 响应未发现独立栏显示字段；检查 config/app、config/h5、themis AB、相关资源及捕获文本，未定位可靠栏显隐控制。说明修改后的字段值已出现但整栏仍显示，不能据此证明原生布局绝对不可修改；目前倾向客户端原生视图。无新的可靠可测方向，不改 defOrder、不清空评论或伪造回复数，不重复 canScoreSort 实验。按用户已授权可回滚约定仅撤销失败开关/规则，GitHub hupu.plugin 恢复13:25基线，commit 2621d553c02e5f7db262aa5412d3d45e2530b2c2 blob 1e0a4985324a972e2d9855c9098661f161a6e7ae；原39开关及功能保留。回滚生产至 dpl_J95nkZ19bZUJ2dYppL3i2kK3bVcs（含小黑盒14:22更新），已对比其他17文件UID均相同，正式订阅READY/HTTP200、在线全文与GitHub一致、39开关且无 reply_sort_bar。Vercel回滚可能暂停自动域名分配，下一次生产发布须检查域名实际指向并按需promote。独立V1保留历史，不再启用。原HAR不上传。若以后获得原生布局控制证据或用户明确要求客户端UI修改再研究。

- 2026-12-15：腾讯视频净化 V1，用户授权独立制作并发布。实际读取 HAR1334（578条）及1335（561条），i.video.qq.com 根路径484份base64响应；识别0x0930封包，16字节前导，偏移4大端总长度、偏移8大端头长度，余下protobuf wire fields。三个默认开启开关：feed仅删除 normal 列表内Any Module且存在 mod_adfeed、ad_card_type、business=ad及pgdt.gtimg.cn标识的模块；carousel仅在 carousel_focus 内删除 _ad_insert_mix_block 且有ad_info、pgdt.gtimg.cn标识的项目；detail仅删除outerPaster且有business=ad、ad_type及pgdt.gtimg.cn的模块，其他详情广告容器尚未覆盖。保留未修改字段原始字节，重算嵌套长度与封包总长，格式异常原样放行。Node VM对484份真实响应回放，全部开关开启修改20份；单独feed 8、carousel 13、detail 4，全部关闭0；3份解析异常通过外层catch原样放行。修改结果总长一致，重复处理无新增变化。未改getvinfo、会员权限、开屏及播放前广告；不保证所有广告消失或真机播放兼容。源码 txvideo.js commit 4d5d6ac3e2bafd41f9290eed016f45408a8c01c3 blob 85c2e959026a1ec9b2d31faaa57409e420985553，txvideo.plugin commit 799c74f9537a42383476022d96c1486234600eed blob 176985556806b85953b54b54b9a17e37ca309758；预览 dpl_EhzjswY5pUFZPZyFkoVt1HAM4mop，生产 dpl_7f9frqsoDp2YGYmWEbQTf27z8A5u READY，正式域名指向正确，两文件HTTP200且全文与GitHub一致，旧19文件UID完全保留。独立订阅 https://loon-sunsun.vercel.app/txvideo.plugin，JS https://loon-sunsun.vercel.app/txvideo.js?v=20261215v1，回滚点 dpl_82gxVRqKn3PMhgxRFVGimGNt8ppa。暂未取得可靠官方高清图标直链，V1无icon。建议停用旧腾讯视频去广告插件再冷启动测试首页、NBA集锦、详情页及正常播放，出现异常可独立关开关或停用本插件。原HAR不上传。

- 2026-12-15 V1 真机反馈：用户确认首页广告已消失，NBA 集锦正常播放。保留已成功的 V1 首页净化及播放兼容逻辑，不改现行订阅/脚本；后续单独优化未确认项目（开屏、播放前及详情页广告）。实际检查 HAR1337（21970592 bytes，522 条请求），i.video.qq.com 245 份 base64 响应，仍含 mod_adfeed 字符串2份、_ad_insert_mix_block 字符串2份、pgdt.gtimg.cn 字符串5份、白银之城字符串3份；字符串存在不等于实际展示广告，不能据此盲目删除。svv.video.qq.com 有9份HTTP200、3份HTTP100；结合用户反馈确认此次集锦可正常播放，非全量播放兼容验证。旧第三方 txvideo.plugin 订阅请求仍返回404，建议停用失效旧订阅。当前 V1 源码和线上部署不变。原HAR不上传。
