# Loon 永久开发档案

初建：2026-12-12（北京时间）。基线：[7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e](https://github.com/zjsunsun1-eng/loon-/commit/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e)。档案不参与插件运行。

证据等级：A＝本次直接读取的源码、提交、脱敏抓包结构或部署元数据；B＝用户明确真机反馈/原聊天可见记录；C＝恢复的历史摘要或此前助手结论，待原始证据复核；H＝假设；缺失＝没有足够记录。部署成功不等于真机成功。

## 2026-12-12 北京时间
- 08:04 虎扑搜索提示独立测试：result.list=[]，用户确认成功；08:12 合并正式版，29→30。提交 15130d974fb1。
- 08:18 虎扑专区第1轮：背景及球队资料消失，招募变查看版主；08:21 第2轮清空 adminList，用户截图确认版规/版主等消失；08:22 合并，30→33。4ba0de36557f。
- 08:28 视频第1轮 video_support=0 无效；08:35 原生请求 URL 改写未命中；08:37 JS 改 topNavVersion=0 成功获取全量；08:40 第4轮隐藏/互换均真机成功；08:44 合并 33→35，隐藏默认关、互换默认开，JS 同步。cd690b1f4efd、29407af63df3。
- 09:06 双会员测试1：两个全局开关0，失败；09:10 测试2：去条件缓存头获取会员网页，不能控制原生入口；09:23 测试3：两个对象 null，失败；09:32 测试4：{}，失败；09:35 测试5：全局开关+{}，失败；清缓存后仍在。10:08 测试6：isShow=false，文案可改变但容器仍在；10:32 测试7：删除对象+全局开关，仍在。原始 HAR 1212–1222（见虎扑档案）。
- 11:24 用户要求删正式无效开关 mine_vip 及对应规则，35→34；Vercel READY、HTTP200、GitHub 同步、其他17文件不变。7ac5f79dcf25。
- 本次：建立 development/ 开发档案；不改任何插件、脚本或 Vercel 服务。档案初建覆盖可见历史与现行源码，未核实的标记缺失。

## 2026-12-11
- 直播吧：关注页过滤多轮；08:51已测试版回滚（后移除10:02第三方增加项）；独立大图改小图开关、最新 gather 接口 JS，保留 NBA 规则。用户确认缩图成功。
- 小黑盒：游戏库顶部推广、快捷入口、个人游戏卡片、搜索发现、栏目及相邻空隙迭代；新增逐栏目开关。精确真机结果按旧记录补录。
- 游民星空：文章底部推广及 TGA 特定文案/横幅修复；列表刷新保护。
- 虎扑：信息流/回复广告、AI入口、底部数字、赛事横幅与游戏入口、比赛推广、文章图、搜索、个人中心、专区广告及置顶推广、NBA资讯、开屏快速空响应等迭代；3.5.4 顺序匹配基线；独立图片缩放测试未可靠成功。
- 多插件 3.5.4 baseline 提交。具体改动由 GIT_HISTORY.md 对应提交追溯，不能用提交消息替代真机验证。

## 2026-12-05 至 10（部分恢复，C）
- 游民星空早期本地 JS、正在热销/相关推荐/想玩/文章分享栏等测试，部分失败，后续合并远程 JS；小黑盒首页/游戏/搜索净化；直播吧逐步合并、白闪优化、频道自定义；倒数日与向日葵；印象笔记二进制推广；B站漫画购买弹窗冲突修复。具体早期日期、代码和逐次 HAR 部分缺失。
- 12-10 至 11：GitHub 迁移及正式源码备份；实时订阅继续 Vercel；未上传重复 IT之家红包插件。Git 历史见 GIT_HISTORY.md。

### 档案初建补充复核（2026-12-12）
- 核验9个正式插件与5个正式JS；8个主项目插件中4个完全一致、4个仅JS引用域不同，漫画独立正式项目与仓库一致。保存5个线上独有文本文件，恢复虎扑19次历史测试部署的28份代码，链接见 SOURCE_INDEX.md。
- 直播吧仓库基线实际91个开关；此前90/100属历史版本说法。

### 跨聊天即时交接测试（2026-12-12）
12:13:19 创建独立模拟第一版 tests/handoff-sync.md，提交 ab50c995501d3fa6405effd68ba8c39a6d0131a1；写入工具往返约2.38秒，随后直接 API 读取约0.32秒，正文一致。新聊天截图报告已读取长期档案但未找到专项文件，故交接只部分通过；当时专项文件没有加入档案索引，不能据此断言 GitHub 存在延迟。补建固定 HANDOFF.md 入口，并在 AGENTS、PROGRESS 加入链接和每轮更新及读取核验规范。未修改真实插件或发布部署。

## 2026-12-12 · Work 到 Codex 本地交接
保留原有规范、历史测试和部署记录。补充根目录入口、项目/测试索引、插件默认值清单和非 Loon 历史进度。单独打包找回的历史源码与测试包，按证据等级区分真机结果和历史候选。生产规则与部署沿用原版本。

### 2026-12-12 · [GPT 翻译会话 0.33](plugins/gpt-session/README.md)

独立本地辅助模块，模拟验证通过，待 iPhone 加密读写及刷新恢复测试。未更改正式订阅。

### 2026-12-12 19:26 北京时间 · [GPT 翻译会话](plugins/gpt-session/README.md)

0.34 沿用 0.33 本地辅助模块。真机面板显示加密读写通过、本机登录已恢复及模型列表。尚未验证令牌到期后的自动续期和双路提速。仅记录反馈，部署不变。

### 2026-12-13 · 抖音首轮研究
实际分析 HAR 1231（12条），仅支付动画资源、直播FLV与不相关404，未定位目标接口；记录到 plugins/douyin.md，未发布测试版。

- 抖音 HAR 1232/1233：3/15条，仍无目标业务响应，进入抓包诊断阶段；无规则改动。

- 2026-12-13 抖音 HAR1236：实际读取306请求并解压频道POST，确认缓存命中及频道ID；找到直播游戏入口过滤配置，暂未确认隐藏效果，未部署。

- 抖音独立测试V1：关闭 gamecp_explain_card_tag_status_enable (true→false) 与 gamecp_promote_card_ui_style_config.atmosphere_view_enable (1→0)，两个默认开启的独立开关，仅匹配 webcast.amemv.com/webcast/setting/；保留其余字段，未验证真机或整个卡片隐藏，不修改频道请求。订阅 https://douyin-clean-test.vercel.app/douyin.plugin，部署 dpl_AijVLbNMjFpedVYndQJh2QhrkVKg，READY/HTTP200；源码 development/tests/douyin-v1.plugin，提交 0344a64657e465a2c90100097d145dcb4a51c9f9。待用户重启抖音观察卡片及直播播放。其他正式插件未动。

- 抖音 V1 图标更新：引用 Apple CDN 官方抖音 APP 图标，规则/开关不变，订阅地址不变。源码 development/tests/douyin-v1-icon.plugin，提交 74d4d7242a677f7530d3c127ca037057a7b5a5d8，部署 dpl_CKCoRvdECptRtvMcR1pkv7FeMMgL，核验 undefined/HTTP 200，源码一致=true。真机测试仍待反馈。

- 抖音 V1 真机反馈：卡片仍在。重新读取 HAR1237 共580请求，两次 setting HTTP200，tag=false、atmosphere=0、feature=0，入口过滤配置仍原样。V1仅证实字段改写，未实现卡片隐藏。V2 独立实验：保留V1两个开关和图标，增加默认开启入口过滤开关；仅当原 is_ad.rule_value=[1] 且 forbid rules=[["not_douyin_game"],["is_ad"]] 时改为 [0,1]，其他字段不变。假设布尔型广告标记0/1均可匹配禁止条件，实际逻辑与范围未知；观察正常游戏入口是否受影响，异常关闭新增开关。不修改直播流、频道或正式插件。源码 development/tests/douyin-v2.plugin，提交 bf1b823cb82b778d901510ee3ca92be7e5a40c1f，部署 dpl_CY44HjiuReZfAYiKafZhhY5YoS6e，READY/HTTP200，在线一致=true。待真机验证。

- HAR1238 真实读取 62,581,678 bytes /384请求。V2 setting 返回 is_ad.rule_value=[0,1]、tag=false、atmosphere=0；用户截图卡片仍在，V2界面失败。两份 enter_backend 59334字节响应采用十进制长度+LF+protobuf帧，分别第14/15号（零基）帧含 backend_cardinfo_request，路径 2/1/2/2/1/1/1/5/20 为JSON，card_type=5、mp_id存在、extra.start_btn_text=立即玩。V3新增默认开关，仅对精确匹配的卡片删除路径2/1/2/2/1/1/1，重算祖先和帧长度，保留未知字段/其他帧，异常放行。JS使用Loon官方binary_body_mode及$response.body。保留V1/V2开关仅为独立测试对照，未证实有效。未执行JS实包回放，待真机验证。源码 development/tests/douyin-v3.plugin、development/tests/douyin-v3-card.js；提交 f17f431742b7abef1dbb55b605a7105e5580fb98、a575af2b0bf9daced8c1861e925b3f87e99d9434；部署 dpl_FazPefhvGQURsqEKRFhV6VS1geFn，READY，线上文件一致=true。不修改正式插件或视频流。

- HAR1239 实际读取 68,143,309 bytes /395请求。用户确认V3游戏推广卡片消失。4次 enter_backend HTTP200，其中两份非帧响应23199字节，另两份帧响应56492/56493字节，各含 backend_cardinfo_request 一次；四份均未发现 UTF8“立即玩”。两次 setting tag=false、atmosphere=0、is_ad=[0,1]。V3整体真机成功，但不能仅凭此证明JS单独有效。V4精简验证版移除V1/V2三个配置开关及Rewrite，保留V3 JS原样及图标、订阅地址、单个默认开启开关。源码 development/tests/douyin-v4.plugin，提交 9a4f64f29c672e3c02833d9f33ed4ef75df8e3c8，部署 dpl_52Mnq8M2Yr38tiRotQnTNatX6avZ，READY，线上两文件一致=true。V3成功回滚点 dpl_FazPefhvGQURsqEKRFhV6VS1geFn。待V4真机确认，失败可恢复V3；频道隐藏仍未解决。

- 2026-12-13 晚：用户反馈V4期间直播游戏推广重新出现，确认MitM及插件均开启；此前抓包播放错误在关闭MitM后消失，精确故障域名未定位，UDP443并非唯一因素。按用户明确要求将独立测试订阅回滚至原V3部署 dpl_FazPefhvGQURsqEKRFhV6VS1geFn；线上 plugin/JS HTTP200且与历史GitHub源码完全一致。V3四个默认开关、原图标及JS均恢复，V4保留备份 dpl_52Mnq8M2Yr38tiRotQnTNatX6avZ。待用户同一直播间重新测试；此前V3成功不代表稳定去除。未更改其他插件或全局MitM设置。

- 2026-12-13 晚补充：用户确认同一直播间恢复V3后仍有推广；Wi-Fi及5G普通请求记录均搜不到 enter/enter_backend；关闭插件时推广也曾不显示。此前V3界面消失仅是观察结果，不能认定规则造成，撤回稳定成功判定。需在广告实际出现时做开关对照并检查JS命中/删除日志及响应，区分动态下发、缓存与解密问题。当前不修改部署。

- 2026-12-13 22:11（北京时间）直播吧新闻底部球队球员标签漏网修复。HAR1263实际读取2,142,006字节/69请求；s.qiumibao.com/news/native/ios/json/nba/...native.htm HTTP200，根级 ai_label 数组8项与截图完全对应（76人、勇士、马刺、库里、詹姆斯、文班亚马、皮尔斯、乔丹）。原 page_tags 仅匹配 nc.qiumibao.com/native/ios/json/；补充 s 主机的 /news/native/ios/json/ 路径，同一开关默认开启，清空已存在 ai_label，不改变正文、hot_words、评论、点赞分享。用户明确要求更新既有订阅，未另增开关。正式订阅 https://loon-sunsun.vercel.app/zhibo8.plugin，部署 dpl_5qphTbFsJBRuXrgAL7mbVbmvFLux READY/HTTP200、线上源码核对成功，18个文件仅 zhibo8.plugin UID改变；GitHub blob d397418975c9f7c2bf9b297c9b239830fac4f5c0，旧回滚点 dpl_5UW4SpTc458aFmXYd9cC5nPdsG5K。仍待真机确认标签栏及空白是否消失。

- 2026-12-14 14:48 北京时间：HAR1285 实际读取69条请求；GET bbs.mobileapi.hupu.com/3/8.2.77/bbsevaluateapi/evaluate/info，sceneCode=reply、outBizType=thread，响应 code=1、success=true、data=null。用户要求直接部署可关闭的默认开启实验开关（仅浏览帖子），新增 reply_atmosphere 为第一位，35开关；精确匹配上述路径和两个查询参数，成功响应已有 data 时置 null，不修改评分提交及正常评论列表。未捕获评价卡片实际出现时的数据，效果待真机验证。Vercel dpl_9ndK741jF2r7tjMYia9VPyxnx7Mo READY/HTTP200，18个文件仅 hupu.plugin 改变；GitHub commit b8a0111a5d2635c8f51052fed82e064acd4621fd，blob 6f12f1c940a34f224a3ee0db4b2e26a506c98cce；回滚点 dpl_5qphTbFsJBRuXrgAL7mbVbmvFLux。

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

- 2026-12-15 19:57：V4基于V2（未恢复V3）。用户分开提交HAR1339（259请求，约12秒）及1341（143请求，约12秒）。实际读取两份及旧1334/1335/1337/1338。1339索引143为HTTP200、515871字节MP4，ffprobe 5.018秒720×1280，抽帧确认为白银之城开屏素材；148为同素材重定向。旧1334索引274抽帧亦为白银之城；1335索引42/313/325与1337索引32/350可抽帧，确认为携程丽江酒店播放前素材。共同路径 /vmind.qqvideo.tc.qq.com/<token>/svp_1050/gzc_1000173_<id>.f<number>.mp4；限定HTTP、IPv4或已见apd-ugcvlive.apdcdn.tc.qq.com及上述路径，使用Loon 3.5.1+ Rewrite条件语法 reject(404)。新增置顶默认true ad_media开关；保留V2四开关、JS原样，未修改播放接口、权限、倒计时字段。六份HAR共2559请求，正则匹配13条（2/6/3/0/2/0），其中7份可抽帧素材为上述广告；其余为重试/部分文件等，不能保证未来所有同类路径皆广告，真机待测。1341未捕获广告MP4请求，VideoDetailService包含AdFeedInfo及business=ad但未证实对应实际广告，不扩展过滤；该抓包时间不足完整播放前倒计时，不能确认元宝素材或广告计时逻辑。阻断素材可能仅使广告变黑、仍倒计时或重试，出现异常关闭ad_media。正式 txvideo.plugin commit 50a0071ecf6894cda6de47a34c1e9da89124ddfb blob 5b370883da113e393ed53806c88c880a53e0893c；JS仍为V2 blob 1fee53eaf44475beda29282614682655bb55941e。预览 dpl_AUyiqUvU7cQKebxZSQ7G1TQi1P4H，生产 dpl_9jpqwNMVeE1dj2jcKfNmGBp3X4dV READY，因回滚后自动分配暂停已promote，核实正式域名正确、两个文件HTTP200与GitHub一致、其余20文件UID不变。回滚点 dpl_4FF3tsoKHekc4SUDVwYjwXAzg7sE。原HAR及视频不上传。

- 2026-12-15：用户明确放弃自研V1～V4并要求直接移植ZenMoFiShi方案，已重新安装其支持的APP版本（具体版本未提供）。新正式插件仍名腾讯视频净化，保留原作者署名，原订阅不变。上游 ZenmoFeiShi/Qx/Txvideoad.js 固定commit 051d63e2f5e17aabcf051dfdb7dc0c75a6a125c8、blob b5cd570d3db7f0eb2a6d08de9729ee38d2039a89。未发现LICENSE，故不重新分发上游整份源码；新增自有兼容loader txvideo-zen-adapter.js，手机仅从固定GitHub raw URL读取源码并本地缓存，长度32184及FNV校验（非密码学哈希），将Loon Uint8Array body转换为QX bodyBytes并将结果转换回body。无HAR或请求数据发送给GitHub；源码获取失败、校验不符或异常原样放行。保留青少年保护，不启用上游两个修改青少年保护分支。两域名REJECT、5个脚本入口与原作者配置对应，rdelivery使用文本模式，其余二进制。原V4规则不再调用，旧txvideo.js保持文件不变备查。5个模拟运行测试通过：文本响应修改、首次下载缓存、下载失败放行、无效JCE放行、合成开屏RPC请求修改及二进制返回；未在Loon真机验证动态执行、上游下载或实际广告效果，未声称真实HAR回放通过。首次运行需要能访问raw.githubusercontent.com。插件commit 0589bb45cc3b77c0d62676a4fcf849a64f973977 blob ab0c458e82b3c9b5fc68c12449328f4fb80f1d1c；loader commit 2086f13cd064ff23cf39d0998e86b009f7061f41 blob 48bd68ae1aac9d29911b961405122d5322f0a808。预览 dpl_RMZ8wdFG7spuNse49GvbcehM3ekT，正式 dpl_PA6zXNMC5Aq6YPG6uzW5FUoVmP9o READY，正式域名正确，两文件HTTP200、全文与GitHub一致，原其他20文件UID不变。V4回滚点 dpl_9jpqwNMVeE1dj2jcKfNmGBp3X4dV。未找到可靠官方图标直链，保留无icon。真机先更新原订阅，关闭其他腾讯视频插件并冷启动，观察开屏、播放前、正常播放及栏目。

- 2026-12-15：用户反馈原作者方案移植及另一作者方案均未见效果，要求删除腾讯视频净化，终止当前开发。不能据此断言所有广告协议已失效。正式部署 dpl_35xTHC9qQmFFwnTETevVwJcPsxAC READY，域名指向正确；txvideo.plugin、txvideo.js、txvideo-zen-adapter.js 均已移除，实测HTTP404；其他19文件UID完全一致，虎扑/小黑盒HTTP200。GitHub main 删除上述三个运行文件，删除commit分别6f3d024232bae857e61ced1f2cf0720e6b3136bc、e79483c06d72ab2dd059c63366558a342d906e73、9dcd36c69112816ac9016b551efed6b24c695ec8。保留历史提交、开发档案及旧部署供将来明确授权后参考，禁止自动恢复、继续测试或重新发布。手机本地插件需用户删除，未远程操作手机。

- 2026-12-16 09:05：用户要求直播间微信球迷群引流推广净化，独立开关置顶默认开启。HAR1350实际177请求，零基112条（第113条）page_10/20.json，live_pid=-9并非广告专用（正常直播也使用），故严格匹配user_chn=直播、text_url为m.zhibo8.com/appurl、mini_program_type、编码contact路径及type=siyu。新增fangroup开关和单条jq规则，覆盖page_N及lit_page_N；原有livepromo不动。实际jq回放4个列表24条，仅删除目标1条，其余23条对象完整保留；真机待测。发现GitHub与线上仅小图脚本URL不同，保留线上Vercel URL并同步仓库。commit d9e487badd60718f3090c1f75bb4920d2a439a8d，blob 3210cf9ccad73b2259338110b17e22603d41d875，正式部署 dpl_CMdAPEecqVmRK6EZDGsDckwF4QE9 READY，HTTP200全文一致，其他18文件UID不变。回滚点 dpl_35xTHC9qQmFFwnTETevVwJcPsxAC。原HAR不上传。


## 2026-12-19 06:37（北京）｜微博详情页广告

- [微博详情页广告开发记录](plugins/weibo-detail-ad.md)：独立候选 49a42f80，模拟 9/9，缺该页真实响应，未上线。


## 2026-12-19 06:47 北京｜微博测试订阅改用 Vercel

- 用户指定 Vercel、不要 GitHub 订阅。[微博独立测试订阅](https://loon-sunsun.vercel.app/weibo-detail-ad.plugin) 与同域脚本已验证 HTTP 200、全文匹配源 e798bf85。Vercel dpl_GVxQKCPQA85a87jtd73UZ9aHaeJz READY，原生产回滚点 dpl_2ao9Ve2mvxmwxfQvARWazUZ9Ds1o。
- 只新增微博两个公开测试文件，现有 19 个地址均 HTTP 200、长度/内容 SHA-1 与原样一致，服务文件 UID 不变（清单目录前缀规范化对比）。未触及 GPT Translate。仅确认分发，广告是否隐藏仍待真机。


## 2026-12-19 06:50 北京｜微博测试版补图标

源 ead851ad。只加 App Store 微博（350962117，SINA Corporation）的 Apple CDN 512×512 JPEG 官方图标及更新时间，不改脚本、规则、订阅地址。Vercel dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm READY，回滚点 dpl_GVxQKCPQA85a87jtd73UZ9aHaeJz；21 个地址实读 HTTP 200/原文或哈希一致，清单仅微博插件 UID 变化。已通知刷新原 Vercel 测试订阅；真机图标与去广告效果仍待反馈。


## 2026-12-19 07:04 北京｜微博实包定位与测试订阅更新

授权的本次单页 HAR 已还原，5 片、5,549,823 字节、65 请求（57 微博相关）。同一详情接口 3 份响应中，广告位都在 `pageHeader.data.items`，没有旧规则依赖的 `adType`。真实结构为 `is_ad_card=1`、`is_detail=true`、`promotion` 对象，且分别为 wboxcard/236（有视频对象）与 card/222（有反馈按钮对象）。只删除该路径严格匹配的两个结构，原正文及其余字段保持原始 JSON 字节片段，不按文案、素材、用户或宽泛编号误删。HAR 不入仓，临时文件清除。

实包回放 3/3 各去一张，62 条其他请求原样放行；合成断言 8/8（含大数字原样保留、错误路径、缺标志）；无真机复测。开关及最低 Loon 3.5.4 (1028) 不变，官方图标 HTTP 200。源 03e7e6d1；独立 [Vercel 测试订阅](https://loon-sunsun.vercel.app/weibo-detail-ad.plugin) 原地址，部署 dpl_DRozadyoqQMggLx99PcUqR7w2MPM READY，21 个在线文件比对通过，只变微博插件和脚本。回滚：关闭独立开关或撤回至 dpl_73mEHcY8shNNYGPXkwX6MdXtuhCm（完整保留发布快照，不动其他插件），未合并正式版。待用户在 Loon 刷新后重新打开微博详情。


## 2026-12-19 07:16 北京｜微博 V3：解决 Rewrite 与 Script 冲突

用户反馈此前微博详情广告仍在，要求独立复核。重新读取 HAR1358（5,549,823 bytes，65 请求），零基 11/32/60 原始与改写后响应各三份：已有去热搜 Rewrite 删除 itemid=top_searching，三次 _loon.rewrite 均含该规则、_loon.script 均为空、modifiedResponse=true。广告仍在 pageHeader.data.items，原始5项、改写后4项，均含一张目标广告。Loon [官方 Script 文档](https://nsloon.app/docs/Script/script_v2/) 明确响应正文 Rewrite 命中会禁止 Response Script；[Rewrite 文档](https://nsloon.app/docs/Rewrite/rewrite_v2/) 说明匹配 Rewrite 可依序执行。因此旧 JS 即使离线正确也可能完全不执行；这不是证明 V2 已在该次抓包安装。改为原生 response.json.jq，沿用 V2 两种严格广告结构与同一开关 detail_ad 默认 true，MITM api.weibo.cn、最低 3.5.4(1028)、官方图标均保持，不触及评论接口。未知结构兜底原语义；旧 JS 文件保留但不再调用。jq 1.7 本地实包 6/6（原始+改写各3份）精准去一张，其余结构及大数语义相同；与既有去热搜 Rewrite 两种顺序 3/3 一致、幂等、负例6/6，65请求URL仅3条命中。Loon 自身 jq 实现和 UI 尚待真机确认，不承诺成功；图标旧版已验证、本轮直链重新访问受限，原样保留。源测试分支 test/weibo-detail-ad-20261219 commit 449dd9887c2cbe0032102b96f6d0cb254690f4fe blob 3aa3074d55ea5f5e856ad5515d67df7c80ed1603，经 GitHub 回读匹配；Vercel dpl_Cuq3xaiDn7w8yK9B9NxAGpjXyZnr READY，正式域名指向正确，独立订阅 https://loon-sunsun.vercel.app/weibo-detail-ad.plugin HTTP200 与源码完全一致；21文件仅目标插件 UID 变化，其他20文件含旧JS不变。单次部署，未碰 GPT Translate。回滚：关独立开关或恢复 dpl_DRozadyoqQMggLx99PcUqR7w2MPM（仅在无后续生产变化时全部署回滚）。待刷新原订阅、原微博插件保持开启、重新打开详情页，观察广告、热搜、评论和正文；若仍失败，检查新 HAR 的 _loon.rewrite 和 _loonOriginal，而非重复修改 JS。原包不入仓。


## 2026-12-19｜建立 Dot 的 Loon 专项校准框架
- 新增 [LOON_DOT_PLAYBOOK.md](LOON_DOT_PLAYBOOK.md)：强制开工读取、HAR/规则执行诊断、Rewrite/Script 冲突、规则安全边界、测试金字塔、失败复盘和 Dot 交接协议。
- 新增 [DIAGNOSTICS.md](DIAGNOSTICS.md)：请求链路、规则执行链、数据/UI 验证、两轮失败复盘检查表。
- 更新 AGENTS、HANDOFF、PROGRESS、MEMORY。当前仅文档和交接任务，无插件源码变化、无 Vercel 部署；Dot 尚未执行第一阶段校准。

## 2026-12-19｜专项校准第一轮：离线通过
新增只读离线诊断工具、源码绑定合成回归及五案记录；没有修改插件运行文件、地址、默认值或部署配置。

## 2026-12-19｜第二轮专项离线校准
新增第二轮诊断分类、合成输入和独立答案文件、24 项验证及复跑说明；只更新开发档案与测试工具。

## 2026-12-19｜第四轮离线故障演练完成
[四个工单](calibration/round4/README.md)均以故障版先失败、候选版再过同一断言完成。故障版 8/14、候选版 14/14，五次单点故障均检出；旧 15/15、24/24 回归通过。仅隔离模拟，下一轮待交接方提供未知故障源码与独立断言。未改正式插件，未部署，未做真机。

## 2026-12-19 09:12 北京｜微博 V4 独立测试
微博 V4 独立测试已交付：同一详情接口的 `wboxcard/236` 内层图片广告 2 条被 V3 漏掉；V4 实包回放 10/10，离线 30/30，历史回归通过，正式 V3 及其他插件不变，待独立审核及真机。见 [微博档案](plugins/weibo-detail-ad.md)。

## 2026-12-19 09:15 北京｜微博原订阅更新
原微博订阅已更新至 V4，原址不变、其他 20 个文件不变；回读 HTTP 200。真机与独立审核待验。见 [微博详情广告档案](plugins/weibo-detail-ad.md)。

## 2026-12-20 09:44 北京｜虎扑新闻底部足球球队卡片
- 真机截图确认漏网。[诊断与回归档](plugins/hupu-team-cards-2026-12-20.md)：现网只过滤既有 23/30/31；同一新闻公开网页详情显示独立的球队卡 `cardType=24`。本次只在既有 refactor 响应与 article_tags 开关下按球队卡结构过滤，不基于标题/球队名单。六篇公开页面字段回放与合成回归通过；无对应 App HAR，待真机。部署状态另记录。

## 2026-12-20 10:09 北京｜虎扑 AI 工坊推荐卡
- 新实包定位 `aigameforge`，原生规则回放 6/6：移除 1 张，保留 49 张普通帖；普通帖子详情未发现拦截证据。[证据、测试、故障对照](plugins/hupu-ai-workshop-feed-2026-12-20.md)。


## 2026-12-20 11:07 北京｜微博圈选模块

单份微博 HAR 已核；详情热文指数、分享横栏独立开关已上线，原订阅不变，回放通过、等待手机复测。推荐流开通知、评论满意度及铁粉横条已实包定位，因同路由已有脚本改写暂不上线；继续先核对实际脚本版本并兼容合并，不抢旧净化。[微博开发档案](plugins/weibo-detail-ad.md)。

## 2026-12-21 06:01 北京｜微博净化 05:55 版补档（不部署）

追录历史：22:32 个人页兼容，05:03 圈选三块，05:11 更多功能，05:39 铁粉兼容，05:43 署名日期，05:50 铁粉并入原订阅，05:55 合并详情并显示「微博净化」。本次无功能/线上改动。[微博净化接手与回滚](snapshots/2026-12-21/weibo-cleanup-0555/README.md)。

## 2026-12-22 04:44 北京｜微博净化评论文字与二级广告

04:36 版回放通过但 04:42 用户真机反馈广告仍在、评论不能正常使用（具体客户端机制尚未确认）；已回滚上一正常05:55正式版本，废弃删除提示组件和二级回复同路由 JS 的做法。抓包确认二级回复已存在正文 jq 和旧脚本记录；旧 jq 会补加 ad_from_comment，因此该字段不能用作必要条件。
- 04:44 按用户纠正只清空精确提示文本，保留组件，二级回复改为原生 jq，新增2独立默认开关；04:44 修正版源码 85e03a7cf539f8681a3f5f2be6ffec184afe6b95，正式 dpl_HQAyWanec66xXmuF92BXgtRzjN9R READY，已 promote；原址 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin ，26个部署文件，24个非目标文件原字节一致；28个HTTP200线上逐字节回读（含两个脚本版本参数）通过。官方图标HTTP200；原6开关与默认值保持，新置顶开关 weibo_block_tip、weibo_reply_ad 默认开启；作者/最低版本/非目标规则不变。回滚 dpl_6yStanspZNJRJZcX5eJw4ge1RtAT，04:36失败部署 dpl_42WT4a3fYELmvaUE19Dew18aZiwN 不再使用。

## 2026-12-22 04:52 北京｜微博净化独立荐读卡片

新开关 weibo_reply_rec（默认开启，置顶），沿同一路由独立原生 jq，严格匹配与普通广告相同的多重结构，唯一不同 adType 精确等于「荐读」；不改先前8个开关、主评论 JS、其它规则和MITM。最新5份回复的原始/改写后10响应×4种开关组合，40/40，两个规则顺序互换结果一致；普通广告9张、荐读1张（不双计原始/改写后），其余数据不变。
源码 bdf02411c6497e1e9cc01e8dcba1b534b77d06c4，生产 dpl_GR49BWmYL1epBYEhMPUmCfZUiMpY READY，原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin ，04:52版，26文件仅主插件 UID 变化，25个其余文件未变；28次正式HTTP回读、目标全文与GitHub源码一致。回滚 dpl_HQAyWanec66xXmuF92BXgtRzjN9R。04:52荐读真机待确认。

## 2026-12-22 05:01 北京｜移除拉黑提示空条

用户真机已确认 04:52 的荐读消失且右侧评论按钮能发评论；04:59 反馈拉黑提示文字清空后，带 × 的整条仍占空间。05:01 改成仅删除严格匹配的 `detail/comment_header_tip`（类型值 0/0＋原警告文字序列），不删除按热度、正常评论、入口或其它空白组件。沿用 `weibo_block_tip` 默认开启；使用新版本化脚本路径，04:52 的旧脚本字节保留。匹配旧真实原始/改写后 9 份主评论响应、72 个开关组合，去掉两个警告（原始/改写后共四次），其它字段和所有正常行均与基线旧逻辑一致。节点格式未知则不扩展。真机待确认新版本空占位消失及评论发送。

单一 Vercel 原订阅不变，源码 08bd4a8ce42b7116aed06db5b98d5c24cf786e51，生产 dpl_HfWFk9tftLvHfk62RDRjT7AUTVhj，回滚 dpl_GR49BWmYL1epBYEhMPUmCfZUiMpY 或只恢复 04:52 主订阅，旧 JS 一直保留。27 个文件，25 个旧文件完全不变，仅主插件变化并新增脚本。 正式 HTTP 回读 28/28，两个目标正文与源码逐字节一致。实包回放运行 50897877858（157110515072），发布回读 50898040907（157111041955）。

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


## 2026-12-24 15:57 北京｜虎扑净化 0.2.2 正式转正
用户14:59确认圣诞大战开关恢复；15:46反馈偶尔轻微闪白，15:57明确批准测试版转正。直接采用14:54的0.2.2-warm-test（1283d4d…，blob 4d37ae010207771fa068c431017be85a0cb93d7b），只改名称、版本、日期、简介，所有功能配置逐行一致；原42开关、湿乎乎保护、两JS、三MitM保留，新增默认开启 splash_envelope_test，总43开关/51 Rewrite/2 Script/3 MitM。仅精确HTTPS POST getOther/v3 唯一pid=999换用既有备用空响应；关闭新增开关恢复0.2.0行为，其他广告位保持。继承13实包966请求、15680断言及57导航回归，不重复测试。此前4份新HAR对照（13:27–13:40，详见专项案例），偶尔极短闪白不能证实原生视图归因，不宣称完全消除；不继续试错。
正式订阅 https://loon-sunsun.vercel.app/hupu.plugin 不变；dpl_8wPt8pbMosj6VaSZLpD93C7Dohic READY，35/35线上HTTP200、34非目标资源逐字节一致（包括菜鸟V6/脚本/图标）。源码 c93cd8b40920d74c9b1ecafcecc6733344ee6c33，blob 50eb1abcb97074f65c07e399a46aff3a1994c085，SHA256 f3560c905ac51001eceaa1b662bc4d1afa15127a17410598ada6774edab48861。旧版单文件回滚 development/snapshots/2026-12-24/hupu-promote-1557/before/hupu.plugin；历史测试仍保存，设备关闭/移除独立测试，刷新原正式订阅，避免叠加。发布提交Actions 0次，未触发工作流；无需新HAR。完整证据 development/snapshots/2026-12-24/hupu-promote-1557/deployment.json。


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

## 2026-12-31 16:53 北京｜虎扑0.2.7 首页图片布局独立实验
16:46:17上传HAR1549（8,016,768字节/264请求），零基216首页hotList 8条帖子，图片对象只有width/height/url/type/is_gif，无单独大小图模板；同版12月25日19:44:18 HAR1463（324请求）一致。实际检查两份themis GET /ab?app_version=8.2.81 HTTP200，1549#246 CLIENT 551项、1463#316 CLIENT 548项，唯一 bufferstyle2025 字符串0；poststyle=2、feed_params=1、bigcardclick=0、IOSImageQualityPolicy=1均不改。仅基于名称推测布局候选，未获真机因果证据，不承诺小图。用户明确继续。新默认开启独立 compact_feed_layout，严格GET/200/8.2.81/CLIENT.entryNum一致/唯一k及精确字段形状，只改该v 0→1，其他字段原样；仅新增精确themis.hupu.com MITM域名，保持其余域名、广告、开屏、帖子、原图和开关。真实回放2份、畸形/重复/幂等/精确URL共606断言通过；未实测Loon引擎和设备布局。正式0.2.7 blob 8a289ac1e2d173192f8b9fe35f42401d8fe5007e，Vercel dpl_7JAS6MeEHUhLhBJUAmfDFGV19KwE READY，72/72线上字节及UID通过，71非目标不变，原订阅不变。关闭新增开关回滚（客户端如缓存需重新启动）；旧版单文件备份保留。无原始HAR、个人配置或帖子正文上传。[证据与回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/hupu-feed-layout-1653)。

## 2026-12-31 17:04 北京｜虎扑图片布局实验真机未通过，单插件回滚
用户17:04两张后续冷启动截图，单图均约679×902像素，与16:58同一显示容器宽高基本一致。结合1550真实配置1已命中，bufferstyle2025=1未能实现缩小，排除本路径；不能据此证明所有客户端原生布局永远不可改。没有再次要求抓包；不尝试其他AB猜测。只恢复原0.2.6完整文件及原3个MitM域名；保留实验0.2.7源码、记录、原始回滚与全部其他功能。Vercel生产重新指向原已READY部署dpl_BNLApDmjRRqottG3kxnjpmoaMHtb（非目标71资源UID逐一完全一致，72/72 HTTP正文SHA1验证）；原订阅不变，不新增构建、不改游民等任何非目标资源。不上传截图或原HAR。用户更新插件即可，终止该假设。

## 2027-01-01 09:54 北京｜微博消息汇总角标隐藏（实验）
实读09:17:24上传HAR1556（3,677,901字节、70请求）。全局未读和消息列表汇总实际均为 dm=2、dm_single=2；没有底部独立字段。仅新增默认开启的 weibo_message_aggregate_badge，精确GET/200 api.weibo.cn 的 /2/remind/unread_count 根和 /2/direct_messages/user_list 的 .unread_count 两个数值字段置零，不改变会话未读、消息内容、系统通知、其他未读分类及推送请求；不调用已读API。上部汇总数字也可能消失；仅真机能验证显示。两路原先均命中外部核心脚本且已有不同过滤；用户确认另有两个第三方微博插件，先停用二者再使用自研。禁止覆盖、加载或分发第三方源码。jq 1.7 原始/改写共4真实响应和边界共53项断言通过，70请求仅2命中；原开关、Script、Rewrite及MitM保留，新增1开关/2精确jq。正式订阅原址不变，生产 dpl_9eu27J3B7LtRzU8qFsVb9RJkfCbr READY，72/72线上HTTP200；68文本资源SHA1一致，4图片HTTP200且对应旧源UID不变，71非目标源UID一致。仅目标SHA1由 41d427772d28e7adc4fead56b1e81708825f6595 变为 258940450e5a6a4afeb55eb0b0b2acbaf0cd6d14。关闭该开关精确回退，旧生产 dpl_DbC6ufr6Q8zHfLs8zabqvWu9ripL 与 before.plugin 保留。未真机验收。无原始HAR、个人信息入仓。
[专项档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-01/weibo-message-badge-0954)。

## 2027-01-01 10:13 北京｜微博全部消息未读角标隐藏
用户明确授权全部隐藏（含会话数字）。09:17:24原始HAR1556，09:58:45及09:59:48抓包助手真实兼容索引；上一版最新响应的dm/dm_single已零但真机底部红点仍显示，实际会话未读2及1。此次沿用同一个默认开启开关 weibo_message_aggregate_badge，标签改「隐藏全部消息未读角标（含会话数字）」。精确GET/200 /2/remind/unread_count：仅显式消息汇总字段数字置零；/2/direct_messages/user_list：同样聚合字段、current_dm_unread及每个第一层user_list[].unread_count 数字置零，完整保留会话、正文、ID、排序、其他字段与服务器未读状态。新增 /2/remind/group_unread 精确结构覆盖，仅 count 置零，force/default不变（实包原为0，未声称非零正例）。不递归通杀，不调用标已读，不改后台推送、账户设置、动态/首页未读、其他非消息字段；其他46开关、旧规则、2个Script和MitM原样。jq 1.7 67/67断言通过：09:17完整原始/改写5真实响应，09:58/09:59共4真实字段投影（后两份为脱敏抽样，非完整HAR），70请求仅3匹配，异常与未知类型放行，保留正文及长整数ID，关开关原样。不保证本次底部UI消失，待真机。正式订阅原URL，生产 dpl_9LQ2Fbfg8h6KfMyHXuQbhsMfMeG9 READY，72/72稳定HTTP200；68文本SHA1一致，4二进制图片HTTP200且源UID未变，71非目标路径及UID全部相同。目标SHA1 c0482abdd695348be619d2c311241d78f0a704c5，上一版SHA1 258940450e5a6a4afeb55eb0b0b2acbaf0cd6d14。关闭独立开关即恢复未读UI字段，亦可只恢复 before.plugin（09:54版）；旧部署 dpl_9eu27J3B7LtRzU8qFsVb9RJkfCbr 保留。不公开原始HAR及个人信息。
[专项档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-01/weibo-all-message-badges-1013)。
