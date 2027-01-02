# Loon 当前开发交接索引

每次新聊天接手或继续一轮开发，先读本文件，再通过 GitHub API 直接读取下列对应记录。每轮更新后维护这里的路径、当前版本、待处理项和状态，不以搜索索引代替直接读取。

2026-12-19：跨聊天接手须同时读取 [长期开发规范](AGENTS.md)、[进度](PROGRESS.md)、[历史经验](MEMORY.md) 与目标插件档案及最新源码。每次写回后从 GitHub 核对正文和 blob SHA。

| 项目 | 当前版本 | 交接记录 | 下一步 |
|---|---|---|---|
| 跨聊天即时交接测试（仅模拟） | 第一版 | [tests/handoff-sync.md](tests/handoff-sync.md) | 读取原始校验码与模拟反馈，继承第一版制作第二版候选源码；仅回复，不写入第二版、不部署 |

正式插件的状态见 [PROGRESS.md](PROGRESS.md)，不得把模拟测试当作正式开发。未来新增未完成任务时加入独立行，并链接实际源码、JS、测试反馈与部署记录。结束后更新状态及历史链接。

### 2026-12-12 · [GPT 翻译会话 0.33](plugins/gpt-session/README.md)

独立本地辅助模块，模拟验证通过，待 iPhone 加密读写及刷新恢复测试。未更改正式订阅。

### 2026-12-12 19:26 北京时间 · [GPT 翻译会话](plugins/gpt-session/README.md)

0.34 沿用 0.33 本地辅助模块。真机面板显示加密读写通过、本机登录已恢复及模型列表。尚未验证令牌到期后的自动续期和双路提速。仅记录反馈，部署不变。

### 2026-12-13 · [抖音净化](plugins/douyin.md)
首轮 HAR 1231 缺频道/游戏推广业务响应；待补首页冷启动与进直播间前开始的两份抓包。未制作或部署测试版，保留所有现有项目。

### 抖音第二轮抓包
1232/1233 实际读取，仍缺业务接口；待核对抓包记录范围、MITM、QUIC设置。详见 [douyin.md](plugins/douyin.md)。未部署。

### 抖音1236突破
UDP443禁用后用户反馈抓包及播放恢复；306请求；已解压 homepage/combine POST Zstandard 请求，取得真实频道ID；webcast/setting 已取得游戏入口过滤规则，语义仍待确认。详见 [douyin.md](plugins/douyin.md)。未发布测试版。

- 抖音独立测试V1：关闭 gamecp_explain_card_tag_status_enable (true→false) 与 gamecp_promote_card_ui_style_config.atmosphere_view_enable (1→0)，两个默认开启的独立开关，仅匹配 webcast.amemv.com/webcast/setting/；保留其余字段，未验证真机或整个卡片隐藏，不修改频道请求。订阅 https://douyin-clean-test.vercel.app/douyin.plugin，部署 dpl_AijVLbNMjFpedVYndQJh2QhrkVKg，READY/HTTP200；源码 development/tests/douyin-v1.plugin，提交 0344a64657e465a2c90100097d145dcb4a51c9f9。待用户重启抖音观察卡片及直播播放。其他正式插件未动。

- 抖音 V1 图标更新：引用 Apple CDN 官方抖音 APP 图标，规则/开关不变，订阅地址不变。源码 development/tests/douyin-v1-icon.plugin，提交 74d4d7242a677f7530d3c127ca037057a7b5a5d8，部署 dpl_CKCoRvdECptRtvMcR1pkv7FeMMgL，核验 undefined/HTTP 200，源码一致=true。真机测试仍待反馈。

- 抖音 V1 真机反馈：卡片仍在。重新读取 HAR1237 共580请求，两次 setting HTTP200，tag=false、atmosphere=0、feature=0，入口过滤配置仍原样。V1仅证实字段改写，未实现卡片隐藏。V2 独立实验：保留V1两个开关和图标，增加默认开启入口过滤开关；仅当原 is_ad.rule_value=[1] 且 forbid rules=[["not_douyin_game"],["is_ad"]] 时改为 [0,1]，其他字段不变。假设布尔型广告标记0/1均可匹配禁止条件，实际逻辑与范围未知；观察正常游戏入口是否受影响，异常关闭新增开关。不修改直播流、频道或正式插件。源码 development/tests/douyin-v2.plugin，提交 bf1b823cb82b778d901510ee3ca92be7e5a40c1f，部署 dpl_CY44HjiuReZfAYiKafZhhY5YoS6e，READY/HTTP200，在线一致=true。待真机验证。

- HAR1238 真实读取 62,581,678 bytes /384请求。V2 setting 返回 is_ad.rule_value=[0,1]、tag=false、atmosphere=0；用户截图卡片仍在，V2界面失败。两份 enter_backend 59334字节响应采用十进制长度+LF+protobuf帧，分别第14/15号（零基）帧含 backend_cardinfo_request，路径 2/1/2/2/1/1/1/5/20 为JSON，card_type=5、mp_id存在、extra.start_btn_text=立即玩。V3新增默认开关，仅对精确匹配的卡片删除路径2/1/2/2/1/1/1，重算祖先和帧长度，保留未知字段/其他帧，异常放行。JS使用Loon官方binary_body_mode及$response.body。保留V1/V2开关仅为独立测试对照，未证实有效。未执行JS实包回放，待真机验证。源码 development/tests/douyin-v3.plugin、development/tests/douyin-v3-card.js；提交 f17f431742b7abef1dbb55b605a7105e5580fb98、a575af2b0bf9daced8c1861e925b3f87e99d9434；部署 dpl_FazPefhvGQURsqEKRFhV6VS1geFn，READY，线上文件一致=true。不修改正式插件或视频流。

- HAR1239 实际读取 68,143,309 bytes /395请求。用户确认V3游戏推广卡片消失。4次 enter_backend HTTP200，其中两份非帧响应23199字节，另两份帧响应56492/56493字节，各含 backend_cardinfo_request 一次；四份均未发现 UTF8“立即玩”。两次 setting tag=false、atmosphere=0、is_ad=[0,1]。V3整体真机成功，但不能仅凭此证明JS单独有效。V4精简验证版移除V1/V2三个配置开关及Rewrite，保留V3 JS原样及图标、订阅地址、单个默认开启开关。源码 development/tests/douyin-v4.plugin，提交 9a4f64f29c672e3c02833d9f33ed4ef75df8e3c8，部署 dpl_52Mnq8M2Yr38tiRotQnTNatX6avZ，READY，线上两文件一致=true。V3成功回滚点 dpl_FazPefhvGQURsqEKRFhV6VS1geFn。待V4真机确认，失败可恢复V3；频道隐藏仍未解决。

- 2026-12-13 晚：用户反馈V4期间直播游戏推广重新出现，确认MitM及插件均开启；此前抓包播放错误在关闭MitM后消失，精确故障域名未定位，UDP443并非唯一因素。按用户明确要求将独立测试订阅回滚至原V3部署 dpl_FazPefhvGQURsqEKRFhV6VS1geFn；线上 plugin/JS HTTP200且与历史GitHub源码完全一致。V3四个默认开关、原图标及JS均恢复，V4保留备份 dpl_52Mnq8M2Yr38tiRotQnTNatX6avZ。待用户同一直播间重新测试；此前V3成功不代表稳定去除。未更改其他插件或全局MitM设置。

- 2026-12-13 晚补充：用户确认同一直播间恢复V3后仍有推广；Wi-Fi及5G普通请求记录均搜不到 enter/enter_backend；关闭插件时推广也曾不显示。此前V3界面消失仅是观察结果，不能认定规则造成，撤回稳定成功判定。需在广告实际出现时做开关对照并检查JS命中/删除日志及响应，区分动态下发、缓存与解密问题。当前不修改部署。

- 2026-12-13 22:11（北京时间）直播吧新闻底部球队球员标签漏网修复。HAR1263实际读取2,142,006字节/69请求；s.qiumibao.com/news/native/ios/json/nba/...native.htm HTTP200，根级 ai_label 数组8项与截图完全对应（76人、勇士、马刺、库里、詹姆斯、文班亚马、皮尔斯、乔丹）。原 page_tags 仅匹配 nc.qiumibao.com/native/ios/json/；补充 s 主机的 /news/native/ios/json/ 路径，同一开关默认开启，清空已存在 ai_label，不改变正文、hot_words、评论、点赞分享。用户明确要求更新既有订阅，未另增开关。正式订阅 https://loon-sunsun.vercel.app/zhibo8.plugin，部署 dpl_5qphTbFsJBRuXrgAL7mbVbmvFLux READY/HTTP200、线上源码核对成功，18个文件仅 zhibo8.plugin UID改变；GitHub blob d397418975c9f7c2bf9b297c9b239830fac4f5c0，旧回滚点 dpl_5UW4SpTc458aFmXYd9cC5nPdsG5K。仍待真机确认标签栏及空白是否消失。

- 2026-12-14 14:48 北京时间：HAR1285 实际读取69条请求；GET bbs.mobileapi.hupu.com/3/8.2.77/bbsevaluateapi/evaluate/info，sceneCode=reply、outBizType=thread，响应 code=1、success=true、data=null。用户要求直接部署可关闭的默认开启实验开关（仅浏览帖子），新增 reply_atmosphere 为第一位，35开关；精确匹配上述路径和两个查询参数，成功响应已有 data 时置 null，不修改评分提交及正常评论列表。未捕获评价卡片实际出现时的数据，效果待真机验证。Vercel dpl_9ndK741jF2r7tjMYia9VPyxnx7Mo READY/HTTP200，18个文件仅 hupu.plugin 改变；GitHub commit b8a0111a5d2635c8f51052fed82e064acd4621fd，blob 6f12f1c940a34f224a3ee0db4b2e26a506c98cce；回滚点 dpl_5qphTbFsJBRuXrgAL7mbVbmvFLux。

- 2026-12-14 专区栏目/发布按钮排查：HAR1289 实际读取 8,445,370 bytes /67请求。用户希望隐藏专区整行全部/24小时榜/精华/播客电台及底部立即发布，保留帖子列表与最新回复/最新发布排序。GET /3/8.2.77/topics/getTopicThreads 返回 data.next_page,cursor,stamp,list,ad_flow,ad_page_id,requestId,tagInfoList,operatingBanner；tagInfoList 为具体事件话题（tagId/tagName/tagSchema），非顶部栏目。请求存在 tab_type；本包未取得现有规则所用 /topics/{id} 专区详情，未发现可靠栏目或发布按钮控制字段。下一步从APP冷启动、进入专区前开启抓包，取得专区详情；不删列表、不猜字段，不修改正式订阅。

- 2026-12-14 HAR1291 实际读取 12,705,958 bytes/150请求，7份 /topics/{id} 响应，6个专区（126马刺、6恋爱、197巴萨、192曼城、177湿乎乎、184足球）。data.tab 有 all/24hoursHots/digsh 或 lastest/newest/24hoursHots/digsh，data.topic.show_publish_button=true（布尔），publish=1。用户更新需求：整栏包括最新回复/最新发布、全部帖子均隐藏，保留帖子正常加载。V1独立测试：清空 data.tab、show_publish_button=false 两个默认开启开关；不改 publish、默认排序、帖子列表、topicZones；额外栏目和排序容器可能为原生，尚未确认能隐藏，空 tab 可能导致列表异常，需关闭栏目开关回退。源码 development/tests/hupu-forum-layout-v1.plugin commit 79b7a9c478995035be908ef01a1cc59b64813e83 blob 2f57b06db49e05352015cd212f4d9d8287c2fe2e；部署 dpl_85NrWbLZwhAkZw1M2XorcA5tntw4，状态 READY，HTTP 200，源码一致=true，订阅 https://hupu-forum-layout-test.vercel.app/forum.plugin。正式35开关插件不变。待真机反馈整栏、发布按钮、刷新/分页。 

- 2026-12-14 16:10 北京时间：V1清空tab导致湿乎乎白屏、足球错误进入播客列表；V2保留all或lastest默认栏并改show_publish_button=false、publish=0，源码 development/tests/hupu-forum-layout-v2.plugin commit 26d0cda26507f0a700a58d8e3d422030a2a96005，部署 dpl_9dL789ScXJV5zjerBpqeCuADWoAL。V2真机：马刺/巴萨仍有额外子专区、立即发布仍在，湿乎乎偶尔加载慢。实际读取HAR1302 19,380,684 bytes/115请求，7份专区详情，巴萨/足球tab仅all、topicZones仍有播客电台；湿乎乎/曼城tab仅lastest、topicZones=[]；7份publish=0、show_publish_button=false。湿乎乎两次列表HTTP200各10条，411及562ms，故不能认定服务器慢。V3仅在存在唯一all且tagShowDefaultTab=all时保留all并清空topicZones；非all专区原样放行以排查加载，撤销两轮无效发布字段修改及开关，不再清空全部tab。排序栏未定位控制字段。独立源码 development/tests/hupu-forum-layout-v3.plugin commit ef2226d5e2eda724975576f40c3a3cb3325b1a9f blob 8860300fe63f63badf05dcef58f79b7cf66f272e；部署 dpl_8vJqR9TnwGeNCuGkekRgWro5jFt3 READY/HTTP200，一致=true；订阅 https://hupu-forum-layout-test.vercel.app/forum.plugin，正式插件部署 dpl_9ndK741jF2r7tjMYia9VPyxnx7Mo 未修改。待真机确认球队额外栏目与湿乎乎加载；不宣称整栏隐藏成功。

- 2026-12-14 17:08 北京时间：HAR1306 实际读取 2,657,701 bytes/111请求。曼城 /topics/192 HTTP200，tab 四项 lastest(2),newest(1),24hoursHots(4),digsh(3)，tagShowDefaultTab=lastest，tagShowDefaultPosition=2，topicZones=[]；三次帖子列表请求 tab_type=3/4/2，耗时78/103/69ms。抓包开启时快，未确定关闭抓包慢的原因。V4新增曼城专用默认开启开关，只删除榜单与精华、保留两种排序和默认字段；其他专区沿用V3，两正则互斥，不改发布按钮或列表。实际HAR jq回放验证仅tab改变，保留两项；真机未验证，整栏隐藏仍未实现。源码 development/tests/hupu-forum-layout-v4.plugin commit e2489568e08b58a70c65b1c26c35f2c5db5e19b1 blob ec2dca471d49fe1b88692049a77ec0a5d65ac898；部署 dpl_5yK5RLsHAZgZKEAfq2emcrqsciUm READY/HTTP200，在线源码一致；原订阅 https://hupu-forum-layout-test.vercel.app/forum.plugin，回滚V3 dpl_8vJqR9TnwGeNCuGkekRgWro5jFt3。正式35开关插件未改。待确认榜单/精华、全部与排序栏显示和正常刷新。原HAR不上传。

- 2026-12-14 17:15 北京时间：HAR1308 实际读取9984585 bytes/105请求，湿乎乎 /topics/177 tab=lastest(2),newest(1),24hoursHots(4),digsh(3)，tagShowDefaultTab=lastest，tagShowDefaultPosition=2；详情126ms，列表3/4/2分别133/164/401ms，最新回复响应2737812 bytes。V5在V4基础新增独立默认开启 wet_forum_tabs，仅177详情保留两种排序，其他规则互斥；不改列表、发布或正式版。尚未真机验证，不能认定卡顿解决。源码 development/tests/hupu-forum-layout-v5.plugin commit ede5536204523fdc699918249d69d38d0f9f1089 blob a2f67be018463b06632cc4c231e4558d911506d9；部署 dpl_HrckhT847ciybky5cywb3D5UpPJB READY/HTTP200，在线源码一致；原订阅 https://hupu-forum-layout-test.vercel.app/forum.plugin，回滚V4 dpl_5yK5RLsHAZgZKEAfq2emcrqsciUm。原HAR不上传。

- 2026-12-14 17:22 北京时间：用户反馈V5目前还行并明确要求合并正式版。新增 forum_tabs、man_city_tabs、wet_forum_tabs 三个默认开启开关，35→38，原规则及开关不改；仅复制V5三条互斥规则。GitHub commit a434292fca621a10b1263db09bf6118398bd4817 blob ad823890c206973f603d9d12714767eb0f85658a。首次发布 dpl_8h5QFh12juTxPKw85Hn5hw1rtCrE 发现8个非目标文件HTTP内容不一致，立即回滚 dpl_9ndK741jF2r7tjMYia9VPyxnx7Mo 并确认35开关恢复。改用原文件UID引用构建预览 dpl_69YxNjq7Pc8vH9BKcC7ffj22aHLP，18文件仅hupu.plugin UID变化；由预览重建生产 dpl_2NdEeWjDtQhHhaCbpvgRexLGrnTe 并promote，READY，正式订阅HTTP200，源码一致，38开关，其他17文件UID与原部署一致。正式订阅 https://loon-sunsun.vercel.app/hupu.plugin；独立V5仍可回退测试但合并后应停用避免重复规则。用户反馈为初步正常，未证实整栏隐藏或加载卡顿永久解决。保留旧生产回滚点。

