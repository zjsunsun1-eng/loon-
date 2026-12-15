# Loon 永久开发档案

初建：2026-12-12（北京时间）。基线：[7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e](https://github.com/zjsunsun1-eng/loon-/commit/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e)。档案不参与插件运行。

证据等级：A＝本次直接读取的源码、提交、脱敏抓包结构或部署元数据；B＝用户明确真机反馈/原聊天可见记录；C＝恢复的历史摘要或此前助手结论，待原始证据复核；H＝假设；缺失＝没有足够记录。部署成功不等于真机成功。

## 当前生产基线（A）
- GitHub：zjsunsun1-eng/loon-，公开仓库，main；源码版本以 Git commit/文件 blob 为准。
- Vercel 主项目：loon-sunsun，公开稳定域名 https://loon-sunsun.vercel.app/ 。当前部署 dpl_5UW4SpTc458aFmXYd9cC5nPdsG5K；2026-12-12 11:24 虎扑版。项目/团队 ID 可通过已授权 Vercel 工具查取，不保存认证凭据。
- 主服务器18个文件；原路径不变：bilibili_manga_banner.js、bilibili_manga_test.plugin、daysmatter.plugin、gamersky.js、gamersky.plugin、heybox.plugin、heybox_store.js、hupu-icon.jpg、hupu.plugin、hupu_nav_request.js、index.html、ithome.plugin、sunlogin.plugin、yinxiang-icon.png、yinxiang.plugin、yinxiang_promo.js、zhibo8.plugin、zhibo8_compact.js。
- 正式独立订阅：域名根路径 + daysmatter.plugin、gamersky.plugin、heybox.plugin、hupu.plugin、ithome.plugin、sunlogin.plugin、yinxiang.plugin、zhibo8.plugin。漫画正式订阅 https://b-manga-clean.vercel.app/manga.plugin ，与仓库 manga.plugin 完全一致，部署 dpl_FSXaSLLjk7cPPsmUQ4NV81Ajubwr；主项目 bilibili_manga_test.plugin 与独立 https://manga-banner-test.vercel.app/banner.plugin 均为横幅试验，后者部署 dpl_CMH18WKLizy97EKsVzP2q6Fr19GD。详见 SOURCE_INDEX.md。
- 测试域名：hupu-search-hint-test.vercel.app/hupu-search-hint.plugin；hupu-topic-clean-test.vercel.app/hupu-topic.plugin；hupu-video-tab-test.vercel.app/hupu-video-tab.plugin；hupu-image-size-test.vercel.app/hupu-image-size.plugin；hupu-vip-card-test.vercel.app/hupu-vip-card.plugin。前3已合并相关成功规则；后2停止测试。当前仍可访问性需实时核对。

## 安全部署及回滚
1. get_project 确认目标、当前生产部署；list_deployment_files 取完整文件清单和 uid。正式更新前获取所有线上文件，不能只用 GitHub 备份重建（已有不一致）。区分 repo 根路径与 Vercel 清单 src/ 前缀，按实际项目上传路径，不复制 development/ 进去。
2. 文本用 web_fetch_vercel_url，解析工具 JSON 包装再取 text；确认200、全文及预期长度/版本。历史 get_deployment_file_contents 可能截断较大内容；图片确认完整 base64 或复用已有文件 sha/size，不能用截断内容。确保所有原文件逐字节保留，单独新增/修改授权范围。
3. create_deployment target=production 对正确项目；独立试验用测试项目。更新时间北京时间分钟；脚本 URL 加 ?v=YYYYMMDDHHmm；如部署配置支持，测试资源 no-store。部署后 get_deployment READY，再 fetch 稳定域名（必要时 cache bust），核对实际 #!date、规则和脚本内容。比较 old/new 全树 uid，仅授权文件有变化。
4. GitHub 同步实际正式源码（若两边已有差异先记录并核对，绝不静默覆盖）；同步档案。失败时明确线上与备份状态，勿伪称成功。
5. 回滚：先核实旧部署 READY/完整文件及用户要求，Vercel 支持回滚或重新部署已验证的旧文件。注意平台的 rollback 可能改变自动分配，核对官方文档。整项目回滚会撤销其他插件后来更新，优先只恢复目标插件及匹配 JS，保持其他文件。GitHub 用新提交恢复指定历史版本，不强推删历史。核验线上再告知用户更新 Loon。

## 已知回滚点
虎扑 08:12 dpl_4mKj2JAXgpFeaamk3AmQtmVSmqg8；08:22 dpl_HVbPGwyUaXkCTJcpP8KfCmqmnPVo；08:44 dpl_FY6wR3hH2JzuvopjFMYEMyrJZwyS；11:24 dpl_5UW4SpTc458aFmXYd9cC5nPdsG5K。旧版 12-11 18:10 dpl_EhrwfSvamwgLmEmPue6U2oWJsvHR（历史记录）。核对前不要直接回滚。档案建立只提交 GitHub 文档，不触发主动 Vercel 部署。

## 本地迁移说明
2026-12-12 经项目列表重新确认主项目 loon-sunsun、漫画 b-manga-clean 与独立测试项目存在。上述部署 ID 来自原档案的历史核对；迁移不重新发布，线上状态以每次实际查询为准。原仓库和生产包 JS 引用存在已知差异，按 SOURCE_INDEX.md 核对。私有归档与 development/ 均不进入部署目录。

- 抖音独立测试V1：关闭 gamecp_explain_card_tag_status_enable (true→false) 与 gamecp_promote_card_ui_style_config.atmosphere_view_enable (1→0)，两个默认开启的独立开关，仅匹配 webcast.amemv.com/webcast/setting/；保留其余字段，未验证真机或整个卡片隐藏，不修改频道请求。订阅 https://douyin-clean-test.vercel.app/douyin.plugin，部署 dpl_AijVLbNMjFpedVYndQJh2QhrkVKg，READY/HTTP200；源码 development/tests/douyin-v1.plugin，提交 0344a64657e465a2c90100097d145dcb4a51c9f9。待用户重启抖音观察卡片及直播播放。其他正式插件未动。

- 抖音 V1 图标更新：引用 Apple CDN 官方抖音 APP 图标，规则/开关不变，订阅地址不变。源码 development/tests/douyin-v1-icon.plugin，提交 74d4d7242a677f7530d3c127ca037057a7b5a5d8，部署 dpl_CKCoRvdECptRtvMcR1pkv7FeMMgL，核验 undefined/HTTP 200，源码一致=true。真机测试仍待反馈。

- 抖音 V1 真机反馈：卡片仍在。重新读取 HAR1237 共580请求，两次 setting HTTP200，tag=false、atmosphere=0、feature=0，入口过滤配置仍原样。V1仅证实字段改写，未实现卡片隐藏。V2 独立实验：保留V1两个开关和图标，增加默认开启入口过滤开关；仅当原 is_ad.rule_value=[1] 且 forbid rules=[["not_douyin_game"],["is_ad"]] 时改为 [0,1]，其他字段不变。假设布尔型广告标记0/1均可匹配禁止条件，实际逻辑与范围未知；观察正常游戏入口是否受影响，异常关闭新增开关。不修改直播流、频道或正式插件。源码 development/tests/douyin-v2.plugin，提交 bf1b823cb82b778d901510ee3ca92be7e5a40c1f，部署 dpl_CY44HjiuReZfAYiKafZhhY5YoS6e，READY/HTTP200，在线一致=true。待真机验证。

- HAR1238 真实读取 62,581,678 bytes /384请求。V2 setting 返回 is_ad.rule_value=[0,1]、tag=false、atmosphere=0；用户截图卡片仍在，V2界面失败。两份 enter_backend 59334字节响应采用十进制长度+LF+protobuf帧，分别第14/15号（零基）帧含 backend_cardinfo_request，路径 2/1/2/2/1/1/1/5/20 为JSON，card_type=5、mp_id存在、extra.start_btn_text=立即玩。V3新增默认开关，仅对精确匹配的卡片删除路径2/1/2/2/1/1/1，重算祖先和帧长度，保留未知字段/其他帧，异常放行。JS使用Loon官方binary_body_mode及$response.body。保留V1/V2开关仅为独立测试对照，未证实有效。未执行JS实包回放，待真机验证。源码 development/tests/douyin-v3.plugin、development/tests/douyin-v3-card.js；提交 f17f431742b7abef1dbb55b605a7105e5580fb98、a575af2b0bf9daced8c1861e925b3f87e99d9434；部署 dpl_FazPefhvGQURsqEKRFhV6VS1geFn，READY，线上文件一致=true。不修改正式插件或视频流。

- HAR1239 实际读取 68,143,309 bytes /395请求。用户确认V3游戏推广卡片消失。4次 enter_backend HTTP200，其中两份非帧响应23199字节，另两份帧响应56492/56493字节，各含 backend_cardinfo_request 一次；四份均未发现 UTF8“立即玩”。两次 setting tag=false、atmosphere=0、is_ad=[0,1]。V3整体真机成功，但不能仅凭此证明JS单独有效。V4精简验证版移除V1/V2三个配置开关及Rewrite，保留V3 JS原样及图标、订阅地址、单个默认开启开关。源码 development/tests/douyin-v4.plugin，提交 9a4f64f29c672e3c02833d9f33ed4ef75df8e3c8，部署 dpl_52Mnq8M2Yr38tiRotQnTNatX6avZ，READY，线上两文件一致=true。V3成功回滚点 dpl_FazPefhvGQURsqEKRFhV6VS1geFn。待V4真机确认，失败可恢复V3；频道隐藏仍未解决。

- 2026-12-13 晚：用户反馈V4期间直播游戏推广重新出现，确认MitM及插件均开启；此前抓包播放错误在关闭MitM后消失，精确故障域名未定位，UDP443并非唯一因素。按用户明确要求将独立测试订阅回滚至原V3部署 dpl_FazPefhvGQURsqEKRFhV6VS1geFn；线上 plugin/JS HTTP200且与历史GitHub源码完全一致。V3四个默认开关、原图标及JS均恢复，V4保留备份 dpl_52Mnq8M2Yr38tiRotQnTNatX6avZ。待用户同一直播间重新测试；此前V3成功不代表稳定去除。未更改其他插件或全局MitM设置。

- 2026-12-14 14:48 北京时间：HAR1285 实际读取69条请求；GET bbs.mobileapi.hupu.com/3/8.2.77/bbsevaluateapi/evaluate/info，sceneCode=reply、outBizType=thread，响应 code=1、success=true、data=null。用户要求直接部署可关闭的默认开启实验开关（仅浏览帖子），新增 reply_atmosphere 为第一位，35开关；精确匹配上述路径和两个查询参数，成功响应已有 data 时置 null，不修改评分提交及正常评论列表。未捕获评价卡片实际出现时的数据，效果待真机验证。Vercel dpl_9ndK741jF2r7tjMYia9VPyxnx7Mo READY/HTTP200，18个文件仅 hupu.plugin 改变；GitHub commit b8a0111a5d2635c8f51052fed82e064acd4621fd，blob 6f12f1c940a34f224a3ee0db4b2e26a506c98cce；回滚点 dpl_5qphTbFsJBRuXrgAL7mbVbmvFLux。

- 2026-12-14 17:08 北京时间：HAR1306 实际读取 2,657,701 bytes/111请求。曼城 /topics/192 HTTP200，tab 四项 lastest(2),newest(1),24hoursHots(4),digsh(3)，tagShowDefaultTab=lastest，tagShowDefaultPosition=2，topicZones=[]；三次帖子列表请求 tab_type=3/4/2，耗时78/103/69ms。抓包开启时快，未确定关闭抓包慢的原因。V4新增曼城专用默认开启开关，只删除榜单与精华、保留两种排序和默认字段；其他专区沿用V3，两正则互斥，不改发布按钮或列表。实际HAR jq回放验证仅tab改变，保留两项；真机未验证，整栏隐藏仍未实现。源码 development/tests/hupu-forum-layout-v4.plugin commit e2489568e08b58a70c65b1c26c35f2c5db5e19b1 blob ec2dca471d49fe1b88692049a77ec0a5d65ac898；部署 dpl_5yK5RLsHAZgZKEAfq2emcrqsciUm READY/HTTP200，在线源码一致；原订阅 https://hupu-forum-layout-test.vercel.app/forum.plugin，回滚V3 dpl_8vJqR9TnwGeNCuGkekRgWro5jFt3。正式35开关插件未改。待确认榜单/精华、全部与排序栏显示和正常刷新。原HAR不上传。

- 2026-12-14 17:15 北京时间：HAR1308 实际读取9984585 bytes/105请求，湿乎乎 /topics/177 tab=lastest(2),newest(1),24hoursHots(4),digsh(3)，tagShowDefaultTab=lastest，tagShowDefaultPosition=2；详情126ms，列表3/4/2分别133/164/401ms，最新回复响应2737812 bytes。V5在V4基础新增独立默认开启 wet_forum_tabs，仅177详情保留两种排序，其他规则互斥；不改列表、发布或正式版。尚未真机验证，不能认定卡顿解决。源码 development/tests/hupu-forum-layout-v5.plugin commit ede5536204523fdc699918249d69d38d0f9f1089 blob a2f67be018463b06632cc4c231e4558d911506d9；部署 dpl_HrckhT847ciybky5cywb3D5UpPJB READY/HTTP200，在线源码一致；原订阅 https://hupu-forum-layout-test.vercel.app/forum.plugin，回滚V4 dpl_5yK5RLsHAZgZKEAfq2emcrqsciUm。原HAR不上传。

- 2026-12-14 17:22 北京时间：用户反馈V5目前还行并明确要求合并正式版。新增 forum_tabs、man_city_tabs、wet_forum_tabs 三个默认开启开关，35→38，原规则及开关不改；仅复制V5三条互斥规则。GitHub commit a434292fca621a10b1263db09bf6118398bd4817 blob ad823890c206973f603d9d12714767eb0f85658a。首次发布 dpl_8h5QFh12juTxPKw85Hn5hw1rtCrE 发现8个非目标文件HTTP内容不一致，立即回滚 dpl_9ndK741jF2r7tjMYia9VPyxnx7Mo 并确认35开关恢复。改用原文件UID引用构建预览 dpl_69YxNjq7Pc8vH9BKcC7ffj22aHLP，18文件仅hupu.plugin UID变化；由预览重建生产 dpl_2NdEeWjDtQhHhaCbpvgRexLGrnTe 并promote，READY，正式订阅HTTP200，源码一致，38开关，其他17文件UID与原部署一致。正式订阅 https://loon-sunsun.vercel.app/hupu.plugin；独立V5仍可回退测试但合并后应停用避免重复规则。用户反馈为初步正常，未证实整栏隐藏或加载卡顿永久解决。保留旧生产回滚点。

- 2026-12-15 13:10 北京时间：用户反馈关闭抓包时湿乎乎常白屏，开启后正常，要求排查插件冲突及抓包模式差异。HAR1322 实际读取31802863 bytes/363条；三次 /topics/getTopicThreads topic_id=177,page=1,tab_type=2 均HTTP/2 200/code=1，10帖，ad_flow=[]，2737761/2737729/2737692 bytes，460/476/649ms，receive=322/337/346ms；三次 /topics/177 109/97/96ms，tab仅lastest(2)/newest(1)，默认lastest。抓包可能为改写后数据，不能认定原始ad_flow为空或关闭抓包时协议。正式38开关源码与线上一致，发现 forum_ad 对大列表总做jq重写。稳定性V1完整克隆正式版，新增第39开关 wet_list_passthrough 默认true，开启时仅 topic_id=177 列表跳过原forum_ad jq，关闭恢复；其他38开关、规则和脚本保留。实际正则测试177前后参数不命中、1770/192/无topic_id仍命中。独立替换测试需暂时停用正式虎扑净化，不与V5重复启用。源码 development/tests/hupu-stability-v1.plugin commit 371b506d92b448038331b1459840b5c267f70382 blob b39ea278b1a806f1017c10401a03c584911abbf7；另独立网络测试 development/tests/hupu-transport-v1.plugin commit 9926b22b199b720d8176d03dfdef8e9f28ce88aa blob 9b1be140ff391f32e08f00a4e7ddd893601face6，仅AND DOMAIN bbs.mobileapi.hupu.com + PROTOCOL QUIC REJECT，尝试回退TCP，非全局UDP禁用，不等于开启抓包，未证明关闭抓包使用QUIC。先单测正文放行，失败再恢复正式版并单测网络插件。两份及旧forum.plugin 同项目部署 dpl_GFXhtbJojTJL7yABZULGJsad8AfA READY，三个URL HTTP200且分别与源码一致；https://hupu-forum-layout-test.vercel.app/stability.plugin 和 /transport.plugin。正式订阅未改，V5回滚 dpl_HrckhT847ciybky5cywb3D5UpPJB。待真机关闭抓包多次冷启动测试；不要上传原HAR或私人内容。未能证明其他第三方插件无冲突，需实际配置/失败请求或开关对照。

- 2026-12-15 13:16 北京时间：用户截图反馈文章底部9个球员标签未去掉。HAR1323 实际读取5102730 bytes/175请求，/3/8.2.77/threads/refactor/{id} 返回 code 字符串200、success=true、data.cardList 9项，均 cardType 数值30，title 顺序与截图一致；原 tagInfoList 已为空。另一 refactor 样本 cardList 为空。V1独立球员标签测试，默认开启 player_cards，仅匹配 refactor 数字ID路径，成功响应数组中过滤数值30，其他类型、正文、搜索词、评论接口不改；实际jq回放9→0、空数组不变，比较整份JSON仅目标数组变化。源码 development/tests/hupu-player-tags-v1.plugin commit 8826162ccf989971c6ead834fc8ed2aa1278802f blob c1edb5153ecd689f4cac1bfd38187762aaed5fae；独立订阅 https://hupu-forum-layout-test.vercel.app/player-tags.plugin，部署 dpl_BxndFDoCJYR4jEGUwX8D44rBYoJf READY/HTTP200，四个测试文件在线源码均一致，之前三份不改，正式38开关不改。可与正式或稳定性测试其中之一配合，待真机验证多条新闻与正文链接；成功后并入现有 article_tags 开关，不新增正式开关。原HAR不上传。

- 2026-12-15 13:20 北京时间：球员/球队底部标签 V2（HAR1324）已部署 dpl_LhgkPw8JmskxSfnimnAmB8kCxmzw READY，https://hupu-forum-layout-test.vercel.app/player-tags.plugin HTTP200，源码 development/tests/hupu-player-tags-v2.plugin，commit 3e650bb3f0aae114121c6221599c029ae716632f blob 9331877952342ea010ea95d9cb32d1cb98258e68。其他三份测试订阅核对一致；正式版不变。补记V1部署 dpl_BxndFDoCJYR4jEGUwX8D44rBYoJf（HAR1323）。
