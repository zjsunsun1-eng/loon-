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

- 2026-12-15 19:34 北京时间：V2继续排查开屏及播放前广告，实际重读HAR1334/1335/1337合计1661请求。13次 monet/comm_resource/get 均空列表；getvinfo 的 al.ai 为音轨结构，不能删；config.ab.qq.com 的 adsplash_online_network/adsplash_online_Jce_Request_package 是事件采样配置，不是广告开关。未定位可安全独立处理的开屏、播放前广告数据，不改播放、奖励、统计配置。发现剩余独立瀑布流广告：外层字段6为 waterfall_feeds_module_mergeid，内层字段11为 waterfall_feeds_section_mergeid，section ID 精确匹配外层ID+_section，唯一卡片的Any类型为AdFeedInfo且business=ad、pgdt.gtimg.cn、ad_type同时存在才删除整个广告模块。V2新增置顶默认true的 waterfall 开关，保留V1原三个开关和规则。Node回放三份HAR中723个HTTP200/base64根路径响应（223/257/243），单开waterfall修改2/2/5份，全部开关修改9/11/5份；新开关关闭与V1字节级一致，全部关闭0修改，重复处理无新增变化，总长校验0错误；5份异常通过外层catch原样放行。最新HAR 5份响应共7个此类候选模块，字符串存在不证明实际UI广告展示。源码 txvideo.js commit eb2c483e1f8f4f945d9d044470acbc4d89445588 blob 1fee53eaf44475beda29282614682655bb55941e（本地测试文件Git hash一致），txvideo.plugin commit 2e574fd75ef93ab6b8517afd238286cc08b1edce blob dff5962fe7c607c68ec376d52f39c1d6d82342ac。预览 dpl_8hNQHCMLLNi4xJn7G4WcLqCy9zxy，正式 dpl_4FF3tsoKHekc4SUDVwYjwXAzg7sE READY，正式域名正确，两文件HTTP200且全文与GitHub一致，其他19文件UID不变。订阅不变 https://loon-sunsun.vercel.app/txvideo.plugin，JS v=20261215v2，回滚点 dpl_7f9frqsoDp2YGYmWEbQTf27z8A5u。V2真机待测；下一步若开屏或播放前仍出现，分别从冷启动前/点击播放前抓包至广告结束，配合截图时间，排查专用响应或缓存来源。原HAR不上传。

- 2026-12-15 V3：用户反馈仍有广告，提交HAR1338（496条请求）。确实读取1338，发现响应索引273、298均为 i.video.qq.com 根路径 getAdDetail 请求对应的 mod_trailer_ad 独立广告模块，后者含白银之城。封包0x0930，偏移14/15=1/0，保留原头部除总长外所有字节；仅在专用头标识、唯一顶层字段1、允许的元数据字段、mod_trailer_item、AdFeedImagePoster、business=ad、pgdt.gtimg.cn、ad_type 全部匹配时删除字段1，其他字段字节级保留。新增置顶默认开启 trailer 实验开关，不放宽旧规则的封包条件，不修改视频播放接口。四份HAR本地Node回放956份（223/257/243/233）；V3新增命中仅1338的索引273、298，关闭新增开关与V2输出一致，全部关闭与原始响应一致，新增命中重算长度、保留其他字段、重复运行不再修改，全部通过。V3真机未验证，不能断言开屏或播放前广告解决。源码 txvideo.js commit c8514d93673b08071117d1755933c03dad8ed87f blob d634246e640d479624b094b3e449590c0982a62d（与本地测试源码Git hash一致），txvideo.plugin commit a07fabe089bfa87c72473b21522644086a37a525 blob 7f175d7a30fde969acd5c17b903a173e90651571。预览 dpl_2NSiNHfLwZQkWWzzfzreVBpzEL4y，正式 dpl_59j7UW5FPsNv59hvdvr5vPbd9QKz READY，正式域名已指向该部署，两文件HTTP200且与GitHub一致，其他19文件UID不变。订阅不变，回滚点 dpl_4FF3tsoKHekc4SUDVwYjwXAzg7sE。原HAR及个人数据不上传。

- 2026-12-15：用户要求先回滚上一个版本进行真机对比，V3→V2。生产域名已回到 dpl_4FF3tsoKHekc4SUDVwYjwXAzg7sE READY；其他19个文件UID一致。txvideo.js 恢复 V2 blob 1fee53eaf44475beda29282614682655bb55941e，恢复commit 20c81d720db10f40b98d8f3f764193bd5d90d977；txvideo.plugin 恢复 V2 blob dff5962fe7c607c68ec376d52f39c1d6d82342ac，恢复commit e22a988c197be6e71e6cceb5d853d28d65e7e484。两文件正式HTTP200且与GitHub逐字一致。恢复四个开关及v2 JS参数。V3部署 dpl_59j7UW5FPsNv59hvdvr5vPbd9QKz 保留备查，用户未说明具体异常，不判定V3失败原因；等待V2对比反馈。后续新生产部署需核实域名指向，必要时promote（rollback可能停止自动分配）。订阅地址不变。

- 2026-12-15 真机对比反馈：用户报告 V2 无截图中的播放详情页理财通广告，而 V3 对比时该广告重新出现；开屏、视频前倒计时广告仍有。截图显示元宝播放前广告（54秒后可跳过）、详情页理财通广告容器及周边内容广告标记。当前实际核对正式部署仍为 V2 dpl_4FF3tsoKHekc4SUDVwYjwXAzg7sE，GitHub 两文件为 V2 原 blob；前一轮要求切回V3未实际执行，故用户真机当时使用的具体脚本版本尚待核对，不能断定V3规则直接造成回归。保留 V2 作为稳定基准，暂不恢复V3或改动成功规则。后续分别针对开屏和播放前抓包，标明出现时间及Loon当前版本，优先识别专用广告数据而非屏蔽播放接口。此轮未改插件或部署。