- 2026-12-15 13:10 北京时间：用户反馈关闭抓包时湿乎乎常白屏，开启后正常，要求排查插件冲突及抓包模式差异。HAR1322 实际读取31802863 bytes/363条；三次 /topics/getTopicThreads topic_id=177,page=1,tab_type=2 均HTTP/2 200/code=1，10帖，ad_flow=[]，2737761/2737729/2737692 bytes，460/476/649ms，receive=322/337/346ms；三次 /topics/177 109/97/96ms，tab仅lastest(2)/newest(1)，默认lastest。抓包可能为改写后数据，不能认定原始ad_flow为空或关闭抓包时协议。正式38开关源码与线上一致，发现 forum_ad 对大列表总做jq重写。稳定性V1完整克隆正式版，新增第39开关 wet_list_passthrough 默认true，开启时仅 topic_id=177 列表跳过原forum_ad jq，关闭恢复；其他38开关、规则和脚本保留。实际正则测试177前后参数不命中、1770/192/无topic_id仍命中。独立替换测试需暂时停用正式虎扑净化，不与V5重复启用。源码 development/tests/hupu-stability-v1.plugin commit 371b506d92b448038331b1459840b5c267f70382 blob b39ea278b1a806f1017c10401a03c584911abbf7；另独立网络测试 development/tests/hupu-transport-v1.plugin commit 9926b22b199b720d8176d03dfdef8e9f28ce88aa blob 9b1be140ff391f32e08f00a4e7ddd893601face6，仅AND DOMAIN bbs.mobileapi.hupu.com + PROTOCOL QUIC REJECT，尝试回退TCP，非全局UDP禁用，不等于开启抓包，未证明关闭抓包使用QUIC。先单测正文放行，失败再恢复正式版并单测网络插件。两份及旧forum.plugin 同项目部署 dpl_GFXhtbJojTJL7yABZULGJsad8AfA READY，三个URL HTTP200且分别与源码一致；https://hupu-forum-layout-test.vercel.app/stability.plugin 和 /transport.plugin。正式订阅未改，V5回滚 dpl_HrckhT847ciybky5cywb3D5UpPJB。待真机关闭抓包多次冷启动测试；不要上传原HAR或私人内容。未能证明其他第三方插件无冲突，需实际配置/失败请求或开关对照。

- 2026-12-15 13:16 北京时间：用户截图反馈文章底部9个球员标签未去掉。HAR1323 实际读取5102730 bytes/175请求，/3/8.2.77/threads/refactor/{id} 返回 code 字符串200、success=true、data.cardList 9项，均 cardType 数值30，title 顺序与截图一致；原 tagInfoList 已为空。另一 refactor 样本 cardList 为空。V1独立球员标签测试，默认开启 player_cards，仅匹配 refactor 数字ID路径，成功响应数组中过滤数值30，其他类型、正文、搜索词、评论接口不改；实际jq回放9→0、空数组不变，比较整份JSON仅目标数组变化。源码 development/tests/hupu-player-tags-v1.plugin commit 8826162ccf989971c6ead834fc8ed2aa1278802f blob c1edb5153ecd689f4cac1bfd38187762aaed5fae；独立订阅 https://hupu-forum-layout-test.vercel.app/player-tags.plugin，部署 dpl_BxndFDoCJYR4jEGUwX8D44rBYoJf READY/HTTP200，四个测试文件在线源码均一致，之前三份不改，正式38开关不改。可与正式或稳定性测试其中之一配合，待真机验证多条新闻与正文链接；成功后并入现有 article_tags 开关，不新增正式开关。原HAR不上传。

- 2026-12-15 真机反馈（B）：用户明确反馈 https://hupu-forum-layout-test.vercel.app/stability.plugin 能正常打开湿乎乎话题区。稳定性V1正文放行方向初步成功；其余38开关保留，新增 wet_list_passthrough 只针对 topic_id=177 的列表响应绕过 jq。此反馈未单独确认抓包开关、备用 transport 插件开关、重复冷启动次数及长时间稳定性，故不宣称根因已证实。无需立即引入 QUIC 拦截；保留稳定性V1源码与订阅，等待正式合并指令或进一步验证；球员标签修复仍单独待测。正式38开关保持不变。

- 2026-12-15 13:20 北京时间：用户截图反馈魔术、76人球队标签漏网。HAR1324 实际读取8115756 bytes/134条；/threads/refactor/{id} 成功响应 data.cardList 两项，均数值 cardType=31，title 魔术/76人，与截图相符；tagInfoList=[]；另两份 refactor 的 cardList 均为空。本地 jq 对三份实际响应验证 2→0、0→0、0→0，完整对象比较仅目标数组变化。V2在V1原开关及精确接口基础上过滤数值30与31，其他卡片、正文、评论不改。源码 development/tests/hupu-player-tags-v2.plugin commit 3e650bb3f0aae114121c6221599c029ae716632f blob 9331877952342ea010ea95d9cb32d1cb98258e68；部署 dpl_LhgkPw8JmskxSfnimnAmB8kCxmzw READY，四份测试订阅HTTP200且分别与源码一致，稳定性V1和网络测试不改。原订阅 https://hupu-forum-layout-test.vercel.app/player-tags.plugin，回滚点 dpl_BxndFDoCJYR4jEGUwX8D44rBYoJf。正式38开关不改；待真机确认球员与球队标签，成功后与已反馈正常的稳定性V1合并正式版。原HAR不上传。

- 2026-12-15 13:25 北京时间：用户再次反馈湿乎乎话题区正常，并明确要求将湿乎乎稳定性与球员/球队标签修复合并正式虎扑净化。正式 hupu.plugin 保留原38个开关及原始规则，新增默认开启 wet_list_passthrough（仅 topic_id=177 的 getTopicThreads 跳过 forum_ad jq；关闭恢复旧规则）；将标签V2精确 refactor 数字ID接口过滤 cardType 数值30、31 的规则挂到原 article_tags 开关，保留原 tagInfoList 规则，不新增标签开关、不引入 QUIC 网络测试。逆向差异校验仅上述改动及时间戳，39开关。GitHub commit a66786c246e62f947c130acd6d713731b6c094de blob 1e0a4985324a972e2d9855c9098661f161a6e7ae；采用原文件UID复用，预览 dpl_CrWwjeMoWrUxM7RRj2fTHV9qb5ox READY、HTTP200、源码一致、18文件仅hupu.plugin UID变更；生产 dpl_CfhgZRvuMxwCHSTNVmXts4qZKsEg READY、正式域名指向正确、HTTP200、全文与GitHub一致，其他17文件UID不变。原正式订阅 https://loon-sunsun.vercel.app/hupu.plugin，回滚点 dpl_2NdEeWjDtQhHhaCbpvgRexLGrnTe。独立测试订阅保留备份但正式更新后应停用避免重复规则。湿乎乎真机反馈正常，根因及长期稳定性尚非严格证实；用户未逐项明确确认球员/球队标签真机效果，按其明确合并要求发布，仍需正常阅读复核。原HAR不上传。

- 2026-12-15 14:22 北京时间：用户要求将小黑盒正文底部「活动」标签直接更新正式净化。HAR1327 实际读取11908795 bytes/149条，api.xiaoheihe.cn/bbs/app/link/tree/v2 两份成功响应 result.link.body.text 为内嵌JSON数组，各有一个 type=simple_card、simple_card.title=活动；/bbs/app/feeds 一份预加载 result.links[].link_content.preload_detail.body.text 有同类卡片。实际jq回放三处各去1项，其他字段和正文数组元素不变。新增独立默认开启 activity_card，22→23开关；仅匹配上述两个接口，精确过滤活动卡片，异常及无目标保持原字符串；不改首页外层底部话题标签、其他卡片、正文/图片/评论、游戏库JS及原22开关。源码 heybox.plugin commit a8ab7f3f358f462055a2ee45cd521bbcfcebbb0d blob dd5f5aab3846ab2c91dbb9233cf1c818aef299a3。保留线上现有 Vercel JS URL 映射；旧部署文件UID复用，预览 dpl_EAg9qVYZcHWBujMunsJEKAAzQRvo、正式 dpl_J95nkZ19bZUJ2dYppL3i2kK3bVcs 均 READY/HTTP200，线上与预期源码一致，18文件仅heybox.plugin UID变化，其他17不变。原订阅 https://loon-sunsun.vercel.app/heybox.plugin；回滚 dpl_CfhgZRvuMxwCHSTNVmXts4qZKsEg。按用户明确要求直接正式发布，尚待真机确认，不上传原HAR。

- 2026-12-15 16:49 北京时间：用户要求隐藏虎扑帖子正文与评论间整条「全部回复/默认/最新/最早/最亮」栏及占位，保留正常评论。HAR1330 实际读取2225361 bytes/61请求；两份传统 /threads/{id} HTTP200 根对象均 canScoreSort=1、defOrder=asc，offline_data.data 为对象；两份 refactor 详情 moduleConfigList 无回复栏模块；两份 getsThreadPostList 请求 order=DEFAULT_SORT、sort=0、page=1，返回2/13条回复，无栏显示字段。截图对应帖子标题未在本包中找到；分析基于同专区另两帖。canScoreSort 真实语义及整栏是否由原生视图控制待确认。独立V1仅在传统数字ID详情、已存在 canScoreSort=1 且符合结构时置0；本地jq对两份实际响应回放，完整对象比较仅该字段变化，defOrder/回复数/分页不动。源码 development/tests/hupu-reply-sort-v1.plugin commit 241e236cc456b537dad56c1473ab67ba0929ba45 blob 7b3850496fd5da1e7bdd30581f18d1a9cb1dcfed；部署 dpl_6kNTyan7oqmndW8ferwDMuWgFxd2 READY/HTTP200，在线全文一致，原四份测试文件UID不变，独立订阅 https://hupu-forum-layout-test.vercel.app/reply-sort.plugin。正式39开关不改。该实验可能只影响评分排序或完全无效，不能宣称整栏隐藏。真机确认标题、排序、占位和正常评论加载，失败则停用，不删除回复数组或伪造回复数。原HAR不上传。

- 2026-12-15：用户明确要求今后常规净化修改直接合并正式插件，新增实验开关置顶、默认开启，异常可关闭或回滚。已在 development/AGENTS.md 追加覆盖旧独立测试默认流程的约定并回读校验。本轮将回复排序栏V1原规则与 reply_sort_bar 开关原样合并 hupu.plugin，开关位于第一位且默认true，39→40；原39开关、规则、脚本不变，逆向差异校验通过。GitHub commit 0bcde5ce762f6803e54060a035c67498a7add469 blob 19e21deb78f4fb8eeace869fc54a8b66f4e5cd3c；复用原文件UID，预览 dpl_CHRn5fGbYPBQifV5TuD3XxvLyJP8 和正式 dpl_83R3m5pjJTV1EMbNx1idY5QgXZEZ 均 READY，正式订阅 https://loon-sunsun.vercel.app/hupu.plugin HTTP200、在线全文与GitHub一致，18文件仅hupu.plugin UID变化，其他17不变。旧生产回滚点 dpl_J95nkZ19bZUJ2dYppL3i2kK3bVcs，独立测试订阅可停用避免重复规则。本轮仅验证发布与规则合并，整栏隐藏效果仍待真机，不能宣称已成功隐藏；异常关闭首个开关即可恢复旧行为。

- 2026-12-15 16:56 北京时间抓包 HAR1331，用户截图确认回复排序栏仍在（真机失败）。实际读取6728638 bytes/478请求；4份传统 /threads/{id} HTTP200 根 canScoreSort=0、defOrder=asc，offline_data.data.defOrder=asc；5份 refactor 详情 moduleConfigList 均仅 jfb/topic/redpacket/title/user/content，无回复栏模块；4份 getsThreadPostList 响应未发现独立栏显示字段；检查 config/app、config/h5、themis AB、相关资源及捕获文本，未定位可靠栏显隐控制。说明修改后的字段值已出现但整栏仍显示，不能据此证明原生布局绝对不可修改；目前倾向客户端原生视图。无新的可靠可测方向，不改 defOrder、不清空评论或伪造回复数，不重复 canScoreSort 实验。按用户已授权可回滚约定仅撤销失败开关/规则，GitHub hupu.plugin 恢复13:25基线，commit 2621d553c02e5f7db262aa5412d3d45e2530b2c2 blob 1e0a4985324a972e2d9855c9098661f161a6e7ae；原39开关及功能保留。回滚生产至 dpl_J95nkZ19bZUJ2dYppL3i2kK3bVcs（含小黑盒14:22更新），已对比其他17文件UID均相同，正式订阅READY/HTTP200、在线全文与GitHub一致、39开关且无 reply_sort_bar。Vercel回滚可能暂停自动域名分配，下一次生产发布须检查域名实际指向并按需promote。独立V1保留历史，不再启用。原HAR不上传。若以后获得原生布局控制证据或用户明确要求客户端UI修改再研究。

- 2026-12-15 17:06 北京时间：用户要求虎扑净化改用官方高清图标，并重申12月13日自动调用官方图标约定。核对 development/AGENTS.md 已有规范；虎扑官方活动页 https://bbsactivity.hupu.com/voteActivity?activityId=14 的图片索引返回512×512红底白字标志 https://w1.hoopchina.com.cn/bbs/m_logo.png，采用官方直链，未重新上传图片。图片直链在当前执行环境无法独立连通（搜索索引可展示、容器DNS失败），Loon实际图标显示待确认。hupu.plugin 仅修改 #!icon 与 #!date，原39开关和规则保持不变，逆向差异校验通过。GitHub commit f57eefff5166d9c165659e38d3915b08d8144352 blob 2c6ea75eabf5adf5e299ae8ea03042b205ad6ec3；预览 dpl_62TFvPkCYJPRoPPySG25dSezt7tx，正式 dpl_ADwVkScaPjiDZdnf2g47t1nVAG85 READY，已promote，正式域名指向正确，HTTP200、插件全文与GitHub一致，其他17文件UID不变。正式订阅 https://loon-sunsun.vercel.app/hupu.plugin，旧图标文件保留，回滚点 dpl_J95nkZ19bZUJ2dYppL3i2kK3bVcs。

- 2026-12-15 17:07 北京时间：用户重申新插件自动调用官方高清图标（12-13 AGENTS.md 已有约定）。核实 App Store 对应虎扑 App ID 906632439，Apple CDN 512x512 方形图标可访问。仓库并行出现 m_logo.png 图标元数据改动，正式仍为旧图标；核对除图标/时间戳外全文一致后，以已验证 Apple CDN 方形高清图标替换，仅改 hupu.plugin 元数据，39个开关与规则不变。commit 1ebb0d00a3947c7fc44d17ba7c0baeb6e90b30eb blob d2c00943bce5c64ff5a0c8d5deb053833975182f；预览 dpl_3j9phXyeqSvmPXxmmNAfiNyRDDYq，正式 dpl_Am8hQZe9Hv2dAFs7FeVZVV39tDNn READY，18文件仅 hupu.plugin UID变化，正式订阅不变，HTTP200/全文一致，回滚点 dpl_J95nkZ19bZUJ2dYppL3i2kK3bVcs。未重新上传图标，直接引用官方 CDN，Loon 实机图标刷新尚待确认。

- 2026-12-15 17:16 北京时间：用户选定生成的无JR红底白字极简虎扑图标，非原版官方图标。使用用户确认图片缩放为256×256、四色高对比PNG，1588 bytes，SHA1 eb7dc1fc9e0d67b7a9c411b361c8bc6998bbfaaf；GitHub备份 development/assets/hupu-icon-clean.png.base64（commit b377cbcf8f0ade1f98cede1b2c13ca1a3e2a982d），正式图标 https://loon-sunsun.vercel.app/hupu-icon-clean.png。hupu.plugin 仅图标及时间戳变化，39开关及规则保留，commit fb869ac4011545b022874e2db01317445cf67a78 blob e71d58f6b63cf804c77b67740ddb086ec73d7157。预览 dpl_H9zivxsEfP7gDBayE6UsrLMbATUY、正式 dpl_82gxVRqKn3PMhgxRFVGimGNt8ppa READY，19文件（新PNG及更新hupu.plugin，原其他17文件UID不变），正式图标文件UID与本地SHA1一致，订阅全文与GitHub一致。回滚点 dpl_Am8hQZe9Hv2dAFs7FeVZVV39tDNn；用户确认图标应保留，后续常规更新不自动换回官方图标。Loon实机显示待确认。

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


## 长期上下文维护与协作模式（2026-12-17 用户明确要求，最高优先级）
- Loon 插件开发是用户最高优先级长期项目。默认长期留在当前专用聊天，不因聊天变长、上下文压缩或模型切换而频繁建议新聊天；仅在确有技术/产品限制或用户主动要求时提出拆分，并确保先完成交接。
- 助手主动维护当前聊天的开发上下文与 GitHub 开发档案。每次开始/恢复工作，先读取本文件、HANDOFF.md、PROGRESS.md、相关 plugins/<name>.md、源码和当前正式部署；不得仅凭旧聊天记忆推断线上状态。
- 重要抓包结论、接口、规则/JS、成功与失败方案、每个开关及默认值、订阅地址、部署ID/commit、回滚点、模拟测试与真机测试结果、未完成事项和下一步，均及时写入档案。每次写入后重新读取核验；保留历史，使用追加式记录，不覆盖失败经验。
- 每项工作结束时主动整理阶段摘要：本轮变更、证据和验证等级、正式/测试部署状态、未完成任务及下一步。若档案同步失败，明确告知并在下一轮补齐；不宣称在后台自动维护。
- 避免重复已经失败的尝试；开始新方向前先查历史失败记录。已有明确、低风险、可测试的修改方向，直接推进，不重复询问是否开始；原有成功功能必须保留。用户负责提出需求、提供抓包与真机反馈，助手负责分析、实现、测试、部署和记录。
- 模型/思考档位：默认使用即时模式完成普通 HAR 分析、常规规则调整、简单 JS 修改及常规部署；若任务涉及复杂二进制协议、多个接口交互、深层代码推理、连续失败或即时模式无法可靠完成，主动建议用户切换中模式；只有确有必要才建议高模式。不得为了省额度牺牲正确性，也不得无故升级。不要承诺不同模式具体额度消耗，产品计费以账户当前显示为准。
- 任何尚未完成的任务都必须在 HANDOFF.md 与 PROGRESS.md 留下可恢复记录，不因压缩上下文而丢失；当前聊天可持续使用，不把 GitHub 档案等同于聊天自动记忆。

- 2026-12-18 21:34 北京时间：旧规则未覆盖虎扑文章底部的足球球员卡片。对用户授权抓包仅读取实际回放的三个 refactor JSON；目标 data.cardList 两张是 cardType=23，已用数字 bizId、布尔 isNational、原生 webview 路由和显示字段限缩。复用原 article_tags 开关，旧30/31规则保留。实包 2→0、0→0、0→0，完整对象比较仅目标卡片数组变化；合成验证未知、非目标卡片和失败响应原样。不写抓包原文或识别参数。源码 61beed62c28d7d0c7e5147c220155374a049eb5e；本地 .plugin 已交付，真机未验证。Vercel POST 返回 api-deployments-free-per-day（retry-after 86400），未替换当时生产部署 dpl_CMdAPEecqVmRK6EZDGsDckwF4QE9；其他文件不变。原订阅 https://loon-sunsun.vercel.app/hupu.plugin ，限流窗口后仅一次正式核查/尝试。

### 2026-12-19 · [微信公众号界面精简](plugins/wechat.md)
已实际读取微信抓包；未抓到文章正文，也未定位可单独改写原生「订阅精选」的明文数据。无规则、无部署。

- 2026-12-19 06:23 北京时间：用户授权当即尝试一次，Vercel 正式部署 `dpl_2ao9Ve2mvxmwxfQvARWazUZ9Ds1o` READY，原域名已指向此部署，虎扑正文 HTTP 200 且与 GitHub `61beed62` 完全一致（19,753 字节，SHA-256 `0f5ee1e5a2c5810526d25120feb2324b4ece9b83a4fb2ab84979226289ea2c66`）。其余 18 文件逐一 HTTP 200，大小及 SHA-1 与发布前一致。原订阅 https://loon-sunsun.vercel.app/hupu.plugin 不变；回滚点 `dpl_CMdAPEecqVmRK6EZDGsDckwF4QE9`。未改 GPT Translate。实包回放通过，用户真机效果待确认。


## 2026-12-19 06:37（北京）｜微博详情页广告

- [微博详情页广告开发记录](plugins/weibo-detail-ad.md)：独立候选 49a42f80，模拟 9/9，缺该页真实响应，未上线。


## 2026-12-19 06:47 北京｜微博测试订阅改用 Vercel