- 2026-12-15 19:57：V4基于V2（未恢复V3）。用户分开提交HAR1339（259请求，约12秒）及1341（143请求，约12秒）。实际读取两份及旧1334/1335/1337/1338。1339索引143为HTTP200、515871字节MP4，ffprobe 5.018秒720×1280，抽帧确认为白银之城开屏素材；148为同素材重定向。旧1334索引274抽帧亦为白银之城；1335索引42/313/325与1337索引32/350可抽帧，确认为携程丽江酒店播放前素材。共同路径 /vmind.qqvideo.tc.qq.com/<token>/svp_1050/gzc_1000173_<id>.f<number>.mp4；限定HTTP、IPv4或已见apd-ugcvlive.apdcdn.tc.qq.com及上述路径，使用Loon 3.5.1+ Rewrite条件语法 reject(404)。新增置顶默认true ad_media开关；保留V2四开关、JS原样，未修改播放接口、权限、倒计时字段。六份HAR共2559请求，正则匹配13条（2/6/3/0/2/0），其中7份可抽帧素材为上述广告；其余为重试/部分文件等，不能保证未来所有同类路径皆广告，真机待测。1341未捕获广告MP4请求，VideoDetailService包含AdFeedInfo及business=ad但未证实对应实际广告，不扩展过滤；该抓包时间不足完整播放前倒计时，不能确认元宝素材或广告计时逻辑。阻断素材可能仅使广告变黑、仍倒计时或重试，出现异常关闭ad_media。正式 txvideo.plugin commit 50a0071ecf6894cda6de47a34c1e9da89124ddfb blob 5b370883da113e393ed53806c88c880a53e0893c；JS仍为V2 blob 1fee53eaf44475beda29282614682655bb55941e。预览 dpl_AUyiqUvU7cQKebxZSQ7G1TQi1P4H，生产 dpl_9jpqwNMVeE1dj2jcKfNmGBp3X4dV READY，因回滚后自动分配暂停已promote，核实正式域名正确、两个文件HTTP200与GitHub一致、其余20文件UID不变。回滚点 dpl_4FF3tsoKHekc4SUDVwYjwXAzg7sE。原HAR及视频不上传。

- 2026-12-15：用户明确放弃自研V1～V4并要求直接移植ZenMoFiShi方案，已重新安装其支持的APP版本（具体版本未提供）。新正式插件仍名腾讯视频净化，保留原作者署名，原订阅不变。上游 ZenmoFeiShi/Qx/Txvideoad.js 固定commit 051d63e2f5e17aabcf051dfdb7dc0c75a6a125c8、blob b5cd570d3db7f0eb2a6d08de9729ee38d2039a89。未发现LICENSE，故不重新分发上游整份源码；新增自有兼容loader txvideo-zen-adapter.js，手机仅从固定GitHub raw URL读取源码并本地缓存，长度32184及FNV校验（非密码学哈希），将Loon Uint8Array body转换为QX bodyBytes并将结果转换回body。无HAR或请求数据发送给GitHub；源码获取失败、校验不符或异常原样放行。保留青少年保护，不启用上游两个修改青少年保护分支。两域名REJECT、5个脚本入口与原作者配置对应，rdelivery使用文本模式，其余二进制。原V4规则不再调用，旧txvideo.js保持文件不变备查。5个模拟运行测试通过：文本响应修改、首次下载缓存、下载失败放行、无效JCE放行、合成开屏RPC请求修改及二进制返回；未在Loon真机验证动态执行、上游下载或实际广告效果，未声称真实HAR回放通过。首次运行需要能访问raw.githubusercontent.com。插件commit 0589bb45cc3b77c0d62676a4fcf849a64f973977 blob ab0c458e82b3c9b5fc68c12449328f4fb80f1d1c；loader commit 2086f13cd064ff23cf39d0998e86b009f7061f41 blob 48bd68ae1aac9d29911b961405122d5322f0a808。预览 dpl_RMZ8wdFG7spuNse49GvbcehM3ekT，正式 dpl_PA6zXNMC5Aq6YPG6uzW5FUoVmP9o READY，正式域名正确，两文件HTTP200、全文与GitHub一致，原其他20文件UID不变。V4回滚点 dpl_9jpqwNMVeE1dj2jcKfNmGBp3X4dV。未找到可靠官方图标直链，保留无icon。真机先更新原订阅，关闭其他腾讯视频插件并冷启动，观察开屏、播放前、正常播放及栏目。

- 2026-12-15：用户反馈原作者方案移植及另一作者方案均未见效果，要求删除腾讯视频净化，终止当前开发。不能据此断言所有广告协议已失效。正式部署 dpl_35xTHC9qQmFFwnTETevVwJcPsxAC READY，域名指向正确；txvideo.plugin、txvideo.js、txvideo-zen-adapter.js 均已移除，实测HTTP404；其他19文件UID完全一致，虎扑/小黑盒HTTP200。GitHub main 删除上述三个运行文件，删除commit分别6f3d024232bae857e61ced1f2cf0720e6b3136bc、e79483c06d72ab2dd059c63366558a342d906e73、9dcd36c69112816ac9016b551efed6b24c695ec8。保留历史提交、开发档案及旧部署供将来明确授权后参考，禁止自动恢复、继续测试或重新发布。手机本地插件需用户删除，未远程操作手机。

- 2026-12-16 09:05：用户要求直播间微信球迷群引流推广净化，独立开关置顶默认开启。HAR1350实际177请求，零基112条（第113条）page_10/20.json，live_pid=-9并非广告专用（正常直播也使用），故严格匹配user_chn=直播、text_url为m.zhibo8.com/appurl、mini_program_type、编码contact路径及type=siyu。新增fangroup开关和单条jq规则，覆盖page_N及lit_page_N；原有livepromo不动。实际jq回放4个列表24条，仅删除目标1条，其余23条对象完整保留；真机待测。发现GitHub与线上仅小图脚本URL不同，保留线上Vercel URL并同步仓库。commit d9e487badd60718f3090c1f75bb4920d2a439a8d，blob 3210cf9ccad73b2259338110b17e22603d41d875，正式部署 dpl_CMdAPEecqVmRK6EZDGsDckwF4QE9 READY，HTTP200全文一致，其他18文件UID不变。回滚点 dpl_35xTHC9qQmFFwnTETevVwJcPsxAC。原HAR不上传。


## 2026-12-19 06:58 北京｜微博独立测试版真机未通过

- 用户真机截图显示正文下方、转发/评论/点赞栏上方的「广告」卡仍在（素材与初次截图不同，同位置）。现有 Vercel 测试版源 `ead851ad`、部署 `dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm`。此前 9/9 是模拟结果，仅证明脚本在样本条件下工作，不证明实际命中。没有本次广告出现时的 HAR 或脚本命中日志，无法判断是其他来源、字段不符、缓存还是规则竞争。
- 保留失败记录，不合并正式版，不扩大到整域/整个评论接口，不仅凭创意文案判定，不重复发布同一规则。下一步仅需从打开微博详情前到广告出现的一次最小抓包，核对该轮实际广告结构与规则命中；保留分享、正文及评论，不上传原包或敏感信息到公共仓库。无部署改动。


## 2026-12-19 07:04 北京｜微博实包定位与测试订阅更新

授权的本次单页 HAR 已还原，5 片、5,549,823 字节、65 请求（57 微博相关）。同一详情接口 3 份响应中，广告位都在 `pageHeader.data.items`，没有旧规则依赖的 `adType`。真实结构为 `is_ad_card=1`、`is_detail=true`、`promotion` 对象，且分别为 wboxcard/236（有视频对象）与 card/222（有反馈按钮对象）。只删除该路径严格匹配的两个结构，原正文及其余字段保持原始 JSON 字节片段，不按文案、素材、用户或宽泛编号误删。HAR 不入仓，临时文件清除。