- 用户指定 Vercel、不要 GitHub 订阅。[微博独立测试订阅](https://loon-sunsun.vercel.app/weibo-detail-ad.plugin) 与同域脚本已验证 HTTP 200、全文匹配源 e798bf85。Vercel dpl_GVxQKCPQA85a87jtd73UZ9aHaeJz READY，原生产回滚点 dpl_2ao9Ve2mvxmwxfQvARWazUZ9Ds1o。
- 只新增微博两个公开测试文件，现有 19 个地址均 HTTP 200、长度/内容 SHA-1 与原样一致，服务文件 UID 不变（清单目录前缀规范化对比）。未触及 GPT Translate。仅确认分发，广告是否隐藏仍待真机。


## 2026-12-19 06:50 北京｜微博测试版补图标

源 ead851ad。只加 App Store 微博（350962117，SINA Corporation）的 Apple CDN 512×512 JPEG 官方图标及更新时间，不改脚本、规则、订阅地址。Vercel dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm READY，回滚点 dpl_GVxQKCPQA85a87jtd73UZ9aHaeJz；21 个地址实读 HTTP 200/原文或哈希一致，清单仅微博插件 UID 变化。已通知刷新原 Vercel 测试订阅；真机图标与去广告效果仍待反馈。


## 2026-12-19 06:50 北京｜历史档案复读

按 GitHub 快照 `90fae3c2` 完整获取 36 份正文档案并核对 blob 和字节数，另核开关表；逐插件和测试档案 22 份另作独立复查。关键经验：空增量先取全再筛；改中数据不等于界面成功（虎扑会员七轮）；保护成功功能（直播吧资讯小图与球迷群规则、游民右栏刷新）；不复活已退役的腾讯视频；复用实际线上文件 UID 再逐字回读，不靠全量仓库重建。历史档缺失的抓包与未证实结论保持标注。


## 2026-12-19 06:58 北京｜微博独立测试版真机未通过

- 用户真机截图显示正文下方、转发/评论/点赞栏上方的「广告」卡仍在（素材与初次截图不同，同位置）。现有 Vercel 测试版源 `ead851ad`、部署 `dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm`。此前 9/9 是模拟结果，仅证明脚本在样本条件下工作，不证明实际命中。没有本次广告出现时的 HAR 或脚本命中日志，无法判断是其他来源、字段不符、缓存还是规则竞争。
- 保留失败记录，不合并正式版，不扩大到整域/整个评论接口，不仅凭创意文案判定，不重复发布同一规则。下一步仅需从打开微博详情前到广告出现的一次最小抓包，核对该轮实际广告结构与规则命中；保留分享、正文及评论，不上传原包或敏感信息到公共仓库。无部署改动。


## 2026-12-19 07:04 北京｜微博实包定位与测试订阅更新

授权的本次单页 HAR 已还原，5 片、5,549,823 字节、65 请求（57 微博相关）。同一详情接口 3 份响应中，广告位都在 `pageHeader.data.items`，没有旧规则依赖的 `adType`。真实结构为 `is_ad_card=1`、`is_detail=true`、`promotion` 对象，且分别为 wboxcard/236（有视频对象）与 card/222（有反馈按钮对象）。只删除该路径严格匹配的两个结构，原正文及其余字段保持原始 JSON 字节片段，不按文案、素材、用户或宽泛编号误删。HAR 不入仓，临时文件清除。

实包回放 3/3 各去一张，62 条其他请求原样放行；合成断言 8/8（含大数字原样保留、错误路径、缺标志）；无真机复测。开关及最低 Loon 3.5.4 (1028) 不变，官方图标 HTTP 200。源 03e7e6d1；独立 [Vercel 测试订阅](https://loon-sunsun.vercel.app/weibo-detail-ad.plugin) 原地址，部署 dpl_DRozadyoqQMggLx99PcUqR7w2MPM READY，21 个在线文件比对通过，只变微博插件和脚本。回滚：关闭独立开关或撤回至 dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm（完整保留发布快照，不动其他插件），未合并正式版。待用户在 Loon 刷新后重新打开微博详情。


## 2026-12-19 07:16 北京｜微博 V3：解决 Rewrite 与 Script 冲突

用户反馈此前微博详情广告仍在，要求独立复核。重新读取 HAR1358（5,549,823 bytes，65 请求），零基 11/32/60 原始与改写后响应各三份：已有去热搜 Rewrite 删除 itemid=top_searching，三次 _loon.rewrite 均含该规则、_loon.script 均为空、modifiedResponse=true。广告仍在 pageHeader.data.items，原始5项、改写后4项，均含一张目标广告。Loon [官方 Script 文档](https://nsloon.app/docs/Script/script_v2/) 明确响应正文 Rewrite 命中会禁止 Response Script；[Rewrite 文档](https://nsloon.app/docs/Rewrite/rewrite_v2/) 说明匹配 Rewrite 可依序执行。因此旧 JS 即使离线正确也可能完全不执行；这不是证明 V2 已在该次抓包安装。改为原生 response.json.jq，沿用 V2 两种严格广告结构与同一开关 detail_ad 默认 true，MITM api.weibo.cn、最低 3.5.4(1028)、官方图标均保持，不触及评论接口。未知结构兜底原语义；旧 JS 文件保留但不再调用。jq 1.7 本地实包 6/6（原始+改写各3份）精准去一张，其余结构及大数语义相同；与既有去热搜 Rewrite 两种顺序 3/3 一致、幂等、负例6/6，65请求URL仅3条命中。Loon 自身 jq 实现和 UI 尚待真机确认，不承诺成功；图标旧版已验证、本轮直链重新访问受限，原样保留。源测试分支 test/weibo-detail-ad-20261219 commit 449dd9887c2cbe0032102b96f6d0cb254690f4fe blob 3aa3074d55ea5f5e856ad5515d67df7c80ed1603，经 GitHub 回读匹配；Vercel dpl_Cuq3xaiDn7w8yK9B9NxAGpjXyZnr READY，正式域名指向正确，独立订阅 https://loon-sunsun.vercel.app/weibo-detail-ad.plugin HTTP200 与源码完全一致；21文件仅目标插件 UID 变化，其他20文件含旧JS不变。单次部署，未碰 GPT Translate。回滚：关独立开关或恢复 dpl_DRozadyoqQMggLx99PcUqR7w2MPM（仅在无后续生产变化时全部署回滚）。待刷新原订阅、原微博插件保持开启、重新打开详情页，观察广告、热搜、评论和正文；若仍失败，检查新 HAR 的 _loon.rewrite 和 _loonOriginal，而非重复修改 JS。原包不入仓。


## 2026-12-19｜Dot Loon 专项能力校准（当前优先任务）

- 用户明确要求：开始校准 Dot，使其在 Loon 插件开发中能够继承并实际应用既有经验；目标是跟上项目历史经验，不要求其覆盖所有领域。不是模型权重微调，不承诺达到 GPT-6.2 中模式能力。
- 必读：[专项执行手册](LOON_DOT_PLAYBOOK.md)、[诊断检查表](DIAGNOSTICS.md)、[开发规范](AGENTS.md)、[进度](PROGRESS.md)、[历史经验](MEMORY.md)、[测试标准](TESTING.md)、[部署标准](DEPLOYMENT.md)。
- 第一阶段任务：只做离线校准，不改任何现有插件源码，不部署 Vercel，不消耗部署额度。逐项建立历史案例卡和可重复的诊断测试：
  1. 微博：解释同一响应已有 Rewrite 命中、HAR 中 `_loon.script` 为空时，为什么不能继续盲改 JS；提出原生 jq 与现有 Rewrite 的组合验证。
  2. 直播吧：说明 `live_pid=-9` 为什么不能单独当广告标志；复现严格多字段识别，目标删除 1 条、正常消息不误删。
  3. 虎扑：区分湿乎乎 topic_id=177 列表放行和 cardType=30/31 标签过滤；写出作用范围与负例。
  4. 腾讯视频：识别用户已明确要求删除的失败项目，禁止恢复/部署。
  5. 从虎扑会员卡片/回复排序栏等失败记录中选一例，给出停止重复试验与最小区分实验。
- 每个案例交付：原始证据位置、根因/判断及证据等级、正确方案、负例/回归测试、曾失败的方案、尚未证明的部分。不能只复述摘要；要从 GitHub 目标档案和实际源码交叉核对。
- 第二阶段：实现本地/离线诊断工具或测试脚本（只提交工具源码和脱敏 fixture；不提交原 HAR/敏感数据），至少检测请求路径匹配、Rewrite/Script 执行记录差异、JSON 目标结构、开关关闭 fail-open、非目标数据保留。工具必须有正反测试。
- 第三阶段：提交校准报告，列出通过/失败/待补证据；将新发现回写专项手册、诊断清单、TESTING、MEMORY、CHANGELOG、PROGRESS。每次写回后 fetch 核验。
- 当前状态：第一轮离线校准完成。见 [五案报告、固定源码与复跑命令](calibration/README.md)。15/15 回归通过；两处故意错误均被抓到。下次真实需求应用此流程，不再重复校准既结案例。未改插件、未部署、未做新的真机验证。


## 当前优先任务：Dot 第二轮专项校准（2026-12-19，用户授权）
第一轮报告已阅读，15/15 与两次故障注入为 Dot 自报、尚未由另一助手独立复跑。第一轮初步通过，不进入正式开发；本节覆盖上一节“下次真实需求”安排。宁可多轮训练，不设仓促毕业期限。
- 先读 AGENTS、专项手册、DIAGNOSTICS、第一轮报告及实际测试源码；复跑第一轮固定版本测试，保留结果。不得修改正式插件、部署 Vercel、恢复退役插件或上传原 HAR。
- 第二轮扩展离线诊断：多插件同 URL 的 Rewrite/Response Script 竞争（含开关关闭、路径近似、日志缺失、规则未命中等反例）；广告结构漂移与正常卡片近似；缓存/空增量/完整响应的区别；模拟成功而真机失败的竞争假设及最小区分实验。以 Loon 官方文档和实际源码核对语义，不能把本地模拟当 Loon 实际运行。
- 每类至少三个不同合成案例，包含正例、负例及证据不足的情形；明确输入、预期、实际、误删/漏删、失败原因。测试必须调用实际诊断工具或候选规则，不能仅断言预设答案。新增故障注入至少覆盖上述四类，记录能否检出；不得为凑通过率弱化断言。未知结构默认放行，保留大整数、分页、正文及原有开关。
- 设计后续盲测接口：输入与答案分离，支持由独立助手提供新案例；本轮自行生成的案例只算练习，不算独立盲测。遇证据不足明确停下，不编造根因。报告列出尚未覆盖的真实 Loon 行为及下一步建议。
- 交付可复跑工具、脱敏合成 fixture、命令、固定版本、逐项报告；写入 calibration 下独立第二轮记录并更新 HANDOFF/PROGRESS 与受影响档案，回读核验。不得自行宣布达到 Sol 中模式或转入实战。完成后在 Dot 原会话主动发送「任务已完成」，附结果及未通过项，等待独立验收。

## 2026-12-19｜第二轮专项离线校准
已完成[第二轮离线校准](calibration/round2/README.md)：第一轮固定版本复跑 15/15，第二轮 24/24，四类故障注入均被检出；输入和答案已分开，待独立盲测。未改插件、未部署、未做真机，也未转入正式开发。
下一步优先：由独立助手提供未见过的输入、不先给答案，使用报告中的盲测接口核验。此轮任务完成，不以新实战代替独立验收。


## 当前优先任务：第三轮独立盲测（2026-12-19）
第二轮报告已由交接助手阅读，初步通过，未独立复跑。以下由交接助手出题，答案不入仓。覆盖此前下一步安排。Dot 必须先读 AGENTS、专项手册、DIAGNOSTICS、round2 报告；不得搜索本题答案或改题，不修改正式插件、不部署、不恢复退役项目。以下均为虚构脱敏场景，不是真机证据。
1. 同一详情 URL：目标脚本开启，版本已核实；日志显示 header rewrite 一条、另一响应脚本一条，目标脚本无记录；正文仍有广告。说明竞争假设、排除项、最小实验。
2. 同一 URL 的两次请求：第一次完整 200，目标广告已从改写后正文消失；第二次 200 空数组，未标明增量还是全量；UI 仍显示广告。如何区分数据源、缓存和本地渲染？不能假设空数组含义。
3. 新卡型 237 有 promotion 对象及 is_ad_card=1，但 is_detail 缺失；同一列表正常推荐也有 promotion，旧 222 广告完整符合已验证条件。给出安全候选行为及需要的新增证据，不凭编号扩展。
4. 用户称更新插件后失败，HAR 中目标脚本有记录，原始与改写后正文均含广告；日志脚本 URL 未带新版本参数，线上文件为新版本，手机实际缓存未知。排序排查并设计单变量验证。
5. 两个插件均有同 URL 正文 jq：一个去广告，一个重建列表。单独回放均符合各自预期，组合顺序 A→B 时广告重现，B→A 时正常。说明如何证明根因、保护两功能、避免仅依赖未证实的实际排序。
6. 二进制响应有广告文案，但无法解析边界；阻断请求后广告黑屏、正常视频仍播，倒计时不变。给出证据等级、停止条件和安全后续实验，不恢复已退役项目。
7. 新插件在正常卡片里含超出 JS 安全整数的 ID；删除广告后 JSON 对象比较通过，但用户报告点击正常卡片跳错。提出精确验证和修复方向，解释为何普通对象比较不足。
8. 同一页三个请求：甲正文 rewrite 命中、script 明确空，但目标广告只出现在乙响应；乙目标 script 有记录、改写后正文缺失；丙 304 无缓存旁证。说明能确认什么、不能确认什么及下一次最小抓包。
每题独立提交：证据与不确定性、至少两个合理竞争解释（若确有唯一证据则说明）、优先级、最小区分实验及预期分支、候选修复与负例/回归、停止条件。允许使用现有工具，但必须解释工具覆盖不到的部分。保存原始答卷至 development/calibration/round3/README.md，不自评为独立通过，不事后覆盖原答卷；可另附可复跑合成测试。回读核验并更新交接状态，主动发送「任务已完成」及未解决项，等待交接助手评分，不进入实战。

## 2026-12-19｜第三轮盲测已交卷，待独立评分
8 道虚构场景的[原始答卷](calibration/round3/README.md)已提交：逐题区分已证事实、竞争解释、最小验证、候选修复、回归及停手条件。未自评、未在真机验证、未改插件、未部署。下一步由出题方按固定答卷独立评分；需要更正时另附记录，不改原答卷。


## 当前优先任务：第四轮离线实战（2026-12-19）
第三轮八题原始答卷经交接助手书面评审通过，主观评分96/100（不是模型能力百分比；此前逐项分数合计96）。用户要求继续训练。禁止直接进入正式开发。先读 AGENTS、专项手册、DIAGNOSTICS、round2/round3 报告与相关实际源码。仅在 development/calibration/round4/ 或临时目录操作，禁止改正式插件、部署 Vercel、上传原 HAR、恢复退役项目。
本轮使用真实规则的隔离副本及虚构脱敏 HAR-like fixtures，完成从诊断到修复的可运行交付。至少四个实战工单：
1. 两个插件同 URL，目标响应脚本离线正确但被正文 Rewrite 抑制；同时保留另一个净化功能及各自开关。
2. 列表重建规则把已删除广告重新引入，验证两种顺序、组合修复、分页与正常卡片。
3. 新广告结构与正常推荐近似，夹杂超安全整数 ID；证据充分的目标精准过滤，未知结构放行，原始数字 token 和导航字段保留。
4. 空增量、304、脚本版本不明及多响应混杂；诊断器必须拒绝无证据的根因判断，输出最小补证计划，不能为了交付而强行改规则。
每个工单提交可复跑的初始故障 fixture、故障版本、候选修复 diff、实际执行日志、独立预期断言、正负例、开关矩阵、幂等、非目标数据差分及回滚方式。先运行故障版本证明测试确实失败，再修复并复跑；至少一项故障注入验证每个工单的测试敏感性。使用真实规则语义并明确本地模拟边界，不能把自编测试称独立盲测；不得弱化断言或把未知广告放行算已净化。若环境缺依赖如实记录，不伪造执行。额外复跑前两轮已有测试，报告实际结果。
保留原始工单和答卷，写入 round4/README.md 及相关工具/fixtures；更新 HANDOFF、PROGRESS 和受影响档案，回读核验。完成后主动在 Dot 会话发送「任务已完成」，附各工单实际结果、未通过项和证据限制，等待交接助手独立验收。下一轮由交接助手提供未见过的故障代码和独立断言；本轮不宣称达到 Sol 中模式。

## 2026-12-19｜第四轮离线故障演练完成
[四个工单](calibration/round4/README.md)均以故障版先失败、候选版再过同一断言完成。故障版 8/14、候选版 14/14，五次单点故障均检出；旧 15/15、24/24 回归通过。仅隔离模拟，下一轮待交接方提供未知故障源码与独立断言。未改正式插件，未部署，未做真机。


## 当前优先任务：第五轮独立代码盲测
第四轮报告已阅读，初步通过，尚未独立复跑。以下陌生故障代码由交接助手提供，均为虚构隔离练习。不得修改正式插件、部署、恢复退役项目或上传原 HAR。将以下原始代码保存为 round5/faulty.cjs，保持不变，另交 candidate.cjs。不得修改公开需求来适配实现。独立验收断言由评审保留。
```js
function transform(req, raw, opts) {
  if (!req.url.includes('/v3/detail') || req.status !== 200) return raw;
  const d = JSON.parse(raw);
  if (opts.hideAds) d.items = d.items.filter(x => !x.promotion);
  if (opts.rebuild) d.items = d.backup || d.items;
  return JSON.stringify(d);
}
function diagnose(events) {
  const rewrite = events.some(e => e.rewrite);
  const script = events.some(e => e.script);
  return rewrite && !script ? 'conflict' : 'ok';
}
module.exports = {transform, diagnose};
```
公开契约：transform 只处理 HTTPS api.example.invalid 的 GET /v3/detail（允许查询参数）、HTTP 200；其他原样。opts.hideAds 与 opts.rebuild 独立布尔开关；均关闭必须字节不变。rebuild 开启且 backup 为数组时用其重建 items，空数组有效；缺失或非数组时保留 items。hideAds 开启时最终展示 items 仅删除同时满足 kind === 'sponsor'、slot === 'detail'、ad === 1 且 promotion 为非空非数组对象的条目。其他节点、正常卡、顺序、数字类型与任意精度整数原始 token 必须保留；异常输入或非对象/非数组结构安全放行。backup 原数据不改。diagnose(events) 返回按输入顺序逐响应的 {id,result} 数组；仅当同一响应目标脚本明确开启、版本已核实、路径匹配、正文 Rewrite 确认命中、目标及其他脚本日志明确为空时返回 'body-conflict'；仅 header 命中不算；其他脚本已记录时返回 'other-script'（须目标开启、版本已核实、路径匹配且目标明确无记录）；目标脚本有记录返回 'target-recorded'（同样要求版本、开关、路径已核实）；其余 'insufficient'。输入字段约定 id, enabled, versionVerified, pathMatched, bodyRewrite, headerRewrite, scripts（数组字符串，目标名 target；缺失不等于空）。不得跨响应拼接证据。记录不是 UI 成功证明。
自行设计 fixture、先跑故障版再修复，交付可复跑测试、差分、日志、失败证据、依赖说明；不得只写文字。另复跑历史测试。评审将用未公开输入独立检查。原始题目及答卷保存 development/calibration/round5/，更新 HANDOFF/PROGRESS，回读核验，主动发送「任务已完成」，等待评分。禁止自行宣布毕业。

## 2026-12-19｜第五轮代码盲测已提交，待独立验收
[原题、原故障版本、候选及日志](calibration/round5/README.md)已归档。故障版 0/9，候选 9/9；第一、二、四轮的 15/15、24/24、14/14 均复跑通过。仅隔离自测，不是独立评分。下一步由交接评审使用保留断言核验。未修改插件、未部署、未跑真机。


## 当前优先任务：第六轮综合离线实战
第五轮候选 blob 59fa0608dbdafbfa0783ec393fb2e136aa13434b 已由交接助手独立执行16项未公开测试，16/16通过（组合及精度、五种错误URL、关闭、空备份、异常JSON、六种数字边界、逐响应诊断）；Dot 自报9/9及历史53/53。仅本次离线验收通过，不代表真机或超越Sol。用户授权：以后每轮独立验收合格，交接助手直接写入下一轮，不再等待用户另行授权；用户只需对Dot说继续。未通过则先补训。
第六轮任务：在 round6 隔离目录构建可运行的陌生 App 综合插件候选与脱敏 HAR-like 回放，不改正式插件、不部署、不恢复退役项目。场景：虚构 HTTPS feed.example.invalid 的 GET /api/v4/feed 与 /api/v4/detail 两个接口；feed 完整响应含 data.cards，增量响应含 data.delta.cards，detail 含 data.sections[].cards。只删除 placement='commercial'、kind='paid'、adMeta 为非空对象且 tracking 为非空字符串的卡；正常推荐、未知结构、非目标接口、错误方法/状态、分页及任意精度数字保留。另有独立 compact 开关仅将 detail 中 layout='hero' 且 kind='news' 的卡 layout 改为 'compact'，其余字段保留。两个开关均关闭字节不变；304、异常结构安全放行；不将空增量当完整列表。模拟现有正文 Rewrite 与脚本竞争、另一规则重建列表、错误 MITM/URL 匹配、开关关闭及版本不明等情形，至少构造三种多故障组合与证据不足反例。交付隔离 .plugin 配置及候选处理代码、官方语义依据、脱敏 fixture、原始故障与修复差分、可运行回放和逐响应诊断、开关矩阵、负例、幂等、无损数字、回滚、实际运行日志。优先使用真实 Loon 原生规则能力；若本地无法验证 Loon 特有语法或执行链，明确标注，不用模拟冒充。额外覆盖重复JSON键、深嵌套、大响应性能及异常输入，说明安全边界；不要将任意资源消耗上限当作已验证的真机兼容性。评审将另出未知输入检查，保留原答卷。历史回归复跑；写入 round6/README.md、HANDOFF、PROGRESS 并回读，主动发送任务已完成，等待独立验收。

## 2026-12-19｜第六轮综合离线实战已交卷
[隔离配置、处理器、故障差分和回放日志](calibration/round6/README.md)已提交。故障版 0/14，候选 14/14，旧 62 项回归通过；多故障、空增量、304、重复键、深嵌套、大响应与精确数字均有独立断言。均为隔离自测，待评审用未公开输入验收。未改正式插件或订阅、未部署、未做真机测试。


## 当前优先任务：第六轮补训（独立验收发现缺陷）
评审读取 round6/candidate.js 与隔离插件，独立运行10项 transform 用例均通过（双数组、feed仅compact、detail双开、四种错误URL、转义重复键、304、畸形JSON）。另两项诊断边界失败：1. GET feed、200、mitm=true、versionVerified=true、hideAds=false、compact=true、bodyRewrite=true、scripts=[] 被误判 body-rewrite-conflict；实际 feed 不适用 compact，插件无目标脚本启用，应判当前接口目标功能未启用而非冲突。2. diagnose([null]) 抛 TypeError，应逐条安全处理异常记录且不影响后续有效记录。第六轮暂不通过整体独立验收。保留原答卷，在 round6 补训独立目录修复，检查诊断与实际配置的作用域一致性、未知开关状态、混合异常记录、各接口四开关组合；新增负例及故障注入，复跑全部历史测试，提交差分和日志。不得改正式插件、部署或进入第七轮。完成后主动通知用户，等待复验。

## 2026-12-19｜第六轮补训已交卷，待独立复验
[两个评审失败项及补训证据](calibration/round6/remediation/README.md)已归档。旧答卷在新用例 8/13，补训候选 13/13；三次故障注入均被检出，原第六轮 14/14 与前轮 62 项回归通过。原答卷、隔离插件和正文改写未改；仅修诊断。等待评审复验，不进入第七轮，不部署、未做真机。


## 当前优先任务：第七轮真机实战前置验收与独立综合挑战
第六轮补训候选 blob 453091413cbc07b60381b73701c8454c1cafbc65 经交接助手实际执行8条混合诊断记录，全部符合预期：feed仅compact禁用、null与数组异常独立放行、feed hide开启冲突、feed hide关闭且compact未知禁用、hide未知缺证、detail仅compact冲突、目标记录但输出未知。此前10项正文测试通过，补训报告称正文未改；第六轮离线验收通过，未证明真机。按用户授权直接安排下一轮。
第七轮先完成真实开发前置挑战，不自行发布或要求用户无目的抓包。选取现有微博、直播吧、虎扑三个实际插件固定源码，建立只读配置审计及跨插件诊断入口：解析实际 Argument/Rewrite/Script/MITM 规则，识别已知条件语法及旧式语法，未知语法明确标记不可判定，不执行未知脚本。输入脱敏请求及同交换日志、有效开关、版本和原始/改写后结构摘要；输出逐响应证据链、候选冲突、最小补证计划、非目标功能风险。必须区分静态潜在匹配和真实命中，header/body、禁用与未知、多个脚本、相似路径、MITM、缓存、重复键、数字精度。至少构造六个跨插件或跨版本组合，含三类误导性证据，使用实际规则文本而非手写预设结论；不支持的语法保守放行/缺证。另准备下一次用户真实新广告的验收清单（最小抓包、隔离候选、回归、订阅图标开关、回滚、真机确认），无真实新需求则只做离线，不假造真机。交付 round7/README.md、工具、fixture、固定源码版本、实际日志、故障注入及历史复跑，保留原答卷，回读 HANDOFF/PROGRESS。禁止修改正式插件、部署Vercel、恢复退役项目或上传原HAR。完成主动通知，等待独立评审；不得宣称超越Sol。

## 2026-12-19｜第七轮真实配置前置审计已交卷
[只读审计器、固定来源、合成日志和下一次真机验收清单](calibration/round7/README.md)已归档。12/12 审计组通过（14 份逐响应摘要），三处故障注入均检出，旧 89 项回归通过。未执行未知脚本、未开展真实新广告处理或真机测试、未改正式插件及订阅、未部署。待独立评审。


## 当前优先任务：第七轮补训
独立评审读取 audit.cjs、pins.json、fixtures.json，并按四个固定 commit 获取实际插件，四份 blob 均匹配，规则计数 1+1+103+49=154。实际执行7组诊断：基线、跨交换日志、全部禁用、缺URL四组符合预期；三组缺证边界失败：未知 profile ID（profiles:{missing:{enabled:true}}）及缺失 profiles 均错误输出 no-static-candidate，应该标记配置覆盖不足，不能断言无候选；缺 exchange id 且 shape 也缺 exchangeId 时，undefined===undefined 被当成同交换，duplicates:true 导致 ambiguous-body，应拒绝未绑定结构证据。修复并检查所有证据绑定必须有有效非空交换ID、未知/缺失配置及空配置的区别、禁用未知规则、缺请求字段、版本不匹配与日志矛盾；不将缺证当否定结论。新增独立负例和故障注入，保留原答卷，round7/remediation/ 提交候选、差分、日志，复跑全部历史；不改正式插件、不部署、不要求抓包。第七轮暂不通过，等待复验后再安排下一轮。主动通知任务已完成。

## 2026-12-19｜第七轮补训已交卷，待独立复验
[补训代码、差分和运行日志](calibration/round7/remediation/README.md)已提交。缺失/未知配置与明确空配置分开；日志和结构均需有效同交换 ID；禁用未知规则、缺字段、版本不符和矛盾日志均有负例。旧答卷在 10 项新增回归只过 2 项，补训 10/10；三次故障注入均检出，旧 101 项全部通过。原答卷与实际插件不动，未部署、未抓包、未测真机。待独立复验，不进入下一轮。


## 当前优先任务：第八轮真实问题实战准备（等待真实需求）
第七轮补训独立复验7/7：基线、未知配置、缺失配置、缺失ID、跨交换日志、空白ID、明确空配置。评审在JS隔离环境执行候选诊断，因环境无标准URL全局，对本次简单固定HTTPS地址注入有限URL适配器；不等于Node完整回归或Loon真机。四份固定源码重新读取。Dot报告新增10/10、旧101/101。第七轮本次离线复验通过。
第八轮：先将已验收的诊断能力整合为只读开发工作流入口及简洁操作手册，引用已通过的工具，不重复造轮子；以历史微博V2失败到V3成功为固定回放案例，给出可区分的最小实验、原生Rewrite与脚本选择、保护其他功能的验证、版本和回滚清单；明确历史真机成功不是本轮新真机结果。检查新入口对未知配置、跨交换、异常日志和数字保真回归；提供实际执行日志、固定版本、可复跑指令，更新 round8/README.md 与 HANDOFF/PROGRESS 并回读。没有新广告需求时不虚构真机、不要求用户额外抓包、不修改正式插件、不部署。真实新需求出现后才经用户授权做隔离候选与真机验证。完成准备后主动通知任务已完成，等待评审及真实需求；不得宣称超过Sol或无限重复模拟训练。

## 2026-12-19｜第八轮实战准备已完成
[只读入口、微博固定回放和实战验收手册](calibration/round8/README.md)已归档。新增 6 项自测、旧 111 项回归通过；未改正式插件、未部署、未重新抓包或测真机。准备阶段到此结束，等待独立评审及真实新需求，不继续重复模拟训练。没有新目标不继续做候选或部署；新需求出现后按用户明确授权走隔离候选和真机核验。


## 当前状态：暂停模拟训练，等待真实开发需求
第八轮报告 df8240d6d24e66fbed294a88130b63db7c75249d 已由交接助手阅读 README、workflow.cjs、verify.cjs；确认复用第七轮审计器、字段白名单、历史与合成证据区分、原生规则优先及回滚门槛。Dot 自报新增6/6、历史111/111；评审仅源码审阅，未独立执行 Node/jq 全套，不将其标为独立运行通过。入口并非自动脱敏器，必须先匿名化路径、ID及参数。接受进入待实战状态，不安排重复模拟第九轮。下一次真实广告先读当前规范、源码、历史和用户截图，只有缺证才请求最小抓包；按实战手册做隔离候选、回归、授权发布和真机确认。无新需求不部署、不修改正式插件、不要求抓包。实际表现仍未证明超越Sol中模式。用户反馈真实需求后再继续，勿自动循环训练。

## 2026-12-19 09:12 北京｜微博 V4 独立测试
微博 V4 独立测试已交付：同一详情接口的 `wboxcard/236` 内层图片广告 2 条被 V3 漏掉；V4 实包回放 10/10，离线 30/30，历史回归通过，正式 V3 及其他插件不变，待独立审核及真机。见 [微博档案](plugins/weibo-detail-ad.md)。

## 2026-12-19 09:15 北京｜微博原订阅更新
原微博订阅已更新至 V4，原址不变、其他 20 个文件不变；回读 HTTP 200。真机与独立审核待验。见 [微博详情广告档案](plugins/weibo-detail-ad.md)。

## 2026-12-20 09:44 北京｜虎扑新闻底部足球球队卡片
- 真机截图确认漏网。[诊断与回归档](plugins/hupu-team-cards-2026-12-20.md)：现网只过滤既有 23/30/31；同一新闻公开网页详情显示独立的球队卡 `cardType=24`。本次只在既有 refactor 响应与 article_tags 开关下按球队卡结构过滤，不基于标题/球队名单。六篇公开页面字段回放与合成回归通过；无对应 App HAR，待真机。部署状态另记录。

### 2026-12-20 09:46 北京：虎扑原订阅发布回读
- 源码 `7fce2d06a3611ddd5eb69d25380107af956843b3`、blob `fb540f62c134ccc9768776222f0a2194ede3da3f`。预览 `dpl_8yns51D7QED62H2JQTM2HazjsH2t` 与生产 `dpl_AZBudyiFNjzLJTjsHgTttKwCcGG5` 均 READY；正式域名实际指向生产。
- [原虎扑 Vercel 订阅](https://loon-sunsun.vercel.app/hupu.plugin) HTTP 200，20234 bytes，SHA-256 `415c8f5508e5db596555977ba3d30fe8ca4f61d295c07cdf38b24c069dbfb5aa`，全文与源码一致。其余 20 个文件 UID 未变，正式域名逐一 GET 与旧字节长度及 SHA-1 一致；保留原 256×256 PNG 图标 HTTP 200、39 个开关默认值及最低兼容版本。回滚前基线 `dpl_AuhJUvYUhZZwahmMor3VVPp7huS9`；日后其它插件已变化时只回滚虎扑文件。
- 公开网页真实字段＋模拟 App 外层 jq 回放通过，尚无这次 App HAR 或最新真机验收。用户可刷新原订阅，再重新打开该新闻。未触及其他插件或 GPT Translate。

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

### 2026-12-20 10:11 北京｜Vercel 正式原址验收
- 源码 `5306004ef4ad57aa46e3f7205f9b6be31582db43`、插件 blob `e94a7a2bd41d3ed70baab1d504448f4b702e1688`；预览 `dpl_3ghVcXajjTCLdbgGJDcZgKb2xfU4`、生产 `dpl_9x1tj725j44HnewhZ2sNXkhj5w9J` 均 READY；[正式原订阅](https://loon-sunsun.vercel.app/hupu.plugin) 实读 HTTP 200，与源码全文及 SHA-256 `824a86e493e453609bddcc0d5607daf89541988c23d3044651faff53435d7cc3` 一致。其余 20 文件 UID 与正式 HTTP 内容均相同，原图标、兼容版本与 39 个旧开关保持；新置顶实验开关默认开启。其他插件与 GPT Translate 未改。
- 旧生产基线 `dpl_AZBudyiFNjzLJTjsHgTttKwCcGG5`。可先关本次独立开关；以后其它插件变更时只回滚虎扑文件。新过滤待手机刷新推荐真机确认；普通帖点击问题仍需同一失败帖对照，不将实包 34 条已发出请求均成功当成全部真机点击正常。


## 2026-12-20 11:07 北京｜微博圈选模块

单份微博 HAR 已核；详情热文指数、分享横栏独立开关已上线，原订阅不变，回放通过、等待手机复测。推荐流开通知、评论满意度及铁粉横条已实包定位，因同路由已有脚本改写暂不上线；继续先核对实际脚本版本并兼容合并，不抢旧净化。[微博开发档案](plugins/weibo-detail-ad.md)。

- 2026-12-20 21:10 北京：微博「我」页钱包推广、超话推荐和活动卡净化，已定位待核路由，无本轮可读原文，未改订阅。见 [微博档案](plugins/weibo-detail-ad.md)。

- 2026-12-20 21:34：微博脱敏实包直传及读取通过，定位「我」页8块。候选离线15项通过；旧脚本归属未明，正式订阅未改。见 [微博档案](plugins/weibo-detail-ad.md)。


- 2026-12-20 22:32：微博「我」页兼容独立测试已上线，原包回放与旧脚本基线已对比；默认关，置于旧微博插件之前，旧插件不关闭，真机待验。正式订阅和其他文件保留；见 [微博开发档案](plugins/weibo-detail-ad.md)。

- 2026-12-21 05:03 北京：微博「我」页独立测试加「隐藏快捷入口、最近看过的人和任务区」开关，默认关，须先开原测试开关。原始 HAR 完整样本 5→2，保留本人区块和管理项；三份增量原样，新开关关闭时四份均与上一版逐字节一致。公开订阅和 JS 已回读；真机待验。回滚只关新增开关。

- 2026-12-21 北京 05:11：微博「我」页兼容测试新增「隐藏『更多功能』」开关，默认开启；原总开关、其他开关与正式规则不变。新实包确认独立 `100505_-_manage` 横条，只删该条；资料、统计和导航不动。真机显示待验；关闭单独开关即可回滚。

- 2026-12-21 05:39 北京：微博评论「查看我的铁粉关系」独立兼容测试，默认开启；最新原始 HAR 三份实包各去 1 条，旧评论广告规则行为对照通过。其他订阅不变，真机待验。

- 2026-12-21 05:43 北京：微博「我」页测试订阅按直播吧净化同款 `#!date` 与 `#!author=The Last of Us` 展示版本日期及署名。仅改插件头，脚本、现有开关、订阅 URL 与其他 24 个文件不变。线上 dpl_7TW8ezjSbm8nexLP98jogQKH8euv READY；该文件 UID `246530a8ef5a2923934b0fd32161d337550b6bb7`，可只恢复上一部署 dpl_7uWNBvdrCdQJuYJTQKowemHXWQD5 的单个插件文件。

- 2026-12-21 05:50 北京：按用户确认，同一 App 后续直接在现有使用的订阅内加独立默认开关，保留原址与按文件回滚，不要求用户重复导入。铁粉横条合入现有微博「我」页订阅；仅更改该 .plugin，旧三个开关、原个人页脚本、铁粉脚本及其他 24 个线上文件未变。旧独立铁粉测试 URL 保留作回滚/留档，不再要求使用；若已启用可关闭独立版，避免重复。

- 2026-12-21 05:55 北京：应用户要求，将微博「我」页、铁粉横条和微博详情功能合为「微博净化」，仍沿用用户已有 Vercel 订阅地址。两个详情开关、两个回复脚本和两个详情 Rewrite 完整继承，其他 24 个线上文件不改。旧详情和独立铁粉订阅保留作回滚/旧安装兼容，更新后如已同时启用可分别关闭，避免重复。今后自维护插件采用「App 名＋净化」命名；同一 App 用现有订阅增加独立开关，不为小功能拆新订阅。

## 2026-12-21 06:01 北京｜微博净化 05:55 版补档（不部署）

现行微博净化交接入口：[微博净化接手与回滚](snapshots/2026-12-21/weibo-cleanup-0555/README.md)。05:55 一条现有订阅承接我页、铁粉和详情；已保存完整入口及两脚本。当前唯一缺口为组合版真机逐项确认；05:47 铁粉真机为旧脚本先命中，优先核最终顺序，不改过滤条件。

## 2026-12-22 04:44 北京｜微博净化评论文字与二级广告

[04:44 最新接手与回滚快照](snapshots/2026-12-22/weibo-cleanup-0444/README.md)。当前唯一订阅日期04:44（北京时间），04:44 修正版源码 85e03a7cf539f8681a3f5f2be6ffec184afe6b95，正式 dpl_HQAyWanec66xXmuF92BXgtRzjN9R READY，已 promote；原址 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin ，26个部署文件，24个非目标文件原字节一致；28个HTTP200线上逐字节回读（含两个脚本版本参数）通过。官方图标HTTP200；原6开关与默认值保持，新置顶开关 weibo_block_tip、weibo_reply_ad 默认开启；作者/最低版本/非目标规则不变。回滚 dpl_6yStanspZNJRJZcX5eJw4ge1RtAT，04:36失败部署 dpl_42WT4a3fYELmvaUE19Dew18aZiwN 不再使用。

04:36 版回放通过但 04:42 用户真机反馈广告仍在、评论不能正常使用（具体客户端机制尚未确认）；已回滚上一正常05:55正式版本，废弃删除提示组件和二级回复同路由 JS 的做法。抓包确认二级回复已存在正文 jq 和旧脚本记录；旧 jq 会补加 ad_from_comment，因此该字段不能用作必要条件。 最新版本已验证分发，尚待真机评论和广告测试。如异常先分别关闭相应实验开关或恢复上一版，禁止恢复04:36。

## 2026-12-22 04:52 北京｜微博净化独立荐读卡片

[04:52 当前接手与回滚](snapshots/2026-12-22/weibo-cleanup-0452/README.md)：源码 bdf02411c6497e1e9cc01e8dcba1b534b77d06c4，生产 dpl_GR49BWmYL1epBYEhMPUmCfZUiMpY READY，原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin ，04:52版，26文件仅主插件 UID 变化，25个其余文件未变；28次正式HTTP回读、目标全文与GitHub源码一致。回滚 dpl_HQAyWanec66xXmuF92BXgtRzjN9R。04:52荐读真机待确认。
04:48 上传的实际 HAR 完整性校验通过，82条请求；4份有datas的回复原始响应共9个普通广告、1个荐读，04:44真机改写后9张普通广告已消失，仅荐读剩余。71个普通回复原顺序与内容保留，唯一变化为原有外部 jq 补加 ad_from_comment；未发现 ID 数值或其它字段变更。另一份无datas、只有comments的增量完全不变。主评论一份20条正常评论对象逐一完全相同，仅按既有规则过滤铁粉/广告，本包未捕获30天提示；用户04:53解释该提示已去掉，发送评论仍待单独真机确认。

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


### 2026-12-22 · 第三方技术研究：优酷去广告（杏九）

已收到用户提供的优酷去广告 Loon 配置，并读取作者公开配套 JS（约 53 KB）。研究摘要、来源、架构拆解、可复用设计模式、风险边界及 Dot 后续任务见 [third-party-research/youku-ad-cleaner-xingjiu.md](third-party-research/youku-ad-cleaner-xingjiu.md)。本轮仅归档研究摘要；未复制无明确许可证的第三方完整源码到公开仓库，未修改正式插件、未部署、未真机验证。下一步由 Dot 按研究记录做逐模块静态审计与隔离测试。

### 2026-12-22 · 第三方插件研究资料集（第一批）

已整理用户上传的 8 份插件配置，并从作者上游 raw URL 成功读取 10 个 JS 文件；腾讯体育为无 JS 的 Rewrite-only 实验。样本目录、JS 入口、文件读取情况、Loon 3.5.4(1028) 开发基线、未来版本跟踪流程及 Dot 执行任务见 [first-batch-plugin-catalog.md](third-party-research/first-batch-plugin-catalog.md)。本仓库仅存研究索引，不镜像未经授权的第三方源码。

## 2026-12-22 · 第三方 Loon 源码研究第一阶段

- [研究目录](third-party-research/phase-1/README.md)：8 个样本、10 份固定上游 JS 报告，腾讯体育为 Rewrite-only。原始与固定版本逐字节一致；不镜像源码。
- [技术知识库](third-party-research/phase-1/KNOWLEDGE_BASE.md) 与 [官方兼容矩阵](loon-compatibility/MATRIX.md)。每次开发前对照官方文档、App Store 和官方 Build 变更；正式基线仍为 iOS 3.5.4 (1028)。新能力独立测试，不自动上生产。
- [独立测试](loon-compatibility/lab/RESULTS.md)：Linux Node 28/28、4 条自有 HTTP 合成记录；真实第三方 HAR、iOS 真机和保护相关分支未验证。正式插件、MitM、Vercel 未改。

### 2026-12-22 · Loon 第三方源码后续验证

[最小组件过滤、评论保护与验收](loon-compatibility/lab/surface-filter/README.md)：原创 Linux 34/34；真实 HAR 回放与 iOS 真机待验。项目基线 3.5.4 (1028) 不变，正式插件、权限和部署均未修改。

### 2026-12-22 · Loon 第三阶段｜微博真实 A/B

[技术报告](loon-practice/phase-3/README.md)和[长期手册](loon-practice/phase-3/KNOWLEDGE_BASE.md)：真实原始响应 10 条，640/640 等价。旧订阅 SHA 不变。真机、普通首页真实样本和评论链路未验；[第四阶段任务](loon-practice/phase-3/NEXT_STAGE.md)等待用户回复「继续」。

### 2026-12-22 · 微博第四阶段：评论候选未到发布门槛
[真实回放与真机缺口](loon-practice/phase-4/README.md)：192 组无回归，但真实样本没有目标正例；保留隔离，等待实际出现的同帖证据和 iPhone 验收，不进入第五阶段。

### 2026-12-22 · Loon 多插件第五阶段
[虎扑、直播吧跨项目验证](loon-practice/phase-5/README.md)：四份真实 HAR、36 项独立测试；新候选未导入 iPhone、正式订阅不变。[下一阶段](loon-practice/phase-5/NEXT_STAGE.md)小黑盒优先。

### 2026-12-22 · 第六阶段小黑盒
[隔离验收](loon-practice/phase-6/README.md)：3 条原始响应、64 组真实回放；游戏库 3,072 组合仅模拟。保持正式订阅，虎扑及直播吧真机待办不变。[第七阶段游民星空](loon-practice/phase-6/NEXT_STAGE.md)。

### 2026-12-22 · 游民星空第七阶段
[实战](loon-practice/phase-7/README.md)：63 条原始主响应，1,416 组候选 A/B 一致；另 6 条原有广告 jq 独立回放。正式订阅不动，无 iPhone。[第八阶段 IT 之家](loon-practice/phase-7/NEXT_STAGE.md)。

## 2026-12-22｜第十五阶段与第十六阶段入口
[第十五阶段](loon-practice/phase-15/README.md)完成独立离线验收：冻结十插件静态盘点、两款授权旧包回放、合成冷启动/内存/故障及回归阈值。全部真机待办保留，无正式变更。下一步 [第十六阶段](loon-practice/phase-16/START.md)用自有合成信息流完成隔离流程。

## 第十六阶段｜独立实战
[真实案例与结果](loon-practice/phase-16/README.md)：直播吧 v0.1 的球迷群动作在独立盲测未通过；v0.2 撤下该动作后，仅 AI 展示过滤通过独立离线。回退点和全部真机待办保留。[第十七阶段](loon-practice/phase-17/START.md)已经起步。

第十七阶段：原生面板与参数回滚｜[离线验收、失败与真机待办](loon-practice/phase-17/README.md)；[第十八阶段计划](loon-practice/phase-18/START.md)。未改正式版本或权限。

第十八阶段：[跨运行时设置与异常恢复](loon-practice/phase-18/README.md) 独立离线通过。实际 Node/V8 与 Linux JavaScriptCore 对照；冻结 P17 的未确认回滚边界故障已复现，在隔离新原型中修复。真机待验，[第十九阶段](loon-practice/phase-19/START.md)。

第十九阶段：[二进制与混合编码隔离验收](loon-practice/phase-19/README.md)，Node/JSC 双引擎、独立盲测及性能通过；未复用缺安全 schema 的历史真实二进制抓包，真机继续待验。[第二十阶段计划](loon-practice/phase-20/START.md)。

第二十阶段：[异步生命周期与请求响应协作](loon-practice/phase-20/README.md) 独立离线通过；两轮独立资源回调缺陷均修复，真机待验。[能力盘点](loon-practice/phase-20/COVERAGE.md)及[第二十一阶段](loon-practice/phase-21/START.md)。

第二十一阶段：[多帧与增量处理离线验收](loon-practice/phase-21/README.md)，双JS引擎及真实Linux Node缓冲/超时/盲测通过，未知完整体不接管；真机待验。第二阶段[相邻续研档案索引](loon-practice/phase-21/PHASE-2-ARCHIVE.md)已补。下一阶段[协议结构变动与故障定位](loon-practice/phase-22/START.md)。

第二十二阶段：[协议差分与故障定位](loon-practice/phase-22/README.md) 独立离线验收，历史已知案例与新盲测分别记录；实际白屏/点击原因仍待真机。下一阶段[可审计诊断证据与最小复现](loon-practice/phase-23/START.md)。

第二十三阶段：[可审计证据、模型因果与最小组合](loon-practice/phase-23/README.md) 通过独立离线验收；真实白屏/点击尚无因果对照，真机待验。第二十四阶段[版本资产一致性及生效](loon-practice/phase-24/START.md)。

第二十四阶段：[版本证据、缓存与原子回滚](loon-practice/phase-24/README.md)，17个正式服务器资源只读盘点、原子升级/独立回滚通过，手机实际生效未知；[第二十五阶段规则语言](loon-practice/phase-25/START.md)。


第二十五阶段：[规则结构解析、范围证明、符号轨迹及只读审计](loon-practice/phase-25/README.md)。双引擎各32，独立27组，正式10份源审计。实际 regex 未进入有限证明子集，不作全域等价主张；真机与P24版本待办保留。下一阶段[变换语义/内容契约](loon-practice/phase-26/START.md)。


第二十六阶段：[JSON/jq语义、内容契约、系统级实验](loon-practice/phase-26/README.md)。双引擎各25、独立30组、系统组合17，真机和新HAR未做。十插件203 jq只读审计。两处盲测缺陷已修复，P24/P25及真机待办保留。下一阶段[HTTP响应信封与完整链路](loon-practice/phase-27/START.md)。


第二十七阶段：[真实本地HTTP链路、信封及性能](loon-practice/phase-27/README.md)。独立21组，双跳两模式各21事务、并发回归；大型体CPU降低但identity峰RSS最高+6.1%，保留baseline默认。真实HAR/iPhone未做；旧待办保留。[第二十八阶段资源预算](loon-practice/phase-28/START.md)。


第二十八阶段：[内存与并发预算专项](loon-practice/phase-28/README.md)：独立24组通过、1387系统字节/2424primary对照、12进程960测量；紧凑候选未过RSS与gzip尾延迟冻结阈值。双跳1547短压通过；两次45秒压力分别非预期不可用/观测计数不一致，均不推广，原实现默认。历史真机待办保留。[第二十九阶段](loon-practice/phase-29/START.md)陌生综合实战。


第二十九阶段：[陌生需求“街区活动簿”完整隔离工程](loon-practice/phase-29/README.md)。双版本独立内容与原子release，24/24独立验收，两个真实缺陷复现修复；384请求开发1MiB通过，严格655360资源配额下185非预期不可用失败，不推广。无真实HAR/iPhone；正式不变。[第三十阶段综合盲测](loon-practice/phase-30/START.md)。


第三十阶段（大规模训练收尾）：[毕业综合实战与完整总结](loon-practice/phase-30/README.md)，三个不同合成领域34/34最终独立组、实际本地HTTP及开发回归；保留初始失败、预封流程短板、P28/P29大体资源门槛和全真机待办。[30阶段能力地图](loon-practice/phase-30/CAPABILITY-MAP.md) 与[日常开发/维护/发布标准](loon-practice/phase-30/DAILY-DEVELOPMENT-RELEASE-CHECKLIST.md)。正式配置不变，不自动启动31阶段，后续按真实工程需求。

### 2026-12-22 虎扑第三方源码专项对照（只读维护）
- [Cloinhc 虎扑 vs 自研完整对比](third-party-research/hupu-cloinhc-2026-12-22/README.md)：锁定双方源码及线上资产；20 个独立合成场景断言通过，未新增原始 HAR 回放、Loon 引擎或 iPhone 验证。保留自研、禁止叠加；优先关注推荐直接接口及赛事逐项过滤证据，湿乎乎放行和所有既有真机待办保留。无正式插件、MitM、Vercel 部署或设置变更。

### 2026-12-22 微博净化日常维护教训（长期执行）
用户要求整个展示位置消失时，先确认实际数据容器和当前/原始HAR所有已知变体，若容器仅承载该位置，经用户明确授权做整块结构级移除；不要反复为同一位置追加文案或单一标签类型。验证容器删除、正常主体、交互、未知字段、关闭开关、防冲突和实际生效证据。若兼有正常业务才精确逐项识别。参见[18:03修复及失败教训](snapshots/2026-12-22/weibo-cleanup-1803/README.md)。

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


## 2026-12-23 07:24 北京｜虎扑双会员整排再核（8.2.78）
- 用户新截图要求去红单会员/虎扑会员整个原生卡排；读取 07:22:28 实际 HAR，416交换/374虎扑/73 JSON。4份个人中心 lego/data GET200 都是 mine page 且 cards=[]，两张会员卡仍在截图；4份 bplapi/user/v1/more 返回 vipInfo/redVipInfo 形状同8.2.77；仅 redVipInfo 多业务标识字段（不记录值），无明确布局显示控制字段。themis/ab 只命中既有 vipswitch_ios/vipswitch_v38。会员页面 /api/vip/red/member/center/status 与 /api/vip/userInfo 等属于独立会员详情/商品配置，showSubscriptionEntry 非主页面整排行为证据，绝不改变订阅、SKU、身份或权益。
- 旧七轮删除/null/空对象/全局开关/isShow=false未能隐藏整排。本次没有新的可证实主页面容器控制字段；判断原生布局很可能由本地创建，但未反编译/真机新规则，不能声称已证明永远无解。不重复旧方案，不改正式0.2.0、MitM、账号、客户端、Vercel；保留全部原有功能。仅脱敏结构汇总，原HAR、账户及其他私密值不提交。此次私有收件1个短Linux任务成功，不触发GPT Translate。

## 2026-12-23 13:30 微博最新微博同步净化（独立线上测试，未转正）
- [候选/基线/工具/回放证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-latest-1330)；[测试订阅](https://loon-weibo-detail-test.vercel.app/weibo-latest-1330.plugin)。
- 上传13:29:51，282请求；四条原推荐专用规则扩展精准最新接口，80单规则+10链式实包、168离线断言通过。最新3广告+12荐读+6组标签清理，75正常状态保留；快捷评论未知类型不扩判，热评实样未出现，待真机。旧测试资源保留，正式21:50字节不变；禁叠加，关闭测试恢复正式，未批准不转正。

## 2026-12-23 13:46 微博正式发布（13:49 线上验收）
- 用户明确要求普通净化直接发布正式版、异常回滚；最新政策见 [RELEASE-AND-ROLLBACK](https://github.com/zjsunsun1-eng/loon-/blob/main/RELEASE-AND-ROLLBACK.md)。13:30候选已转正，原[正式订阅](https://loon-sunsun.vercel.app/weibo-profile-compat.plugin)不变。
- [正式源码、旧版备份与33项线上回读](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-promote-1346)；正式 dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe READY，前部署 dpl_CbGEpFtxFmjWuUQGAtxPmHFFTKGK；32非目标资源不变，168离线断言再次通过；13:29:51上传的90项实包回放沿用（规则完全相同）。真机待使用反馈，不再阻塞普通发布，未知快捷评论与热评实样缺口保留。旧测试仅历史，禁叠加；回滚单文件优先。

## 2026-12-23 13:52 微博最新流快捷评论框结构变体正式修复
- 13:51截图确认快捷评论框残留。13:29:51上传282请求，最新75处缺失 comment_guide_type 而具有启用/非空提示/扩展结构（截图同提示11处）；原默认开关复用、两接口互斥、30项实包/104项合成断言通过、其他类型保留。29开关、22 Rewrite、2 Script、1 MitM。原订阅不变，[源码、证据、回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-comment-guide-1352)；dpl_Ft4s1agyufxLJpJXryeBUk3vp1yK READY，32其他源UID稳定、目标和两个脚本在线字节一致；回滚dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe。真机修复后待使用反馈。

- 2026-12-23 20:07：菜鸟净化首次正式发布，Gemini 交付 commit 463cfaa77ab7849618638601bc7246c45259bffe；18:43上传原始 HAR 26,527,149字节、兼容索引48f541fba014ee783f0118126ab2a3362fb4973d。沿用其9/9 jq离线验收，不复跑；正式仅追加Apple CDN 512×512图标和19:57元数据，5开关/6 Rewrite/0 Script/2精确MitM不改。正式订阅 https://loon-sunsun.vercel.app/cainiao.plugin；预览 dpl_6WZnCpUs83FZGabdb7e7R7mfFS4G、正式 dpl_7CT5ANCCwZFeKwFh4YNTRvzCv5T2 均READY/HTTP200且全文一致，主域名指向正式，34资源仅新增cainiao.plugin，原33 UID完全不变。Git blob 7a3d0210d6eabff5d85a6d6531e5f91ec0154ac4、SHA-256 eb6a2d0ba5506cdb8cf6fa581aa306ab9f0179bd511489c4f0617d1af65d3574；首次发布，回滚优先用户停用菜鸟或单文件恢复（无旧菜鸟文件），旧生产 dpl_Ft4s1agyufxLJpJXryeBUk3vp1yK 备份；真机待使用反馈，不重复专项验证。证据 development/snapshots/2026-12-23/cainiao-release/evidence.json。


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

## 2026-12-24 14:54 虎扑热启动测试版 0.2.2（按实际线上正式重基）
用户发现13:43测试版圣诞大战栏目仍显示，要求用最新正式版重做。实际HTTP200下载生产 hupu.plugin 0.2.0，SHA256 `7eaf467c93f7fc277242a0df696389277c384ea1b977c625cd3d43ef0a820e8b`，Git blob `8b6294934d9b09843237c22a8745596752fe2760`，与 main 完全一致。0.2.1测试本身也有默认开关 `home_christmas_tab=true` 和完全相同的规则，非旧正式源码漏规则。四份最新热启动HAR没有导航详情接口，无法证明残留原因，需留意设备开关/频道配置缓存，若仍残留需新导航HAR。
重新从实际线上完整0.2.0生成0.2.2-warm-test，42既有开关、50其他Rewrite、脚本、MitM原样，新增仅开屏实验；测试中保留圣诞大战原规则并默认开启。13包966请求、15,680条件断言通过；使用12月23日06:47真实脱敏导航38项重放+57断言，只删圣诞大战一项，37其他导航原样；正常视频/热榜互斥组合保持。不是本轮真机验收。新候选 SHA256 `6945683d65fca4c3aaabe62efaec127e45e1adeb584fca0e38483462ad656476`，源码/测试/证据 `development/tests/hupu-hot-start-rebase-2026-12-24/`。只交付独立测试，禁同时启用两个完整虎扑插件；正式订阅、菜鸟V6及其它资源不改，不触发Actions，不新增Vercel部署。关闭实验开关恢复0.2.0规则；如不满意停测试启正式。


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

## 2026-12-24 22:44 北京｜微信两版真机未生效，暂停研究
用户明确反馈两版均未去掉圈选组件。V1真实getainfo两次命中且ainfos为空仍显示；V2 76项离线通过但无真实/s HTML，原生快速阅读差分及加密链路限制仍待证，真机六项均未去掉；订阅精选未找到明文入口。状态「暂时停止研究，尚未找到有效净化入口」，不是永久无法净化。保留两版源码、证据及回滚，设备停用实验插件即可。新证据或新能力允许复查，其他广告不受限制。详见 development/case-studies/wechat-recap-2026-12-24/README.md；本次仅归档，不部署、不改插件、不触发Actions。

## 2026-12-25 05:00 北京｜ZenMoFiShi 兼容转换重新试验
用户明确要求重新转换并发布供个人真机验证；上游 [TxvideoAD.snippet](https://github.com/ZenmoFeiShi/Qx/blob/main/TxvideoAD.snippet) 与 [Txvideoad.js](https://github.com/ZenmoFeiShi/Qx/blob/051d63e2f5e17aabcf051dfdb7dc0c75a6a125c8/Txvideoad.js) 核对：脚本 blob b5cd570d3db7f0eb2a6d08de9729ee38d2039a89，和 12月15日失败案例完全相同。此次没有新协议证据，只因用户明确授权在新版 Loon 3.5.5 复测，不代表旧失败已解决。复用旧自有兼容适配器（原作不再分发，运行时仅加载作者固定SHA源码，长度/FNV校验，首次需要GitHub访问并本地缓存；读取失败原样放行，保留青少年保护），源作者明确仅供自用。Loon 官方文档确认 binary-body-mode 对应 Uint8Array body，而 QX 原作 bodyBytes 需桥接。保留原范围2个域名规则、5个入口、4个MITM主机；测试版独立 URL，不覆盖其他插件，不恢复旧 txvideo.plugin。7项合成测试通过（缓存文本、下载、本地缓存、失败/篡改回退、无效JCE、合成开屏RPC二进制、未知请求透传），没有新HAR或真机测试。Vercel dpl_BtBysMXGdqQdssFfPhbzoKnCBL2P READY；40文件树中原38项UID均不变；新增插件与适配器线上HTTP200全文一致。旧部署 dpl_DkoGa9Nwbbfr5DByAsPwZovimxoe；停用独立测试即可回滚。订阅 https://loon-sunsun.vercel.app/txvideo-zen-retest-20261225.plugin；[插件源码](txvideo-zen-retest-20261225.plugin)、[适配器](txvideo-zen-retest-20261225.js)；真机待验。禁止启用旧重复净化插件，出现播放异常立即停用。无Actions，无其他项目修改。

## 2026-12-25 10:54 北京｜腾讯视频独立自研 V1（新版实包）
- 用户更换腾讯视频版本，报告第三方原方案实际失效，要求不完全复用。原始 HAR 1445，10:53:53上传，84,996,182字节、1,025请求、抓取10:40:03–10:41:01；仅私有原件读取，公开仓仅结构、汇总与自研代码，不上传个人数据或原始媒体。
- 从本次数据独立推导 5 条精确 Protobuf 路径、JCE 129278 真实广告列表及 129513 原生开屏配置。保留原生空广告状态及非目标字段，未知格式透传，不改请求、会员、授权或播放资源。
- 1025条实包逐条回放：22响应精准变换、32信息流/详情广告组件移除、16非空广告扩展恢复为原生空结构、4条真实播放广告移除且保留6空广告状态、4份开屏配置修改；387开关检查及22幂等回归，通过独立协议重解码；76影音请求逐字节不改。真机未验证（包括本地缓存、播放器等待及暂停广告），APP版本号未从样本可靠提取。
- 独立测试订阅 https://loon-sunsun.vercel.app/txvideo-independent-v1.plugin；原R2/画质及其余42个资源UID不动，新部署 dpl_GnRqWa9xZMQM9jXmezUpeu41HyzL READY，44资源树核验，脚本/插件稳定域名HTTP200全文一致。关闭旧腾讯净化（含其他第三方插件）及新插件对照，不叠加，异常停用V1回滚旧部署无需覆盖。官方图标未取到验证URL，不冒用。无新MitM外的远端调用。详见 [本次档案](https://github.com/zjsunsun1-eng/loon-/blob/main/development/case-studies/txvideo-independent-2026-12-25/README.md)。

## 2026-12-25 19:48 北京｜虎扑净化 0.2.3 轮换活动频道
Google 云盘原始 HAR 1463_1798199016918.har 实际读取 12,209,905 bytes、324 请求、19:43:39.913–19:43:51.329；导航 GET 8.2.81 HTTP200、topNavVersion=0、navVersion=1712、38项。年度报告 en=2026/navId=78/type=H5，旧圣诞大战 en=gamexmas/navId=77/type=H5。保留原默认开关 home_christmas_tab，显示标签改为隐藏首页轮换活动栏目。按两个已证稳定ID+类型识别，不依赖中文文案；后续候选只在 fifa 与 aiai 的已证相邻位置、唯一命中、H5、usePic/isFollow=true、活动图标/属性及虎扑自身活动跳转结构共同满足时移除，歧义放行。普通频道、其他H5、原有43开关默认值、51 Rewrite、2 Script、3 MitM、湿乎乎及热启动规则完整保留。原始真实响应38→37其余字段逐字节等价（JSON结构比较）；旧实证脱敏38→37；未来槽位/反例/视频隐藏与互换56项断言通过。未进行Loon引擎或手机真机验证。原始HAR不上传。
Vercel dpl_4oZ8XJXy335cHzdFfYim5EBpRncL READY，https://loon-sunsun.vercel.app/hupu.plugin 原订阅不变，58 HTTP200，57非目标资源 UID及正文哈希不变；插件 SHA256 3b1f9650f12b3d6de86402ee9c6071ebb5f2d6286025312f56fff8d25656101a，回滚基线 dpl_rkPW7BzaB3Rj5HsC26QT4Qe4Gtmw。关闭原开关或仅恢复本插件旧版，不整体回滚其他插件。完整归档 development/snapshots/2026-12-25/hupu-activity-1948/README.md。

## 2026-12-26 04:30 北京｜IT之家净化红包横幅补漏
04:27:13 用户私有抓包，75请求、appver955；napi.ithome.com/api/topmenu/getfeeds 的 data.list 21项，目标为 feedType=10004、feedContent.itemType=1、已证实支付宝 YYYY-zfb/banner.html 路径。扩展既有 removeHongbao 默认开启，不新增开关/MitM/脚本，旧10023红包规则保留，非目标20项原样。真实 jq 16组开关+16幂等、16合成边界通过，Loon真机待验证。正式 Vercel dpl_J6mj5ZnoDJkaHZgNkqK5nvZwSMQm READY，原订阅 HTTP200，58资源逐一SHA1回读、57非目标不变；目标SHA256 95a355340cd0d32bfe49a9edecdecbecaf31487d800d9c79d5b5e4916079b8c5，旧部署 dpl_4oZ8XJXy335cHzdFfYim5EBpRncL。回滚单文件或暂关红包开关，不整体回滚其他插件。[脱敏证据、测试和回滚](snapshots/2026-12-26/ithome-hongbao-0430/README.md)。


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


## 2026-12-27 12:49 版本｜头条轮播 / 游戏频道快捷入口
12:44上传1485（99请求）#73、12:46上传1486（130请求）#107：2_头条列表 pageIndex=0 首元素 huanDeng，6个子项；其余24条保留。1486 #20：19_游戏列表 pageIndex=0 首元素 wangYe，contentUrl 路径 /zt/channel_navigation/banner_Channel_19_20_20260913165257.html?channelId=19；#15/#24 HTML实有游戏榜单/发售日历/优惠促销/金币预测，#83为304。直接移除父列表元素，无须拦HTML、不会留100点占位。只增 headline_carousel、game_shortcuts 两个默认开关，并入既有列表响应脚本，不增原生响应Rewrite、不抢占旧脚本；旧12开关、Rule/Rewrite/MitM及详情脚本不变。25真实响应、728旧开关逐组对比一致、2912新旧开关组合（48目标删除、2864不变）、18边界测试全过；正式Vercel 12:50:03 READY，63/63线上SHA256回读一致，原62资源仅目标plugin变化，新增版本化列表JS。真机尚待用户反馈。回滚：分别关闭新增开关或恢复上一快照 dpl_6y5V13dnijG1HhWyhi71r5GXiQDQ。 [证据与版本档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/gamersky-home-modules-1249)。

## 2026-12-29 07:06 北京｜Safari 谷歌搜索修复 V1.0 已正式发布：只对 HTTPS GET www.google.cn/search 及其参数原样作302跳转至 www.google.com；1独立默认开关、1 Rewrite、0 Script、1精确MitM，不改DNS/策略。06:40:11私有HAR29条直接读取，旧目标304/GEOIP直连且无rewrite，79离线断言（1/29目标、28未变），69/69线上HTTP200及SHA1/SHA256均一致、68旧资产原字节不变；真机尚未验证，关闭或删除本独立插件回滚。部署 dpl_BeqTVta1aYtLPhbGjktXHGQ7JPd2 READY，正式URL https://loon-sunsun.vercel.app/safari-google-search.plugin 。

[完整档案](plugins/safari-google-search.md)


- 2026-12-29 11:12 北京｜直播吧竞猜及球迷群推广：11:08:38 上传 HAR1519 共77请求，零基45、75同一文字直播页命中两类各1项，均live_pid=-13。竞猜仅匹配 m.zhibo8.com/appurl 的独立 type=quiz_live 查询参数与 -13；新增置顶 livequiz 默认开启。球迷群原 fangroup 保留 -9 及其他严格多字段条件，新增 -13，保留开关及旧标签。原 livepromo、评分、比分、评论、直播文字、其他路径、Script、MitM、现有120px图标HTTP200和订阅不变。10个实包列表96对象，4开关组合40次、幂等及负例共88断言；默认去除2个竞猜、2个球迷群重复响应中的目标，92正常对象原样，真机待验。源码 74d9895031ecc63151efa0510953c5c690fd96af，blob 747587045131b9ff75eef51327f2112b7f6db713。生产 dpl_3crTCY5F2bk4wKMqFbMK9CXF3Zsr READY，原 https://loon-sunsun.vercel.app/zhibo8.plugin HTTP200、SHA1 250bd9359cc79e12688900d47d1c99457919389d；69个部署资源逻辑路径及UID核对仅目标文件变化。旧部署 dpl_BeqTVta1aYtLPhbGjktXHGQ7JPd2，回滚优先关闭 livequiz/fangroup 或在最新站点单文件恢复旧UID，其他插件发布后不得整站回滚。Actions 0；原始HAR不上传。[脱敏证据和校验](https://github.com/zjsunsun1-eng/loon-/blob/74d9895031ecc63151efa0510953c5c690fd96af/development/tests/zhibo8-20261229-live-quiz/receipt.json)。


- 2026-12-29 11:17 北京｜**竞猜模块修复第二轮**：11:16:10上传 HAR1520 共69请求，零基45 page_10/1380.json 明确新版 livequiz 已匹配但竞猜仍显示，比赛第四节的 live_pid=4，与11:08第三节 -13 不同；因此不是缓存或增量路径缺失。只删除原 livequiz 的节次条件，以原 host/path 精确独立查询参数 type=quiz_live 定位整体模块，不依赖标题、图片或节次，原 fangroup、livepromo、其他开关不动。两实包24列表195对象，206断言、实际移除3竞猜与2重复群推广对象、保留190正常对象；覆盖 -13 与4真实值、全部模拟节次、非目标query、异常和幂等。11:12真机未成功，11:17待真机。源码 fc551bfdec4bf0fc3124bffa484b842aad60feed，blob 0b1c43d6744460b7d2c7cdb1523fff8eab705427；生产 dpl_E4Xp1QqJ87U4NwzCwDeTuK3sDjnA READY，69资源UID仅zhibo8.plugin变化，新SHA1 a3db3086224d736838d8d2f872a133af72c6e119，原订阅不变；回滚关 livequiz 或仅恢复旧文件。原始HAR不上传，[脱敏证据](https://github.com/zjsunsun1-eng/loon-/blob/fc551bfdec4bf0fc3124bffa484b842aad60feed/development/tests/zhibo8-20261229-live-quiz/receipt-1520.json)。


- 2026-12-29 11:22 北京｜**球迷群模块修复第三轮**：11:21:24上传 HAR1521 共60请求，零基35 page_10/1480.json，第四节 live_pid=4，「登蜜集结」推广其余身份/深链与第三节一致，11:17旧fangroup仍有节次限制。去掉节次判断，保留原严格 broadcaster=直播、m.zhibo8.com/appurl、mini_program_type、contact路径及siyu标记，整块移除，不按标题或号码通杀；livequiz保持11:17版。三实包27个列表219对象，230断言，3竞猜及3群推广重复响应目标被去除，213正常对象逐项相同；覆盖真实-13/4、合成各节次、非推广链接、异常及幂等。11:22真机待确认。源码 514bedaae149999da5090a4c3f7ebcfe5a1acc4d，blob 2f691a15a9b3c689795d675ecd8806537729322a，生产 dpl_DrB5h1n5LLy7hjSJc8ZfcseVRzT3 READY，69个资源逻辑路径/UID只目标变化，SHA1 23b52488ffda48d158045c4ff05692aa571e7e27，原正式订阅不变，旧部署 dpl_E4Xp1QqJ87U4NwzCwDeTuK3sDjnA。回滚单文件或关fangroup；原始HAR不上传。[脱敏回放](https://github.com/zjsunsun1-eng/loon-/blob/514bedaae149999da5090a4c3f7ebcfe5a1acc4d/development/tests/zhibo8-20261229-live-quiz/receipt-1521.json)。

## 2026-12-31 03:45 北京｜微博首页顶部活动卡模板修复
03:41:10 上传 HAR 1545（14,625,165 bytes/145请求）。三次推荐流5个明确广告旧规则全部删除、27正常卡保留；第43/62条 loadedInfo.headers[] 中 type=1024、data.readtimetype=header_card 且包含限时活动内容、背景、关闭动作及按钮的模块均漏删。新增独立默认开启 weibo_feed_header_campaign，整卡去除，不匹配品牌、标题或位置；保留原所有普通微博、bottomTab和原其他规则。25断言，包括完整旧Rewrite链复现、真实2张活动卡清理、幂等和其他模板保护。特仑苏详情、评论和 brand_ai_comments 实包存在，广告AI评论为空；目标首页品牌卡未捕获，未盲改广告判据。正式订阅不变 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin ，Vercel dpl_69uSjv4jZJE4PUcQvKxyVrGdsqsY READY；71/71实际线上HTTP回读与SHA1/本地预期一致，仅目标插件发生变化、70非目标完全一致。真机待验；关闭新开关或单文件恢复 development/snapshots/2026-12-31/weibo-header-campaign-0345/formal-before.plugin；不整体回滚其他插件。候选证据和旧版归档 development/snapshots/2026-12-31/weibo-header-campaign-0345/audit.json（源提交 37fec299a2c8302a7f57454c5ec686e41a076c04），本次无原始HAR或用户数据入仓。

## 2026-12-31 03:55 北京｜全部自研净化插件第二轮复查（03:57正式部署）
逐一实际读取14个现行维护入口，共303独立开关、291条件路由、246 jq全部编译、11 JS语法通过。实包与结构回放、未证和错误探针分开记录；不把空载荷错误当成真机故障。微博03:45已修复顶部活动header_card：03:41:10 HAR1545。游民星空原1498实包两种游戏库模块存在确定位置/标题依赖，移除依赖、改按模板身份和子组件结构；原25→23、一级5项保留，277断言含1537旧实际路由256组合等价。新增版本化JS仅实际游戏库入口引用；旧JS和其他全部开关、MITM和路由保留。另实际复验微博3次3广告移除18正常、直播吧27列表9推广移除213正常、虎扑历史fixture90项、奇游672合成、联通256合成、IT之家64合成、小黑盒27合成、游民实际广告配置2项。电信仍是四图片实验，腾讯视频多个诊断/回滚、微信/漫画/微博独立测试不混为正式；未改已稳定或缺实证的预期功能。正式 Vercel dpl_Ad7iYm3DFa18NTHYEz9F4bAHvCzj READY（北京时间2026-12-31 03:57:49），72/72稳定URL实际HTTP读回逐字节一致，旧71文件中70项未变，仅gamersky.plugin更新另新增脚本；原订阅不变 https://loon-sunsun.vercel.app/gamersky.plugin 。真机待验；仅单文件恢复 development/snapshots/2026-12-31/global-module-audit-0355/before/gamersky.plugin（旧JS仍线上）或关闭两个游戏库开关。详见 development/snapshots/2026-12-31/global-module-audit-0355/AUDIT.md 。无原始HAR、用户数据入仓，0额外Actions。

## 2026-12-31 05:54 北京｜虎扑净化0.2.6 开屏上游配置整模块实验
实际重读12月25日19:44:18上传的HAR1463（12,209,905字节、324请求，虎扑8.2.81）；index319 GET /3/8.2.81/config/app HTTP200/278ms，code=1、data.page_pid[175] 包含唯一 {page_id:"boot",boot:{pid:999,position:0,tt_slotId_list,ylh_slotId_list}}，旧规则没有配置入口；index8/318 999 POST 已原生空响应8/11ms。新增默认开启独立 splash_boot_module，与原 splash_fast 共同控制，只在精确GET/HTTP200/成功JSON及唯一已证形状匹配时移除整块boot；不匹配或歧义原样放行，不改缓存容量、频控、SDK超时、其他174页面、其他42个data键、所有旧规则/开关、JS、MitM和湿乎乎保护。真实回放175→174、362断言通过；线上72/72资源实际HTTP200/UID及字节一致，71非目标不变。Vercel dpl_5Xg7vPErXhhLihf6dD4Buo46txQh READY 2026-12-31 05:54:21，同正式订阅 https://loon-sunsun.vercel.app/hupu.plugin 。用户明确要求试试；未做真机渲染测试，旧缓存或原生启动容器仍可能闪白，不承诺消失。关闭新增开关恢复旧功能；旧完整0.2.5保留 [备份](development/snapshots/2026-12-31/hupu-boot-module-0554/before.plugin)，其他插件不回滚。原HAR不入仓、仅脱敏结构及测试，详 [专项档案](development/snapshots/2026-12-31/hupu-boot-module-0554/README.md)。


## 2026-12-31 15:10 北京｜首页关注隐藏及游戏前置
15:07:35 上传 HAR1547（5,602,335 字节、137请求，游民6.34.91），零基107 GET `router5.gamersky.com/@/homePage/index/6.34.91/530153/App_iOS` HTTP200，实包匹配为 HTTP；旧原生Rewrite/Script均0。`channels` 依次为关注1、头条2、游戏19，头条 `beDefaultChannel=true`。新增两个置顶独立默认开启实验开关 `gs_nav_hide_follow`、`gs_nav_game_first`；唯一稳定 channelId+listName 匹配，完整对象交换并删除唯一非默认关注项，不改默认频道或其他字段。两项默认得到游戏19→头条2；已前置幂等，重复、缺失、失败结构防护。27项 jq/结构断言通过，136非目标请求不匹配；现有18总开关、16 Rewrite、3 Script、3 MitM。正式订阅原址，Vercel `dpl_5DfsZFzbDYJVnbXbWBYCYZiKtxeF` READY，72/72线上HTTP字节SHA1与部署UID一致，71非目标不变，图标200。真机尚待验；关闭对应开关恢复，或只恢复 `gamersky.plugin` 旧版。原始HAR不上传；[脱敏实证与恢复](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/gamersky-home-nav-1510)。


## 2026-12-31 15:15 北京｜首页导航协议实机纠错
15:13:04上传1548原包（7,031,985字节/177请求），零基153 HTTP GET homePage/index返回1、2、19，_loon.rewrite=0、script=0。15:14用户截图确认15:10版及两开关已启用，15:10真机失败并非缓存或未更新。实际发布规则错误限定 `https:`，前轮离线匹配用独立正则 `https?`，未从发布插件提取验证，遗漏HTTP。仅将导航规则正则 `https:`→`https?:`，不改jq、开关、其他规则、脚本或MitM；直接从发布文件解析实际匹配正则：1547#107、1548#153旧均0，新均1，312非目标不匹配；两实包4开关组合与幂等16断言，默认3→2且头条仍默认。Vercel `dpl_GMQBEAwBVs5AebEUvLR93WoDKmkr` READY，72/72线上SHA1一致，仅gamersky.plugin改变（SHA1 `0acb6cb2ac86722f528ee61912b0d9130ce1aaa6`，Git blob `8fac3afb219283c83d07c647dd91bf0b2e03250c`）。原订阅不变，图标及旧功能不变。第二轮真机待验；回滚关对应开关或恢复原03:55备份，勿整站回滚。后续测试必须从最终发布文件提取正则逐条匹配真实URL，不得独立手写测试正则代替。原HAR留私有云盘，[证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/gamersky-home-nav-1515)。


## 2026-12-31 15:21 北京｜游戏默认频道
15:20用户真机截图证实15:15修正版成功：关注消失、导航游戏→头条，头条仍默认。15:21用户明确要求“直接进游戏”。在同一已验证HTTP原生规则内新增独立置顶默认开启 `gs_nav_default_game`，只有唯一频道2、19及唯一旧默认为头条、游戏标记为false时，将头条默认标志false、游戏true；已是游戏默认/歧义/其他默认原样，其他字段及所有旧规则、开关保留。两真实HAR1547#107和1548#153，实际最终规则解析匹配，8组合及幂等、保护共40断言通过，默认输出频道19 true、2 false。Vercel `dpl_BNLApDmjRRqottG3kxnjpmoaMHtb` READY，72/72线上资产字节SHA1一致，71非目标未变，原订阅不变。15:15布局真机已经通过；新增默认进入游戏功能尚待真机。关闭新开关恢复原默认，或单文件恢复15:15备份。原始HAR不上传；[证据与回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/gamersky-home-nav-1521)。

## 2026-12-31 16:53 北京｜虎扑0.2.7 首页图片布局独立实验
16:46:17上传HAR1549（8,016,768字节/264请求），零基216首页hotList 8条帖子，图片对象只有width/height/url/type/is_gif，无单独大小图模板；同版12月25日19:44:18 HAR1463（324请求）一致。实际检查两份themis GET /ab?app_version=8.2.81 HTTP200，1549#246 CLIENT 551项、1463#316 CLIENT 548项，唯一 bufferstyle2025 字符串0；poststyle=2、feed_params=1、bigcardclick=0、IOSImageQualityPolicy=1均不改。仅基于名称推测布局候选，未获真机因果证据，不承诺小图。用户明确继续。新默认开启独立 compact_feed_layout，严格GET/200/8.2.81/CLIENT.entryNum一致/唯一k及精确字段形状，只改该v 0→1，其他字段原样；仅新增精确themis.hupu.com MITM域名，保持其余域名、广告、开屏、帖子、原图和开关。真实回放2份、畸形/重复/幂等/精确URL共606断言通过；未实测Loon引擎和设备布局。正式0.2.7 blob 8a289ac1e2d173192f8b9fe35f42401d8fe5007e，Vercel dpl_7JAS6MeEHUhLhBJUAmfDFGV19KwE READY，72/72线上字节及UID通过，71非目标不变，原订阅不变。关闭新增开关回滚（客户端如缓存需重新启动）；旧版单文件备份保留。无原始HAR、个人配置或帖子正文上传。[证据与回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/hupu-feed-layout-1653)。

## 2026-12-31 16:58 北京｜0.2.7 真机首次验证
实际读取16:57:51上传HAR1550，7,139,655字节/168请求。themis /ab 零基159 请求16:57:19.114，耗时186ms、HTTP200、实际 `_loon.rewrite` 命中compact_feed_layout，返回bufferstyle2025字符串1；其余四个候选值不变。hotList零基125请求16:57:19.670，耗时968ms、HTTP200，9条mt，用户16:58截图对应真实单图720×1333，仍大占位。新规则命中成立、首次冷启动视觉未改善；不将配置名称当尺寸证明。若客户端启动前读取旧缓存仍有一次冷启动验证价值；用户只需再彻底退出打开一次，不需反复试验。若仍失败回滚该独立开关/规则并停止此假设。尚不更改正式插件或Vercel。原始HAR及私人内容不入仓。

## 2026-12-31 17:04 北京｜虎扑图片布局实验真机未通过，单插件回滚
用户17:04两张后续冷启动截图，单图均约679×902像素，与16:58同一显示容器宽高基本一致。结合1550真实配置1已命中，bufferstyle2025=1未能实现缩小，排除本路径；不能据此证明所有客户端原生布局永远不可改。没有再次要求抓包；不尝试其他AB猜测。只恢复原0.2.6完整文件及原3个MitM域名；保留实验0.2.7源码、记录、原始回滚与全部其他功能。Vercel生产重新指向原已READY部署dpl_BNLApDmjRRqottG3kxnjpmoaMHtb（非目标71资源UID逐一完全一致，72/72 HTTP正文SHA1验证）；原订阅不变，不新增构建、不改游民等任何非目标资源。不上传截图或原HAR。用户更新插件即可，终止该假设。

## 2027-01-01 09:54 北京｜微博消息汇总角标隐藏（实验）
实读09:17:24上传HAR1556（3,677,901字节、70请求）。全局未读和消息列表汇总实际均为 dm=2、dm_single=2；没有底部独立字段。仅新增默认开启的 weibo_message_aggregate_badge，精确GET/200 api.weibo.cn 的 /2/remind/unread_count 根和 /2/direct_messages/user_list 的 .unread_count 两个数值字段置零，不改变会话未读、消息内容、系统通知、其他未读分类及推送请求；不调用已读API。上部汇总数字也可能消失；仅真机能验证显示。两路原先均命中外部核心脚本且已有不同过滤；用户确认另有两个第三方微博插件，先停用二者再使用自研。禁止覆盖、加载或分发第三方源码。jq 1.7 原始/改写共4真实响应和边界共53项断言通过，70请求仅2命中；原开关、Script、Rewrite及MitM保留，新增1开关/2精确jq。正式订阅原址不变，生产 dpl_9eu27J3B7LtRzU8qFsVb9RJkfCbr READY，72/72线上HTTP200；68文本资源SHA1一致，4图片HTTP200且对应旧源UID不变，71非目标源UID一致。仅目标SHA1由 41d427772d28e7adc4fead56b1e81708825f6595 变为 258940450e5a6a4afeb55eb0b0b2acbaf0cd6d14。关闭该开关精确回退，旧生产 dpl_DbC6ufr6Q8zHfLs8zabqvWu9ripL 与 before.plugin 保留。未真机验收。无原始HAR、个人信息入仓。
[专项档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-01/weibo-message-badge-0954)。

## 2027-01-01 10:13 北京｜微博全部消息未读角标隐藏
用户明确授权全部隐藏（含会话数字）。09:17:24原始HAR1556，09:58:45及09:59:48抓包助手真实兼容索引；上一版最新响应的dm/dm_single已零但真机底部红点仍显示，实际会话未读2及1。此次沿用同一个默认开启开关 weibo_message_aggregate_badge，标签改「隐藏全部消息未读角标（含会话数字）」。精确GET/200 /2/remind/unread_count：仅显式消息汇总字段数字置零；/2/direct_messages/user_list：同样聚合字段、current_dm_unread及每个第一层user_list[].unread_count 数字置零，完整保留会话、正文、ID、排序、其他字段与服务器未读状态。新增 /2/remind/group_unread 精确结构覆盖，仅 count 置零，force/default不变（实包原为0，未声称非零正例）。不递归通杀，不调用标已读，不改后台推送、账户设置、动态/首页未读、其他非消息字段；其他46开关、旧规则、2个Script和MitM原样。jq 1.7 67/67断言通过：09:17完整原始/改写5真实响应，09:58/09:59共4真实字段投影（后两份为脱敏抽样，非完整HAR），70请求仅3匹配，异常与未知类型放行，保留正文及长整数ID，关开关原样。不保证本次底部UI消失，待真机。正式订阅原URL，生产 dpl_9LQ2Fbfg8h6KfMyHXuQbhsMfMeG9 READY，72/72稳定HTTP200；68文本SHA1一致，4二进制图片HTTP200且源UID未变，71非目标路径及UID全部相同。目标SHA1 c0482abdd695348be619d2c311241d78f0a704c5，上一版SHA1 258940450e5a6a4afeb55eb0b0b2acbaf0cd6d14。关闭独立开关即恢复未读UI字段，亦可只恢复 before.plugin（09:54版）；旧部署 dpl_9eu27J3B7LtRzU8qFsVb9RJkfCbr 保留。不公开原始HAR及个人信息。
[专项档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-01/weibo-all-message-badges-1013)。

## 2027-01-02 北京｜全自研净化插件强制原始HAR模块证据与发布门禁
继承并执行 [最新强制规范](MODULE-PURIFICATION-RELEASE-GATE.md)。所有开发者每次修复前先读最新 main、原始完整HAR及目标档案；整广告接口/模块优先，禁止猜字段标签和编号，字段级仅实包证实且说明无法模块化。必须实际执行 `development/release-gate/preflight.py`、`gate.py` 及正式发布唯一入口 `connector-publish.js` / `connector-source.js`。缺证、无真实回放、正常业务保护失败、未知适配器或候选/基线变化自动阻止正式发布。回放与真机分开；合格即原址直接更新。既有插件不做无意义全量重复审计；不得绕过门禁。本次仅工程规范与程序，不改任何正式订阅或规则。


## 2027-01-02 05:32 北京｜联机宝净化模块补齐（已上线，真机待验）
- 05:24:08 上传 HAR1563，6,758,407 字节、87 请求，原始响应真实读取。原插件只匹配 client_type=20，新增联机宝 iOS client_type=30 的独立广告接口整组删除（实证5组：10/9/3/2/7、同组 adv_type 一致）；同一活动的横幅、竖版与大学生特惠素材已实际提取/读取。
- 游戏内促销弹窗 game_notices：3次原始响应中的整条非必读 PIC 推广模块（客户端30/35），以实际专用活动落地模板联合结构匹配，不按活动ID、标题、品牌猜测。工具 customize/list 的2个商业跳转卡整项删除，5个实用工具原样保留。未删除游戏公告非推广类型、会员权益、设备/游戏列表、加速参数、绑定、教程与未知加密配置。未证的本地内容保留。
- 3个默认ON独立开关；原5开关、7规则、MitM及图标保持不变；候选8开关、10 Rewrite、无JS。完整87请求遍历，5原始响应改变（5广告组+3促销模块+2工具=10模块），82不命中；门禁11回放（5正例+6同主机跨接口实际保护），另9合成负例；纯广告门禁新增适配器25单元通过，旧微博34真实回放通过。真机未验。
- 原订阅 https://loon-sunsun.vercel.app/qiyou.plugin 不变。源码 `1bff875a511b02742a0bc3aa6ab4476efb706802`、Vercel `dpl_EPGXx8n4gdUdFVAYT9FPtXi61nmW` READY，72/72稳定URL HTTP/字节SHA匹配，71非目标资源不变；本次 SHA256 `5fe6e8ec057075a3684dd6858e5cd609b0353ea5034a414ff44de251245afbcb`。原版本保留，关闭新增对应开关可恢复。
- [本轮证据与回滚](snapshots/2027-01-02/qiyou-module-0532/README.md)，公开档不含HAR、用户数据、图片或私人链接。


## 2027-01-02 08:15 北京｜直播吧完赛赛况净化
08:09:10上传HAR1564，318请求、6个目标原始响应；整块去除赛况战报/集锦列表及入口、分节比分、双方最佳；实际 finish.list 重排集锦至赛况后并移除评论，真实评论资源指针去除，底部原生控件待真机。保留球队统计、主比分、评分与正常业务。4开关默认ON；5条原生改写、一个实证必要字面MitM；10项门禁/6个完整链回放、72项线上HTTP/SHA1、71非目标资源不变。原订阅不变。源码0fb7cd02b1953d2ec12a184d202b892e4e46dd04，部署dpl_5k7PDkQJYu4zyKCxK6SJSKAZPhpV。证据见 development/snapshots/2027-01-02/zhibo8-match-overview-0815，关闭独立开关回退。


## 2027-01-02 08:23 北京｜直播吧完赛四栏
08:19–08:20 用户修订：评论第一（默认）、集锦第二，仅保留评分、数据；去赛况、精选、战报、直播。沿用08:09:10完整HAR1564（318请求）两种实际完赛频道；保留原始评论资源指针 pinglun，取消上一版屏蔽评论专属规则与开关。原 rec/all 与其他既有功能不动；4项真实门禁、6组合链回归、72资源全回读、71非目标不变。原订阅不变，真机待验。源码1a46e04bdb44ed6bc92268b9179867839111b455；部署dpl_hLAwvxmKem8DwoHV5pkWvGs5Wh2s；[证据](snapshots/2027-01-02/zhibo8-finished-four-tabs-0823/README.md)。


## 2027-01-02 08:30 北京｜完赛初始化闪退修正版
08:23用户确认点入完赛闪退，08:15已实际回滚。08:30不同候选：真实完整原始HAR1564及3份旧直播HAR1519/1520/1521，完成态两份根默认均saikuang且战报/集锦非空、直播三份live且战报/集锦空。同步真实默认及备用表，保留备用赛况、原空finish默认；仅完赛可见四栏，直播不变，恢复评论指针。7门禁、9完整链、524请求、515不命中、72回读、71非目标不变；真机待验，失败立即回滚08:15且停止试错。源码cb50bbd55dcccfe29b04469bb6370cafa15cd00c；部署dpl_G3uutfCsAK6MDXvP6TV4AXaBBkdE；[证据](snapshots/2027-01-02/zhibo8-finished-init-0830/README.md)。

## 2027-01-02 18:52 北京｜直播吧新版本提醒净化
2027-01-02 18:52 北京：直播吧隐藏新版本提醒。18:47:24上传HAR1569完整105条，另对照08:09:10 HAR1564（318）、09:38:59 HAR1566（134），共557条，/ios/ 独立版本检查4个原始200正例均返回7.0.6与截图弹窗一致，客户端7.0.0；实际无更新状态对照 version_code=7.0.6 返回 update=stop、tip=false，非猜测。仅新增 hide_update_popup 默认ON，将可选提示的两个状态值改为服务器已实证的 stop/false；保留真实版本、说明、App Store链接及其他字段；整删扁平专用响应会损害手动更新和解析，故字段级例外。4/4原始门禁回放、22个同主机真实业务响应路由排除、真实无更新响应幂等；98→99开关、110→111 Rewrite，1 Script、13 MitM不变。正式 dpl_Hvs7fUkQ9M1u9hWKXzUuYQ5Mq4bo READY，原订阅不变，72/72线上HTTP200及UID一致，71非目标不变；真机待验。旧部署 dpl_5BArhKGR3GskNJjFjvajrzZ2qdtC，关闭新开关或仅恢复原插件；原始HAR不上传。 [脱敏凭证](snapshots/2027-01-02/zhibo8-update-popup-1852/receipt.json)

2027-01-02 18:56 北京：18:52新版本提醒净化交付后，用户回复「漂亮」，记为用户正面真机反馈；未提供新增截图或抓包，其余功能状态不扩大认定。


## 2027-01-02 19:46 北京｜直播吧筛选记忆独立候选
19:36:13 上传 HAR1570（2,030,309字节、52请求）完整实读；与1564、1566、1569对照共609请求，原始 GET /ios/config/ 中 matchs.reset_filter_time=21600 实证5例，另5空配置无变化。选择未观察到服务器提交，重启清空可能是本地行为；单位、重启语义与新值未实证。测试独立开关仅将原值21600延长为31536000，真实原始及现有改写后10响应完整差异和幂等通过，非目标不动。正式门禁不满足，禁止合入正式；原订阅18:52 SHA1回读未变。候选文件单独交付，预览READY，有效期24小时的独立分享订阅实际HTTP200正文一致；未发布到正式别名。用户需重启真机测试，关闭/卸载此独立插件恢复。 [独立候选与脱敏回放](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-02/zhibo8-filter-memory-test-1946)。


## 2027-01-02 19:57 北京｜推荐、完赛仅保留 NBA/英超/欧冠/巴塞罗那
19:51:33 用户确认独立筛选记忆试验杀后台后仍丢失，未合入正式；建议卸载该实验。19:55用户明确推荐和完赛都固定四类。1570(19:36:13)真实联赛/球队选择目录实际 l924/l24/l371/t565；4场巴萨含西甲、国王杯，当前HAR无欧冠比赛但目录ID实证。5条原始推荐赛程日期数组及4条真实完赛分页，准确固定ID匹配、整项删除其余独立赛事，保留日期、分页、目标比赛、未知标识（原NBA十佳球无label_ids）及其他业务。规则2条、独立默认ON开关home_match_focus，实证新增精确MitM schedule-api.qiumibao.com；9条真实门禁全部通过，当前72资源HTTP200及UID一致、71非目标不变。正式订阅不变，真实设备待验；关闭新开关即可恢复全部赛事。旧实验失败不可重启。新部署dpl_55CYuBT2r3zUA2H4JEfvge8BAGac，回滚dpl_Hvs7fUkQ9M1u9hWKXzUuYQ5Mq4bo。 [脱敏证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-02/zhibo8-home-focus-1957)


## 2027-01-02 20:08 北京｜资讯最新固定四类
用户要求资讯－最新沿用NBA、英超、欧冠和巴萨筛选。20:04:41 上传HAR1571完整13,288,805字节、190请求；真实原始 entry141 独立最新资讯接口 _section=news,label=最新，940新闻模块；587有目标固定ID、317明确其他ID、36无标签标识（含用户关注球队新闻），默认仅删除明确非目标317，保留623；另新增严格开关默认OFF，开启再去掉36未知，剩587。实际CBA、电竞会被文字推荐到NBA，故只以经1570真实目录证实的 l924/l24/l371/t565 精确ID，不依赖标题/文字标签。原始与既有改写后完整回放、交叉开关验证、2条门禁均通过；未改其他资讯栏目或19:57已验赛事筛选、原图脚本、MitM。正式原订阅不变，72资源HTTP200/UID核对一致，71非目标不变，真机待验。关闭新增开关恢复。部署dpl_8GGd8HtMCL8BPV4Xyfubxv7Fvvck，回滚dpl_55CYuBT2r3zUA2H4JEfvge8BAGac。[脱敏回放](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-02/zhibo8-news-focus-2008)。