实包回放 3/3 各去一张，62 条其他请求原样放行；合成断言 8/8（含大数字原样保留、错误路径、缺标志）；无真机复测。开关及最低 Loon 3.5.4 (1028) 不变，官方图标 HTTP 200。源 03e7e6d1；独立 [Vercel 测试订阅](https://loon-sunsun.vercel.app/weibo-detail-ad.plugin) 原地址，部署 dpl_DRozadyoqQMggLx99PcUqR7w2MPM READY，21 个在线文件比对通过，只变微博插件和脚本。回滚：关闭独立开关或撤回至 dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm（完整保留发布快照，不动其他插件），未合并正式版。待用户在 Loon 刷新后重新打开微博详情。


## 2026-12-19 07:16 北京｜微博 V3：解决 Rewrite 与 Script 冲突

用户反馈此前微博详情广告仍在，要求独立复核。重新读取 HAR1358（5,549,823 bytes，65 请求），零基 11/32/60 原始与改写后响应各三份：已有去热搜 Rewrite 删除 itemid=top_searching，三次 _loon.rewrite 均含该规则、_loon.script 均为空、modifiedResponse=true。广告仍在 pageHeader.data.items，原始5项、改写后4项，均含一张目标广告。Loon [官方 Script 文档](https://nsloon.app/docs/Script/script_v2/) 明确响应正文 Rewrite 命中会禁止 Response Script；[Rewrite 文档](https://nsloon.app/docs/Rewrite/rewrite_v2/) 说明匹配 Rewrite 可依序执行。因此旧 JS 即使离线正确也可能完全不执行；这不是证明 V2 已在该次抓包安装。改为原生 response.json.jq，沿用 V2 两种严格广告结构与同一开关 detail_ad 默认 true，MITM api.weibo.cn、最低 3.5.4(1028)、官方图标均保持，不触及评论接口。未知结构兜底原语义；旧 JS 文件保留但不再调用。jq 1.7 本地实包 6/6（原始+改写各3份）精准去一张，其余结构及大数语义相同；与既有去热搜 Rewrite 两种顺序 3/3 一致、幂等、负例6/6，65请求URL仅3条命中。Loon 自身 jq 实现和 UI 尚待真机确认，不承诺成功；图标旧版已验证、本轮直链重新访问受限，原样保留。源测试分支 test/weibo-detail-ad-20261219 commit 449dd9887c2cbe0032102b96f6d0cb254690f4fe blob 3aa3074d55ea5f5e856ad5515d67df7c80ed1603，经 GitHub 回读匹配；Vercel dpl_Cuq3xaiDn7w8yK9B9NxAGpjXyZnr READY，正式域名指向正确，独立订阅 https://loon-sunsun.vercel.app/weibo-detail-ad.plugin HTTP200 与源码完全一致；21文件仅目标插件 UID 变化，其他20文件含旧JS不变。单次部署，未碰 GPT Translate。回滚：关独立开关或恢复 dpl_DRozadyoqQMggLx99PcUqR7w2MPM（仅在无后续生产变化时全部署回滚）。待刷新原订阅、原微博插件保持开启、重新打开详情页，观察广告、热搜、评论和正文；若仍失败，检查新 HAR 的 _loon.rewrite 和 _loonOriginal，而非重复修改 JS。原包不入仓。

## 2026-12-19｜专项校准第一轮：离线通过
运行 [固定源码的诊断回归](calibration/README.md)；对故意破坏的规则必须出现预期失败。记录源码 blob、正反测试、异常放行；独立记录历史 HAR、模拟、新真机证据。

## 2026-12-19｜第二轮专项离线校准
已完成[第二轮离线校准](calibration/round2/README.md)：第一轮固定版本复跑 15/15，第二轮 24/24，四类故障注入均被检出；输入和答案已分开，待独立盲测。未改插件、未部署、未做真机，也未转入正式开发。

## 2026-12-19｜第四轮离线故障演练完成
[四个工单](calibration/round4/README.md)均以故障版先失败、候选版再过同一断言完成。故障版 8/14、候选版 14/14，五次单点故障均检出；旧 15/15、24/24 回归通过。仅隔离模拟，下一轮待交接方提供未知故障源码与独立断言。未改正式插件，未部署，未做真机。

## 2026-12-19｜第六轮综合离线实战已交卷
[隔离配置、处理器、故障差分和回放日志](calibration/round6/README.md)已提交。故障版 0/14，候选 14/14，旧 62 项回归通过；多故障、空增量、304、重复键、深嵌套、大响应与精确数字均有独立断言。均为隔离自测，待评审用未公开输入验收。未改正式插件或订阅、未部署、未做真机测试。

## 2026-12-19｜第六轮补训已交卷，待独立复验
[两个评审失败项及补训证据](calibration/round6/remediation/README.md)已归档。旧答卷在新用例 8/13，补训候选 13/13；三次故障注入均被检出，原第六轮 14/14 与前轮 62 项回归通过。原答卷、隔离插件和正文改写未改；仅修诊断。等待评审复验，不进入第七轮，不部署、未做真机。

## 2026-12-19｜第七轮真实配置前置审计已交卷
[只读审计器、固定来源、合成日志和下一次真机验收清单](calibration/round7/README.md)已归档。12/12 审计组通过（14 份逐响应摘要），三处故障注入均检出，旧 89 项回归通过。未执行未知脚本、未开展真实新广告处理或真机测试、未改正式插件及订阅、未部署。待独立评审。

## 2026-12-19｜第七轮补训已交卷，待独立复验
[补训代码、差分和运行日志](calibration/round7/remediation/README.md)已提交。缺失/未知配置与明确空配置分开；日志和结构均需有效同交换 ID；禁用未知规则、缺字段、版本不符和矛盾日志均有负例。旧答卷在 10 项新增回归只过 2 项，补训 10/10；三次故障注入均检出，旧 101 项全部通过。原答卷与实际插件不动，未部署、未抓包、未测真机。待独立复验，不进入下一轮。

## 2026-12-20 09:44 北京｜虎扑新闻底部足球球队卡片
- 真机截图确认漏网。[诊断与回归档](plugins/hupu-team-cards-2026-12-20.md)：现网只过滤既有 23/30/31；同一新闻公开网页详情显示独立的球队卡 `cardType=24`。本次只在既有 refactor 响应与 article_tags 开关下按球队卡结构过滤，不基于标题/球队名单。六篇公开页面字段回放与合成回归通过；无对应 App HAR，待真机。部署状态另记录。

### 2026-12-20 09:49 北京｜用户真机通过
- 用户确认原新闻文末的足球球队卡片已经去掉。确认范围是本次复现的目标标签，不扩称所有虎扑新闻或其它功能已真机复验。
- 本轮输入为用户截图、虎扑同篇公开网页的数据和真机文字反馈，未收到或读取该新闻的 App HAR。后续只有实际解析且辨认出目标 App 的 HAR，才回执「收到，已读取虎扑 App 的抓包」。
- 本条仅补文档，不修改规则或重新部署。

### 2026-12-20 09:53 北京｜补读同次 App 实包，纠正此前仅按截图处理
- 09:41 上传已成功且已授权；初次排查没有先检查私有收件记录。现用既有还原工具完成分片与原文完整性校验并确认虎扑 HAR：137 条请求，其中 112 条属虎扑相关域；不保留本地恢复副本，不把原始 HAR、鉴权、私有链接或会话内容写入公开仓库。
- 同一条新闻的 App refactor 成功响应是已被旧 Rewrite 处理过的样本：4 条 Rewrite、0 条 Script，仍残留 1 张 `cardType=24` 足球球队卡。旧版、新版分别回放：目标 1→0，另两份空卡正常样本 0→0、0→0；完整对象比较除了目标卡片数组没有别的改变。与发布后的真机反馈相符。无需变更规则或重发部署。
- 今后收到涉及抓包的反馈，先检查近期已授权上传；完成还原并识别 App 后先回执，再分析。没有找到或暂不能打开时，分别说明查找状态和具体阻塞，不把「当轮未读」说成「用户没上传」。

## 2026-12-20 10:03 北京｜虎扑推荐流 AI 工坊
- 两份可读实包都查到独立的工坊入口证据，但推荐流没有目标小程序卡载荷；保留规则和正式部署，等待可复现数据。[实包档](plugins/hupu-ai-workshop-feed-2026-12-20.md)。

## 2026-12-20 10:09 北京｜虎扑 AI 工坊推荐卡
- 新实包定位 `aigameforge`，原生规则回放 6/6：移除 1 张，保留 49 张普通帖；普通帖子详情未发现拦截证据。[证据、测试、故障对照](plugins/hupu-ai-workshop-feed-2026-12-20.md)。

## 2026-12-21 06:01 北京｜微博净化 05:55 版补档（不部署）

| 时间（北京） | 真机截图或用户回执 | 只能证明 |
|---|---|---|
| 12/21 05:08 | 微博「我」页可见区域中，八宫格、最近看过的人（含组件提示）和任务区不见；账号和右侧导航可见，「更多功能」仍在 | 合并前的旧「我」页版本，圈选三块在这次真实页面显示中已消失；不代表所有页面/账号 |
| 12/21 05:16 | 用户确认 Loon 刷新订阅成功 | 先前 500 当时已不再阻碍更新；不是页面过滤通过 |
| 12/21 05:47 | 用户反馈铁粉横条仍在；同次新 HAR 的两次评论请求均命中旧「微博评论区广告」 | 真机冲突已定位，新脚本未运行；不是新规则误删或真机通过 |
| 12/21 05:49 | Loon 真机截图可见版本日期 05:43、署名 @The Last of Us，三项「我」页开关开启 | 旧 05:43 版的元数据与开关显示通过；不证明该时刻实际执行了每个开关 |
| 12/21 05:55 合并后 | 尚无可核验的真机回执 | 正式回读与源码比对通过；六项行为、旧插件停用后详情/评论效果均尚待逐项真机确认 |

- 05:03 圈选三块：原始完整响应 5→2，三份增量原样；新开关关闭的 4 份与上一版逐字节一致（运行 50679487297 / 156381568584）。
- 05:11「更多功能」：最新实包一份，两个既有设置组合下各只删一行，关闭新开关与旧结果一致（50680426295 / 156384495050）。
- 铁粉：3 个实包及加入两类旧广告的 3 组对照，均只额外删除铁粉提示（50683433240 / 156393995347）。05:47 两份实包 22→21、10→9；真机记录是旧脚本先命中（50684342205 / 156396852115）。
- 详情：V4 先前为 10/10 实包、30/30 离线；热文指数和分享横栏此前实包通过。见[历史](../../../plugins/weibo-detail-ad.md)；不把早期版本的证据算成 05:55 新真机。
- 05:55 合并本身：四条规则及开关键/默认值按行对照保留，正式 HTTPS 读回四条、六开关、署名日期，发布回读运行 50685138274 / 156399382003，两个 JS UID 未变。05:55 之后没有独立真机验收记录。

完整核对与快照：[微博净化接手与回滚](snapshots/2026-12-21/weibo-cleanup-0555/README.md)。

## 2026-12-22 04:44 北京｜微博净化评论文字与二级广告

实包/模拟区分：151 条实际抓包请求（完整性校验通过）；主评论共9份原始/改写后真实响应，72/72开关组合通过，2个独立页面的提示字段（原始和改写后各2）仅清空 tip_msg，不删除组件或改变其他字段；旧铁粉关闭/开启行为按上一版对照。二级回复2个真实响应各原始/改写后，23→20、8→7，jq 1.8.1 四份实包/四组负例通过，使用稳定广告结构，不依赖旧 Rewrite 后才出现的 ad_from_comment。两项须真机验证。
- 原始/改写后实包不同，私有运行 50894894185（job 157100272900）与 50894572649（job 157099173287）；04:36 初版失败回滚见 [04:44 最新接手与回滚快照](snapshots/2026-12-22/weibo-cleanup-0444/README.md)。线上分发不是 Loon 真机通过。

## 2026-12-22 04:52 北京｜微博净化独立荐读卡片

04:48 上传的实际 HAR 完整性校验通过，82条请求；4份有datas的回复原始响应共9个普通广告、1个荐读，04:44真机改写后9张普通广告已消失，仅荐读剩余。71个普通回复原顺序与内容保留，唯一变化为原有外部 jq 补加 ad_from_comment；未发现 ID 数值或其它字段变更。另一份无datas、只有comments的增量完全不变。主评论一份20条正常评论对象逐一完全相同，仅按既有规则过滤铁粉/广告，本包未捕获30天提示；用户04:53解释该提示已去掉，发送评论仍待单独真机确认。
新开关 weibo_reply_rec（默认开启，置顶），沿同一路由独立原生 jq，严格匹配与普通广告相同的多重结构，唯一不同 adType 精确等于「荐读」；不改先前8个开关、主评论 JS、其它规则和MITM。最新5份回复的原始/改写后10响应×4种开关组合，40/40，两个规则顺序互换结果一致；普通广告9张、荐读1张（不双计原始/改写后），其余数据不变。
- 私有运行50896143940 / 157104532813（抓包字段），50896291298 / 157105035478（40/40）；正式回读50896539609 / 157105892873。用户确认提示去除，不等于评论发送测试。

## 2026-12-22 05:01 北京｜移除拉黑提示空条

用户真机已确认 04:52 的荐读消失且右侧评论按钮能发评论；04:59 反馈拉黑提示文字清空后，带 × 的整条仍占空间。05:01 改成仅删除严格匹配的 `detail/comment_header_tip`（类型值 0/0＋原警告文字序列），不删除按热度、正常评论、入口或其它空白组件。沿用 `weibo_block_tip` 默认开启；使用新版本化脚本路径，04:52 的旧脚本字节保留。匹配旧真实原始/改写后 9 份主评论响应、72 个开关组合，去掉两个警告（原始/改写后共四次），其它字段和所有正常行均与基线旧逻辑一致。节点格式未知则不扩展。真机待确认新版本空占位消失及评论发送。

单一 Vercel 原订阅不变，源码 08bd4a8ce42b7116aed06db5b98d5c24cf786e51，生产 dpl_HfWFk9tftLvHfk62RDRjT7AUTVhj，回滚 dpl_GR49BWmYL1epBYEhMPUmCfZUiMpY 或只恢复 04:52 主订阅，旧 JS 一直保留。27 个文件，25 个旧文件完全不变，仅主插件变化并新增脚本。 正式 HTTP 回读 28/28，两个目标正文与源码逐字节一致。实包回放运行 50897877858（157110515072），发布回读 50898040907（157111041955）。

2026-12-22 05:02 北京时间：用户真机确认 05:01 版带 × 的空提示条已去掉。本回执只确认提示条，不把它当作本版本发送评论的单独复测。不改规则、不部署。

## 2026-12-22 07:05 北京｜帖子标签与罗伯特总结

维持原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin。新增四个独立且默认开启的实验开关：帖子下方热搜讨论、热文指数（含爆文）以及作者橱窗；评论列表中的罗伯特总结卡片。三个标签只在首页、详情和详情转发的指定帖子数据对象中删除已证实的 tag_struct 元素。罗伯特只删除评论响应 items 中 title、类型、scheme、opinions 均吻合的 card/236，继续使用原评论脚本路径的运行方式，改用独立新版本化脚本。保留原广告、荐读、拉黑提示、铁粉逻辑和其它开关；不改评论提交或正常评论。未匹配的格式保留。

277 条真实抓包请求；20 份首页/详情/转发原始或改写后响应 × 7 种非空标签组合，140 次通过；16 份主评论原始或改写后响应 × 16 开关组合，256 次通过。分别在现行/原始响应命中热搜 1/1、热文指数 1/3、作者橱窗 1/1、罗伯特总结 2/2；同一抓包的原始/改写不是不同页面。正常内容、互动、数组顺序、非目标字段及大整数回归；VM执行与实包回放不是 Loon 真机。二级回复规则未改。热搜实包命中详情转发，首页的同形标签按同一严格判据，未在本包证实首页热搜实显。

源提交 `ddfcbde1f9fd10c409bd789f5a7f3d5e50b509ad`。Vercel `dpl_BTMHjtcsA3XQzFZT9aCNiFnqfPet` READY，原域名 28 个公开资源 HTTP 200，26 个旧非目标资源逐字节不变；主订阅、新脚本及三个带版本参数脚本请求按预期比对。官方图标 HTTP 200，最低 Loon 3.5.4(1028) 不变。手机上待刷新后验证四类 UI 和评论入口，不标为真机通过。回滚：独立关闭对应新增开关，或用 05:01 冻结主插件，仅恢复微博文件；整站若无更新才可回到 `dpl_HfWFk9tftLvHfk62RDRjT7AUTVhj`。

[实测与回滚快照](snapshots/2026-12-22/weibo-cleanup-0705/README.md)

## 2026-12-22 07:16 北京｜铁粉横栏、相关推荐、快捷评论框及商业评论

原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 不变。07:05 四项已获用户真机确认；保留全部旧逻辑。新加四个默认开启且可独立关闭的开关：详情铁粉参与互动横栏、详情相关推荐作者卡、首页两种快捷评论框、明确带商业标记的博主购买评论。铁粉只识别详情卡片 227 + 按钮“评论”及两个精确 guide 字段；相关推荐只处理有对应标题和结构的 143/10 作者分组；首页只关闭 feed/status 两种 comment_guide，不修改已有评论按钮、底部互动或正文。

图 3 的目标是普通布局的博主回复，但数据有 commercial_id=1 并附 url_type=39、origin_object_type=adFeedTextLink 的“官方购买链接”。匹配作者、两个商业信号及已证实际跳转类型才隐藏主评论卡，不按第几条、是否置顶或仅有链接区分；未核到置顶标记。实包只有一条满足，另一条有同名购买链接但无商业标记，正常保留。子回复、发送接口和上一版脚本文件都不改。

实包共 386 请求。16 份首页/详情相关响应中 22 个单规则与 6 个组合顺序通过；9 份主评论 × 32 开关组合通过 288 次，VM 走 Loon 入口、反例和幂等另查。目标链实包有 Script、无覆盖它的 Rewrite；正常评论、Loon 入口、大整数字段与原语义回归。原始和改写副本各自统计，不当不同帖子。07:16 仍待真机使用反馈。

源 `fee52e068085af62f10b5383d4b06806f8256218`，部署 `dpl_ARWWT3k6fUkpMGfVsWFQBcUdGfS8` READY；同域29个资源实际读取 HTTP200，比对27个旧非目标资源不变；三个带版本缓存参数脚本核对一致，官方图标 200；只改主订阅并新增专用脚本。仅回滚微博文件，或分别关闭开关；目标前一全站部署 `dpl_BTMHjtcsA3XQzFZT9aCNiFnqfPet` 仅在其他应用未再发布时才使用。

[实包与回滚快照](snapshots/2026-12-22/weibo-cleanup-0716/README.md)

## 2026-12-22 07:50 北京｜补齐微博相关推荐和评论变体

原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 不变。继续原开关，不加新开关：① 详情“相关推荐”下的原生作者卡照旧，新增严格匹配内外均标广告的 Card10 WBox 作者组；② 首页的 `comment_guide` 增加“这里在等你的评论哦”文案，普通发评按钮仍不触及；③ 商业评论保留 07:16 判据，并额外仅在博主主评论**整条仅为该广告短链**、具有同一 `adFeedTextLink`/类型39/微博购物跳转、并有同一个博主的明确店铺回复时隐藏该条。缺失商业证据时不凭链接、排名、文案或所谓置顶删除。本轮目标不是下面另一整条首页荐读。

240 请求新实包与 386 请求旧实包；22 次首页/详情改写对比，16 份真实主评论响应×32 开关组合共 512 次，精确新增命中一条广告评论；包含普通讨论追加文字、无博主店铺回复、非广告链接及非博主反例。抓包原始/改写为同一次网络交换副本。手机实测仍待确认；07:16 实包的旧条件在回放保留。

源码 `ec09f418e4a870fc2bc4bf10c3636d0d140378ec`，生产 `dpl_65CEimvZYUnKQdEc6zTyjDFjFynX` READY；原地址 30 个资源均 HTTP 200、28 个旧非目标资源逐字节不变；主插件、新脚本、带版本的三个脚本入口均回读。图标 HTTP200，最低 Loon 3.5.4(1028) 不变。旧版 `dpl_ARWWT3k6fUkpMGfVsWFQBcUdGfS8`；仅回滚微博主文件或关闭对应开关，其他插件发布后不得回滚整站。

[实包与回滚快照](snapshots/2026-12-22/weibo-cleanup-0750/README.md)

## 2026-12-22 08:02 北京｜微博首页品牌推荐广告

新增独立默认开启 `weibo_feed_brand_ad`，只过滤推荐流已确认的品牌广告卡。真实抓包 4 份路由响应回放、12 个合成反例通过；原订阅线上 30 份资源已回读，29 份不变。手机效果待确认。[详情和回滚](snapshots/2026-12-22/weibo-cleanup-0802/README.md)

## 2026-12-22 08:12 北京｜补齐首页品牌广告变体

08:08 上传的真实抓包含两次 Apple 广告响应。现沿用原开关，补一种有明确平台标记的广告结构，不按广告主或文案拦截。联通回归通过，未匹配的普通内容验证不变；地点标签未在本包复现，未改。30 个线上资源已回读，29 个非目标文件不变，手机真机待验。

[回放和回滚快照](snapshots/2026-12-22/weibo-cleanup-0812/README.md)

## 2026-12-22 08:18 北京｜过滤首页「荐读」广告卡

新增独立默认开启的 `weibo_feed_rec`，只隐藏首页推荐流内有平台双主题「荐读」标题及商业标记的整张卡。普通推荐、视频、评论入口、二级评论荐读开关、Apple/联通广告规则不变；地点标签未涉。08:12 上传的新实包与三份旧实包复测；手机验证待确认。

[回放和回滚快照](snapshots/2026-12-22/weibo-cleanup-0818/README.md)

## 2026-12-22 08:27 北京｜补齐首页显式标记的图文广告

08:22 上传的包内，目标卡在首页 API 的原始与当前两份正文均存在。它不是仅本地缓存：现行分支要求品牌来源或 `page_info`，该卡两者均未满足，双主题标题实际为「广告」而非「荐读」。

[测试与回滚](snapshots/2026-12-22/weibo-cleanup-0827/README.md)

- 第五阶段 [双项目离线报告](loon-practice/phase-5/README.md)：36/36 合成及独立复核；HAR target 与档案总交换分开；长整数原字节保护回归；不计 Device Pass。

- 小黑盒第六阶段 [离线结果](loon-practice/phase-6/RESULTS.json)：真实 HAR 1327 仅确认已有相关搜索与活动类型；游戏库穷举和基准仅模拟，未运行 iPhone，不计真机通过。

- 第七阶段 [游民星空离线结果](loon-practice/phase-7/RESULTS.json)：1,416 条主路径字符串 A/B 与 6 条独立广告 jq；19 组合成，设备 0。无证据支持视频广告被解决。

## 2026-12-22｜性能、内存与稳定性门禁
[P15](loon-practice/phase-15/README.md)保存 68 条 Node、9 条 codec 兼容回归和 6 个盘点断言的记录；7 原始响应保留 174 个片段，不等同于手机耗时。独立发现回调分母与单场景延迟门禁漏洞并复验补正。正式程序未改。

### 2026-12-22 虎扑第三方源码专项对照（只读维护）
- [Cloinhc 虎扑 vs 自研完整对比](third-party-research/hupu-cloinhc-2026-12-22/README.md)：锁定双方源码及线上资产；20 个独立合成场景断言通过，未新增原始 HAR 回放、Loon 引擎或 iPhone 验证。保留自研、禁止叠加；优先关注推荐直接接口及赛事逐项过滤证据，湿乎乎放行和所有既有真机待办保留。无正式插件、MitM、Vercel 部署或设置变更。

## 2026-12-23 06:16 北京｜奇游加速器净化初版（候选待生产回读）
5个默认开关，06:08实际HAR 166交换，602实包断言/672合成通过；保护登录、会员、加速及游戏数据。热游推荐与热门榜共用接口、常用工具本地客服待真机。详情、回滚、源码见 [奇游加速器净化](plugins/qiyou.md)。

## 2026-12-23 06:20 北京｜奇游加速器净化已发布（待真机）
- 源码 commit `2d99eaf42aa54aa41765d433a119ef277b74f08c`，订阅 https://loon-sunsun.vercel.app/qiyou.plugin，SHA256 `4479b637d6d8689bc8d10c73b17814c3c216296be7abe727e6ee25c28eec866e`，4564字节。
- Vercel生产 `dpl_qsjWbXqYZjsHfgyDePQja24kDgUK` READY、主域32资源逐一HTTP 200及SHA匹配，31旧资源字节全不变，仅新增 qiyou.plugin。旧部署 `dpl_2MK3XC1G3rnHxiph2ytcmaiSWatj` 保留，回滚优先删除本新插件或关闭对应开关，不影响既有项目。
- 06:08上传HAR已读取，602实包断言与672合成断言通过。默认开启五项；热游推荐与热门榜共用请求，可能同时清空热门榜；个人中心客服可能由本地硬编码，待真机，禁止宣称完全成功。无客户端会员/加速/登录修改。


## 2026-12-23 06:50 北京｜虎扑圣诞大战活动栏目
06:47 HAR 140交换/49虎扑JSON，导航完整响应38项，精确 gamexmas/圣诞大战整项删除后37，余项不变。独立默认开关 `home_christmas_tab`，旧40开关、49规则、JS、MITM不变；66组合及反例通过，真机待验。[复验与回滚](snapshots/2026-12-23/hupu-christmas-0650/README.md)。


## 2026-12-23 06:59 北京｜虎扑兼容测试版转正
用户确认昨日测试体验尚可并授权；完整合并42开关、50原Rewrite、2脚本，今日圣诞大战保留，独立推荐r3字节不变。见 [转正与回滚](snapshots/2026-12-23/hupu-promote-0659/README.md)，合并版真机待验。


## 2026-12-23 07:24 北京｜虎扑双会员整排再核（8.2.78）
- 用户新截图要求去红单会员/虎扑会员整个原生卡排；读取 07:22:28 实际 HAR，416交换/374虎扑/73 JSON。4份个人中心 lego/data GET200 都是 mine page 且 cards=[]，两张会员卡仍在截图；4份 bplapi/user/v1/more 返回 vipInfo/redVipInfo 形状同8.2.77；仅 redVipInfo 多业务标识字段（不记录值），无明确布局显示控制字段。themis/ab 只命中既有 vipswitch_ios/vipswitch_v38。会员页面 /api/vip/red/member/center/status 与 /api/vip/userInfo 等属于独立会员详情/商品配置，showSubscriptionEntry 非主页面整排行为证据，绝不改变订阅、SKU、身份或权益。
- 旧七轮删除/null/空对象/全局开关/isShow=false未能隐藏整排。本次没有新的可证实主页面容器控制字段；判断原生布局很可能由本地创建，但未反编译/真机新规则，不能声称已证明永远无解。不重复旧方案，不改正式0.2.0、MitM、账号、客户端、Vercel；保留全部原有功能。仅脱敏结构汇总，原HAR、账户及其他私密值不提交。此次私有收件1个短Linux任务成功，不触发GPT Translate。


- 2026-12-29 11:12 北京｜直播吧竞猜及球迷群推广：11:08:38 上传 HAR1519 共77请求，零基45、75同一文字直播页命中两类各1项，均live_pid=-13。竞猜仅匹配 m.zhibo8.com/appurl 的独立 type=quiz_live 查询参数与 -13；新增置顶 livequiz 默认开启。球迷群原 fangroup 保留 -9 及其他严格多字段条件，新增 -13，保留开关及旧标签。原 livepromo、评分、比分、评论、直播文字、其他路径、Script、MitM、现有120px图标HTTP200和订阅不变。10个实包列表96对象，4开关组合40次、幂等及负例共88断言；默认去除2个竞猜、2个球迷群重复响应中的目标，92正常对象原样，真机待验。源码 74d9895031ecc63151efa0510953c5c690fd96af，blob 747587045131b9ff75eef51327f2112b7f6db713。生产 dpl_3crTCY5F2bk4wKMqFbMK9CXF3Zsr READY，原 https://loon-sunsun.vercel.app/zhibo8.plugin HTTP200、SHA1 250bd9359cc79e12688900d47d1c99457919389d；69个部署资源逻辑路径及UID核对仅目标文件变化。旧部署 dpl_BeqTVta1aYtLPhbGjktXHGQ7JPd2，回滚优先关闭 livequiz/fangroup 或在最新站点单文件恢复旧UID，其他插件发布后不得整站回滚。Actions 0；原始HAR不上传。[脱敏证据和校验](https://github.com/zjsunsun1-eng/loon-/blob/74d9895031ecc63151efa0510953c5c690fd96af/development/tests/zhibo8-20261229-live-quiz/receipt.json)。


- 2026-12-29 11:17 北京｜**竞猜模块修复第二轮**：11:16:10上传 HAR1520 共69请求，零基45 page_10/1380.json 明确新版 livequiz 已匹配但竞猜仍显示，比赛第四节的 live_pid=4，与11:08第三节 -13 不同；因此不是缓存或增量路径缺失。只删除原 livequiz 的节次条件，以原 host/path 精确独立查询参数 type=quiz_live 定位整体模块，不依赖标题、图片或节次，原 fangroup、livepromo、其他开关不动。两实包24列表195对象，206断言、实际移除3竞猜与2重复群推广对象、保留190正常对象；覆盖 -13 与4真实值、全部模拟节次、非目标query、异常和幂等。11:12真机未成功，11:17待真机。源码 fc551bfdec4bf0fc3124bffa484b842aad60feed，blob 0b1c43d6744460b7d2c7cdb1523fff8eab705427；生产 dpl_E4Xp1QqJ87U4NwzCwDeTuK3sDjnA READY，69资源UID仅zhibo8.plugin变化，新SHA1 a3db3086224d736838d8d2f872a133af72c6e119，原订阅不变；回滚关 livequiz 或仅恢复旧文件。原始HAR不上传，[脱敏证据](https://github.com/zjsunsun1-eng/loon-/blob/fc551bfdec4bf0fc3124bffa484b842aad60feed/development/tests/zhibo8-20261229-live-quiz/receipt-1520.json)。


- 2026-12-29 11:22 北京｜**球迷群模块修复第三轮**：11:21:24上传 HAR1521 共60请求，零基35 page_10/1480.json，第四节 live_pid=4，「登蜜集结」推广其余身份/深链与第三节一致，11:17旧fangroup仍有节次限制。去掉节次判断，保留原严格 broadcaster=直播、m.zhibo8.com/appurl、mini_program_type、contact路径及siyu标记，整块移除，不按标题或号码通杀；livequiz保持11:17版。三实包27个列表219对象，230断言，3竞猜及3群推广重复响应目标被去除，213正常对象逐项相同；覆盖真实-13/4、合成各节次、非推广链接、异常及幂等。11:22真机待确认。源码 514bedaae149999da5090a4c3f7ebcfe5a1acc4d，blob 2f691a15a9b3c689795d675ecd8806537729322a，生产 dpl_DrB5h1n5LLy7hjSJc8ZfcseVRzT3 READY，69个资源逻辑路径/UID只目标变化，SHA1 23b52488ffda48d158045c4ff05692aa571e7e27，原正式订阅不变，旧部署 dpl_E4Xp1QqJ87U4NwzCwDeTuK3sDjnA。回滚单文件或关fangroup；原始HAR不上传。[脱敏回放](https://github.com/zjsunsun1-eng/loon-/blob/514bedaae149999da5090a4c3f7ebcfe5a1acc4d/development/tests/zhibo8-20261229-live-quiz/receipt-1521.json)。

## 2026-12-31 16:53 北京｜虎扑0.2.7 首页图片布局独立实验
16:46:17上传HAR1549（8,016,768字节/264请求），零基216首页hotList 8条帖子，图片对象只有width/height/url/type/is_gif，无单独大小图模板；同版12月25日19:44:18 HAR1463（324请求）一致。实际检查两份themis GET /ab?app_version=8.2.81 HTTP200，1549#246 CLIENT 551项、1463#316 CLIENT 548项，唯一 bufferstyle2025 字符串0；poststyle=2、feed_params=1、bigcardclick=0、IOSImageQualityPolicy=1均不改。仅基于名称推测布局候选，未获真机因果证据，不承诺小图。用户明确继续。新默认开启独立 compact_feed_layout，严格GET/200/8.2.81/CLIENT.entryNum一致/唯一k及精确字段形状，只改该v 0→1，其他字段原样；仅新增精确themis.hupu.com MITM域名，保持其余域名、广告、开屏、帖子、原图和开关。真实回放2份、畸形/重复/幂等/精确URL共606断言通过；未实测Loon引擎和设备布局。正式0.2.7 blob 8a289ac1e2d173192f8b9fe35f42401d8fe5007e，Vercel dpl_7JAS6MeEHUhLhBJUAmfDFGV19KwE READY，72/72线上字节及UID通过，71非目标不变，原订阅不变。关闭新增开关回滚（客户端如缓存需重新启动）；旧版单文件备份保留。无原始HAR、个人配置或帖子正文上传。[证据与回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/hupu-feed-layout-1653)。
