# 虎扑净化 · 独立开发记录

初建 2026-12-12。证据等级见 ../AGENTS.md 与 ../MEMORY.md。A=直接源码/脱敏结构/提交；B=真机反馈；C=历史摘要；缺失明确标记。当前 GitHub 基线：7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e。

## 源码与版本（A）
- [hupu.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/hupu.plugin) · blob `5d3e3f4e5738adef5f2e278a134d11195d9f4624`
- [hupu_nav_request.js](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/hupu_nav_request.js)
- [hupu-icon.jpg](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/hupu-icon.jpg)
- [test/hupu-image-size.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/test/hupu-image-size.plugin)
- [test/hupu-image-size.js](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/test/hupu-image-size.js)
- 生产订阅：https://loon-sunsun.vercel.app/hupu.plugin
- #!name=虎扑净化
- #!date=2026-12-12 11:24
- #!desc=净化首页及帖子广告、问AI及问深聊入口；默认交换热榜和视频位置，可选隐藏视频频道。
- #!loon_version=3.5.4(1028)

## 当前仓库开关（A，34个）
| 键 | 默认 | 说明 |
|---|---|---|
| hide_video | false | 隐藏视频频道 |
| swap_video | true | 交换热榜与视频位置（关闭隐藏后生效） |
| topic_bg | true | 隐藏专区背景大图 |
| topic_admin | true | 隐藏招募版主及专区信息入口 |
| topic_team | true | 隐藏球队资料 |
| global_ad_mock | true | 全局广告快速拦截（实验） |
| feed_ad | true | 去除首页信息流广告 |
| reply_ad | true | 去除帖子回复广告 |
| deep_talk | true | 隐藏问AI及问深聊 |
| red_badge | true | 隐藏底部红色数字提醒 |
| nba_banner | true | 隐藏NBA页面轮播横幅 |
| football_banner | true | 隐藏国际足球轮播横幅 |
| nba_shortcuts | true | 隐藏NBA的AI工坊及游戏入口 |
| football_shortcuts | true | 隐藏国际足球冠军经理及游戏入口 |
| sport_match_ad | true | 隐藏NBA及足球比分下方推广 |
| football_news_ad | true | 去除国际足球资讯广告 |
| splash_fast | true | 优化开屏广告白屏（测试） |
| article_banner | true | 隐藏文章内已识别的推广图片 |
| article_tags | true | 隐藏文章底部关联标签（测试） |
| sport_recent | true | 隐藏查看近期热门比赛 |
| forum_ad | true | 去除话题区帖子列表广告 |
| search_hot | true | 隐藏搜索热门词 |
| search_hint | true | 隐藏大家都在搜及默认搜索词 |
| search_banner | true | 隐藏搜索推广横幅 |
| forum_banner | true | 隐藏话题区顶部横幅 |
| search_rank | true | 隐藏搜索热榜内容（测试） |
| mine_message | true | 隐藏个人中心消息栏 |
| mine_subscribe | true | 隐藏个人中心播客及评分插眼 |
| mine_grids | true | 隐藏个人中心关注浏览点亮收藏 |
| mine_promo | true | 隐藏个人中心推广卡片 |
| mine_apps | true | 隐藏个人中心我的应用 |
| forum_pinned | true | 隐藏已识别的专区置顶游戏推广 |
| nba_news_ad | true | 去除NBA资讯分页广告 |
| nba_native_promo | true | 隐藏NBA资讯娱乐推荐及AI工坊推广 |

## 需求与维护基线
个人中心、首页、帖子、搜索、专区、NBA/足球频道、广告、问AI/问深聊及角标净化；正常文章、评论、消息、关注、频道管理与视频播放不得误伤。当前 8.2.77 研究；11:24 正式版34个开关，Vercel dpl_5UW4SpTc458aFmXYd9cC5nPdsG5K，Git 7ac5f79dcf25。全局广告快速 mock 默认开（实验），hide_video=false、swap_video=true；优先隐藏。其他开关按实际代码。
## 已解决/重要迭代
- 12-11：源代码提交覆盖广告位、赛事导航、帖子、搜索、个人中心；逐项真机原始反馈并不齐全。全局 mock goblin.../interfaceAd/getOther/ 返回 HTTP200 {"ad_code":-41,"show_type":0,"ads":[]}，保留旧 pid 规则作为关闭全局开关的回退。1178/1179/1180/1181/1187 无闪屏样本、1197 极短闪（历史聊天）；用户后续表示不闪，因果未证实。不要因归档重写规则。
- 12-12 08:04/08:12 搜索提示：/search/v2/hintkeylist -> result.list=[]；真机成功，29→30，15130d974fb1。早期 JS 测试转原生 jq，正常搜索保留。
- 08:18/08:21/08:22 专区：/topics/{id} data.topic.logo=""，realLogo保留，team_link/link=null；/bbsadmin/v1/data/listAdmins data.adminApplicable=0、title=""。首版背景和球队资料去掉，招募变查看版主；补 adminList=[] 后两个专区真机成功，30→33，4ba0de36557f。无需全域封禁图片。
- 08:28 视频第一轮 video_support=0 未隐藏；08:35 原生请求改写未观察到命中。HAR1207 282条、1208 204条，topNavVersion=1646，navs=[]。08:37 改请求 JS，把 /bpldeviceapi/device/v1/nav/detail 的 topNavVersion 改0；1209 214条，完整列表38项。08:40 独立两开关；1210 929条，完整列表38、隐藏后37、热榜视频交换顺序均观察到。result.topNav.navs[].en=hotRank/videofeed/buffer/nba/fifa；只按 en 处理，不改正常帖子视频。用户明确两功能都成功，08:44 合并33→35，默认交换开、隐藏关。cd690b1f4efd / 29407af63df3。正式 JS 使用主服务器 URL 与版本参数；两个开关都开时隐藏优先。
## 双会员推广（暂搁置，禁止重复试验）
目标：去个人中心两个红单/虎扑会员推广原生卡片及占位，不触及会员身份、权益或购买。
- 1212/1213：themis.hupu.com/ab 中 CLIENT.content[] 的 k/v：vipswitch_ios/vipswitch_v38，原始为字符串1，09:06改0，无效。
- 09:10：离线会员页面缓存请求诊断；1214 621条；网页及 JS 是点击后的页面，未证明控制入口，无效。
- 1215（266条，关闭净化）：games.../bplapi/user/v1/more，result.vipInfo 和 redVipInfo 两次完整存在。共同字段 hasVip、expiredTime、iconText、schema、textInfo；vipInfo 还含 vipCardType/vipCardBack/vipCardNightBack/vipCode/vipColor/vipIcon/vipNightColor/vipNightIcon；redVipInfo 含 cardIcon；账号字段不归档。原正式 mine_vip 删除对象已存在，无效。关闭此开关再单测。
- 09:23 第3版 null，1217 291条，3次两对象为null，UI仍在。09:32 第4版 {}，1218 186条，两次均{}，仍在。09:35 第5版 全局配置0+{}，1219 294条，仍在。1220 353条，APP清缓存后仍在。1215(1) 是旧文件重复上传，不能当作新测试。
- 10:08 第6版：保留对象，追加 isShow=false；1221 170条，两个对象确实有 false；用户截图文案变化，卡片仍在。说明修改数据不等于控制布局。10:32 第7版：再次删除两个对象+全局开关0；1222 96条，删除成功，UI仍在。此轮重复思路，未来避免。
- IPA 8.2.77：此前工具实际读得 HCMinePageMembershipCardsView、HCMinePageVipCard、HCUserVipInfo、enableVIPEntrance、enableVIPEntranceOptimize、shouldShowVIPEntrance、updateVipEntranceView 字符串存在；isAvailable 强制赋值、父容器创建条件、其他 Swift 字段/内置文案为旧助手静态分析结论（C，缺反汇编及交叉引用原证据），不可当确证。当前只能说网络数据可改，尚未找到可控制整个原生容器的远程字段。若完全本地渲染，Loon 无法直接操作 UIKit/Swift 视图。未来 APP/Loon 更新可重新调查，勿猜字段；不修改 IPA。
- 11:24 删除正式 mine_vip 开关及对应删除 vipInfo/redVipInfo 的规则，35→34，其他17线上文件保持，GitHub同步。会员测试订阅停用，不合并任何失败规则。
## 图片缩放（搁置）
1186/1188–1195 等测试；buffer/hotList result.data[].data，type=mt，pics、total_pics、light_replies。V1 缩放最长边180无效；V2 360×180 有主观变小反馈但缺受控证明；V3 300×100 无进一步改善；V4 多图及回复无效（回复可能没命中）；V5 CDN resize=180只模糊不变占位；V6 HTML img max120无效，恢复清晰度。旧 V2 源码在 test/。未找到可靠字号参数。不要影响正常图片清晰度。初次摘要未取得 V3–V6 代码；后续已从 Vercel 5个历史部署恢复10份源码，另有 GitHub V2，见下面历史档案；旧聊天六轮试验与5个部署的精确映射仍待复核。真机摘要 C/B。
## 测试订阅（已合并/停用，非生产）
hupu-search-hint-test.vercel.app/hupu-search-hint.plugin；hupu-topic-clean-test.vercel.app/hupu-topic.plugin；hupu-video-tab-test.vercel.app/hupu-video-tab.plugin；hupu-image-size-test.vercel.app/hupu-image-size.plugin；hupu-vip-card-test.vercel.app/hupu-vip-card.plugin（失败停用）。当前可用性须核对。
## 回归清单
冷启动闪白、正常关注/频道管理、搜索与历史、赛事、连续分页、普通评论/视频、正常消息、个人中心、专区关注、图片清晰度。实际开关说明中标测试的仍需对应真机证据。

## 维护说明
完整接口正则、字段表达式、JS、图标引用和默认值以以上不可变源码及未来新提交为准。现行线上与 GitHub 有差异时先核对 SOURCE_INDEX.md，不静默覆盖。未找回的早期 HAR、完整源码版本和逐次实测记录为缺失；获得新证据后追加，勿编造。更新本文件与总档案，保留历史。

## 恢复的历史源码（A）
- [双会员七轮测试](hupu-vip-test-history.md)：7次部署、8份实际文件。
- [搜索、专区、视频频道测试](hupu-navigation-test-history.md)：7次部署、10份实际文件。
- [图片布局试验](hupu-image-test-history.md)：5次部署、10份实际文件。
以上均为历史档案而非可直接安装的正式版，不重新部署失败方案。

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

- 2026-12-15 16:49 北京时间：用户要求隐藏虎扑帖子正文与评论间整条「全部回复/默认/最新/最早/最亮」栏及占位，保留正常评论。HAR1330 实际读取2225361 bytes/61请求；两份传统 /threads/{id} HTTP200 根对象均 canScoreSort=1、defOrder=asc，offline_data.data 为对象；两份 refactor 详情 moduleConfigList 无回复栏模块；两份 getsThreadPostList 请求 order=DEFAULT_SORT、sort=0、page=1，返回2/13条回复，无栏显示字段。截图对应帖子标题未在本包中找到；分析基于同专区另两帖。canScoreSort 真实语义及整栏是否由原生视图控制待确认。独立V1仅在传统数字ID详情、已存在 canScoreSort=1 且符合结构时置0；本地jq对两份实际响应回放，完整对象比较仅该字段变化，defOrder/回复数/分页不动。源码 development/tests/hupu-reply-sort-v1.plugin commit 241e236cc456b537dad56c1473ab67ba0929ba45 blob 7b3850496fd5da1e7bdd30581f18d1a9cb1dcfed；部署 dpl_6kNTyan7oqmndW8ferwDMuWgFxd2 READY/HTTP200，在线全文一致，原四份测试文件UID不变，独立订阅 https://hupu-forum-layout-test.vercel.app/reply-sort.plugin。正式39开关不改。该实验可能只影响评分排序或完全无效，不能宣称整栏隐藏。真机确认标题、排序、占位和正常评论加载，失败则停用，不删除回复数组或伪造回复数。原HAR不上传。

- 2026-12-15：用户明确要求今后常规净化修改直接合并正式插件，新增实验开关置顶、默认开启，异常可关闭或回滚。已在 development/AGENTS.md 追加覆盖旧独立测试默认流程的约定并回读校验。本轮将回复排序栏V1原规则与 reply_sort_bar 开关原样合并 hupu.plugin，开关位于第一位且默认true，39→40；原39开关、规则、脚本不变，逆向差异校验通过。GitHub commit 0bcde5ce762f6803e54060a035c67498a7add469 blob 19e21deb78f4fb8eeace869fc54a8b66f4e5cd3c；复用原文件UID，预览 dpl_CHRn5fGbYPBQifV5TuD3XxvLyJP8 和正式 dpl_83R3m5pjJTV1EMbNx1idY5QgXZEZ 均 READY，正式订阅 https://loon-sunsun.vercel.app/hupu.plugin HTTP200、在线全文与GitHub一致，18文件仅hupu.plugin UID变化，其他17不变。旧生产回滚点 dpl_J95nkZ19bZUJ2dYppL3i2kK3bVcs，独立测试订阅可停用避免重复规则。本轮仅验证发布与规则合并，整栏隐藏效果仍待真机，不能宣称已成功隐藏；异常关闭首个开关即可恢复旧行为。

- 2026-12-15 16:56 北京时间抓包 HAR1331，用户截图确认回复排序栏仍在（真机失败）。实际读取6728638 bytes/478请求；4份传统 /threads/{id} HTTP200 根 canScoreSort=0、defOrder=asc，offline_data.data.defOrder=asc；5份 refactor 详情 moduleConfigList 均仅 jfb/topic/redpacket/title/user/content，无回复栏模块；4份 getsThreadPostList 响应未发现独立栏显示字段；检查 config/app、config/h5、themis AB、相关资源及捕获文本，未定位可靠栏显隐控制。说明修改后的字段值已出现但整栏仍显示，不能据此证明原生布局绝对不可修改；目前倾向客户端原生视图。无新的可靠可测方向，不改 defOrder、不清空评论或伪造回复数，不重复 canScoreSort 实验。按用户已授权可回滚约定仅撤销失败开关/规则，GitHub hupu.plugin 恢复13:25基线，commit 2621d553c02e5f7db262aa5412d3d45e2530b2c2 blob 1e0a4985324a972e2d9855c9098661f161a6e7ae；原39开关及功能保留。回滚生产至 dpl_J95nkZ19bZUJ2dYppL3i2kK3bVcs（含小黑盒14:22更新），已对比其他17文件UID均相同，正式订阅READY/HTTP200、在线全文与GitHub一致、39开关且无 reply_sort_bar。Vercel回滚可能暂停自动域名分配，下一次生产发布须检查域名实际指向并按需promote。独立V1保留历史，不再启用。原HAR不上传。若以后获得原生布局控制证据或用户明确要求客户端UI修改再研究。

- 2026-12-15 17:06 北京时间：用户要求虎扑净化改用官方高清图标，并重申12月13日自动调用官方图标约定。核对 development/AGENTS.md 已有规范；虎扑官方活动页 https://bbsactivity.hupu.com/voteActivity?activityId=14 的图片索引返回512×512红底白字标志 https://w1.hoopchina.com.cn/bbs/m_logo.png，采用官方直链，未重新上传图片。图片直链在当前执行环境无法独立连通（搜索索引可展示、容器DNS失败），Loon实际图标显示待确认。hupu.plugin 仅修改 #!icon 与 #!date，原39开关和规则保持不变，逆向差异校验通过。GitHub commit f57eefff5166d9c165659e38d3915b08d8144352 blob 2c6ea75eabf5adf5e299ae8ea03042b205ad6ec3；预览 dpl_62TFvPkCYJPRoPPySG25dSezt7tx，正式 dpl_ADwVkScaPjiDZdnf2g47t1nVAG85 READY，已promote，正式域名指向正确，HTTP200、插件全文与GitHub一致，其他17文件UID不变。正式订阅 https://loon-sunsun.vercel.app/hupu.plugin，旧图标文件保留，回滚点 dpl_J95nkZ19bZUJ2dYppL3i2kK3bVcs。

- 2026-12-15 17:07 北京时间：用户重申新插件自动调用官方高清图标（12-13 AGENTS.md 已有约定）。核实 App Store 对应虎扑 App ID 906632439，Apple CDN 512x512 方形图标可访问。仓库并行出现 m_logo.png 图标元数据改动，正式仍为旧图标；核对除图标/时间戳外全文一致后，以已验证 Apple CDN 方形高清图标替换，仅改 hupu.plugin 元数据，39个开关与规则不变。commit 1ebb0d00a3947c7fc44d17ba7c0baeb6e90b30eb blob d2c00943bce5c64ff5a0c8d5deb053833975182f；预览 dpl_3j9phXyeqSvmPXxmmNAfiNyRDDYq，正式 dpl_Am8hQZe9Hv2dAFs7FeVZVV39tDNn READY，18文件仅 hupu.plugin UID变化，正式订阅不变，HTTP200/全文一致，回滚点 dpl_J95nkZ19bZUJ2dYppL3i2kK3bVcs。未重新上传图标，直接引用官方 CDN，Loon 实机图标刷新尚待确认。

- 2026-12-15 17:16 北京时间：用户选定生成的无JR红底白字极简虎扑图标，非原版官方图标。使用用户确认图片缩放为256×256、四色高对比PNG，1588 bytes，SHA1 eb7dc1fc9e0d67b7a9c411b361c8bc6998bbfaaf；GitHub备份 development/assets/hupu-icon-clean.png.base64（commit b377cbcf8f0ade1f98cede1b2c13ca1a3e2a982d），正式图标 https://loon-sunsun.vercel.app/hupu-icon-clean.png。hupu.plugin 仅图标及时间戳变化，39开关及规则保留，commit fb869ac4011545b022874e2db01317445cf67a78 blob e71d58f6b63cf804c77b67740ddb086ec73d7157。预览 dpl_H9zivxsEfP7gDBayE6UsrLMbATUY、正式 dpl_82gxVRqKn3PMhgxRFVGimGNt8ppa READY，19文件（新PNG及更新hupu.plugin，原其他17文件UID不变），正式图标文件UID与本地SHA1一致，订阅全文与GitHub一致。回滚点 dpl_Am8hQZe9Hv2dAFs7FeVZVV39tDNn；用户确认图标应保留，后续常规更新不自动换回官方图标。Loon实机显示待确认。

- 2026-12-18 21:34 北京时间：旧规则未覆盖虎扑文章底部的足球球员卡片。对用户授权抓包仅读取实际回放的三个 refactor JSON；目标 data.cardList 两张是 cardType=23，已用数字 bizId、布尔 isNational、原生 webview 路由和显示字段限缩。复用原 article_tags 开关，旧30/31规则保留。实包 2→0、0→0、0→0，完整对象比较仅目标卡片数组变化；合成验证未知、非目标卡片和失败响应原样。不写抓包原文或识别参数。源码 61beed62c28d7d0c7e5147c220155374a049eb5e；本地 .plugin 已交付，真机未验证。Vercel POST 返回 api-deployments-free-per-day（retry-after 86400），未替换当时生产部署 dpl_CMdAPEecqVmRK6EZDGsDckwF4QE9；其他文件不变。原订阅 https://loon-sunsun.vercel.app/hupu.plugin ，限流窗口后仅一次正式核查/尝试。

- 2026-12-19 06:23 北京时间：用户授权当即尝试一次，Vercel 正式部署 `dpl_2ao9Ve2mvxmwxfQvARWazUZ9Ds1o` READY，原域名已指向此部署，虎扑正文 HTTP 200 且与 GitHub `61beed62` 完全一致（19,753 字节，SHA-256 `0f5ee1e5a2c5810526d25120feb2324b4ece9b83a4fb2ab84979226289ea2c66`）。其余 18 文件逐一 HTTP 200，大小及 SHA-1 与发布前一致。原订阅 https://loon-sunsun.vercel.app/hupu.plugin 不变；回滚点 `dpl_CMdAPEecqVmRK6EZDGsDckwF4QE9`。未改 GPT Translate。实包回放通过，用户真机效果待确认。

## 2026-12-20 09:44 北京｜虎扑新闻底部足球球队卡片
- 真机截图确认漏网。[诊断与回归档](hupu-team-cards-2026-12-20.md)：现网只过滤既有 23/30/31；同一新闻公开网页详情显示独立的球队卡 `cardType=24`。本次只在既有 refactor 响应与 article_tags 开关下按球队卡结构过滤，不基于标题/球队名单。六篇公开页面字段回放与合成回归通过；无对应 App HAR，待真机。部署状态另记录。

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
- 两份可读实包都查到独立的工坊入口证据，但推荐流没有目标小程序卡载荷；保留规则和正式部署，等待可复现数据。[实包档](hupu-ai-workshop-feed-2026-12-20.md)。

## 2026-12-20 10:09 北京｜虎扑 AI 工坊推荐卡
- 新实包定位 `aigameforge`，原生规则回放 6/6：移除 1 张，保留 49 张普通帖；普通帖子详情未发现拦截证据。[证据、测试、故障对照](hupu-ai-workshop-feed-2026-12-20.md)。

- 2026-12-22 第五阶段：湿区三条原始响应默认透传；同一冻结导航脚本与隔离参数护栏在两条捕获请求等价，合成重现并规避畸形值。白屏/整栏、图片与同帖点击没有新真机确证；不改正式文件。[结果](../loon-practice/phase-5/README.md)。

### 2026-12-22 虎扑第三方源码专项对照（只读维护）
- [Cloinhc 虎扑 vs 自研完整对比](../third-party-research/hupu-cloinhc-2026-12-22/README.md)：锁定双方源码及线上资产；20 个独立合成场景断言通过，未新增原始 HAR 回放、Loon 引擎或 iPhone 验证。保留自研、禁止叠加；优先关注推荐直接接口及赛事逐项过滤证据，湿乎乎放行和所有既有真机待办保留。无正式插件、MitM、Vercel 部署或设置变更。


## 2026-12-23 06:50 北京｜圣诞大战活动栏目（待生产回读）
- 真机截图指定顶部「圣诞大战」整栏目；06:47:00 上传 HAR，虎扑 8.2.78，140交换/49虎扑JSON；经私有收件摘要验证，实际 GET `games.mobileapi.hupu.com/3/8.2.78/bpldeviceapi/device/v1/nav/detail?…` HTTP200，`topNavVersion=0`，`result.topNav.navs[5]` = `navId:77,en:"gamexmas",name:"圣诞大战",type:"H5"`。仅去整对象，不拦活动页面或空文字，不碰其他导航。
- 新置顶默认开启 `home_christmas_tab` 独立实验开关；原40开关、49 Rewrite、请求JS及3域MITM不变。原两条导航规则先执行，新的第三条只筛掉 en/gamexmas + name/圣诞大战，GET 200 精确原入口。原完整 HAR jq 38→37 且其他对象/外层全等；66次合成/脱敏结构断言含8种开关组合，通过；阶段14测试38/38，13在线plugin静态对比无新增已确认冲突（未知项+128，手核该入口原两个响应规则和请求脚本，按官方[Rewrite顺序](https://nsloon.app/docs/Rewrite/rewrite_v2/)组合）。真机未验证；非实际80插件环境。
- 正式源码候选 SHA256 `1b31c4ebbbeb90556851bbd29b0ac343d12d9a4a228478513b95ef462d8d1833` 21671字节，保留基线 `5384fa9f86012072d0f44d0e4595f259e46059fd`/Vercel `dpl_qsjWbXqYZjsHfgyDePQja24kDgUK`，回滚优先关独立开关或恢复单文件。原图标、导航请求JS不变。旧实包读取第一轮因私有草稿release只读权限返回403，第二轮按既有私有草稿权限完成；两次短Linux作业，不触发GPT Translate。原HAR及凭据未归档；只保存脱敏导航结构和计数。[复验快照](../snapshots/2026-12-23/hupu-christmas-0650/README.md)。


### 2026-12-23 06:52 北京｜虎扑圣诞大战净化已上线
- 源码 `11cc2c68dcb58cc7b9a5696502758a2c4eb7806a`，正式 Vercel `dpl_VsfSMmRdxyH5ACsrSX7jx4nuQda8` READY；原订阅 https://loon-sunsun.vercel.app/hupu.plugin HTTP200、21671字节、SHA256 `1b31c4ebbbeb90556851bbd29b0ac343d12d9a4a228478513b95ef462d8d1833`。32资源逐一实读，31旧资源完全不变，仅虎扑插件更新；原图标及JS保留。41开关/50 Rewrite，新增开关默认开。旧部署 `dpl_qsjWbXqYZjsHfgyDePQja24kDgUK`，其他插件后续变化时不可整体回滚，关独立开关或仅恢复虎扑文件。原HAR回放 38→37，66合成断言、38冲突检测单测；尚未真机验证。私有收件两次短Linux作业，一次403后修复成功；Loon主源提交0 Actions，GPT Translate未改。


## 2026-12-23 06:59 北京｜昨日虎扑兼容测试版转正（用户批准）
- 用户06:56明确反馈昨日测试版实际体验尚可，授权转正并合并今天圣诞大战功能。固定昨日测试源 `896a4afca1d31517c1b0f58aa88f408716c26a1d` / 独立部署 `dpl_GCwW7EgcXt7FGS3goTk1ukt51U8V`；实际独立订阅及2 JS/图标/index 五资源回读与旧哈希一致。原正式06:52部署 `dpl_VsfSMmRdxyH5ACsrSX7jx4nuQda8`，32公共资源实读与UID一致；正式源 `45bf0bcd64bedd1b77807a149bc26192da981273`。独立测试保留不修改，不能与正式同时启用。
- 正式 0.2.0，显示名虎扑净化、原订阅原址、用户确认图标。合并42个开关、50条原Rewrite、2脚本/3域MITM；原有40功能及圣诞大战规则逐条全保留。推荐实验开关key `recommend_lab_r3` 仍默认true，显示名隐藏首页推荐流广告位，正式域引用原样r3 JS v=202612221537；脚本10295字节，SHA256 `5d2e3d847c7f6e72e41e4d0f8e2be8bc7405768f4d5ffedac339cfabc7bfc160` 与昨日日测完全一致，无重写。无其它三项研究功能、无扩大MitM、无账号权益/客户端变更。正式plugin 22320字节 SHA256 `7eaf467c93f7fc277242a0df696389277c384ea1b977c625cd3d43ef0a820e8b`。
- 本轮无新HAR读取。复用昨日5实包35明确广告位/50正常帖、6湿乎乎原样的证据及今日06:47圣诞大战HAR 38→37、66合成断言；合并后静态完整对照通过，Node核心14/14、Loon回调模拟3/3、独立反例14/14、完整集成7/7、P14 38/38；13现行配置270声明，高风险静态0，未知项非故障率。用户反馈非逐项真机认证，合并版待真机复查，不声称全部80插件实测。保留原正式和独立测试作为回滚。在Loon更新原正式后关闭独立测试，防重复；异常关推荐/圣诞独立开关即可回退各自变更。


### 2026-12-23 07:01 北京｜虎扑0.2.0正式转正已完成
源码 7f86b1ed7a37d965e71bac443691e14ddd03d0b7；正式部署 `dpl_CbGEpFtxFmjWuUQGAtxPmHFFTKGK` READY，原订阅 https://loon-sunsun.vercel.app/hupu.plugin、固定版号 JS、图标及全部33资源HTTP200逐个正文哈希回读，31旧资源完全不变，仅更新虎扑plugin并新增原样r3 JS。正式plugin SHA256 7eaf467c93f7fc277242a0df696389277c384ea1b977c625cd3d43ef0a820e8b；JS SHA256 5d2e3d847c7f6e72e41e4d0f8e2be8bc7405768f4d5ffedac339cfabc7bfc160。旧06:52部署 dpl_VsfSMmRdxyH5ACsrSX7jx4nuQda8 与昨日测试 dpl_GCwW7EgcXt7FGS3goTk1ukt51U8V 均保留。无新HAR、实际用户测试反馈适用于昨日版本，合并版待真机；关闭独立测试订阅，更新原正式订阅。回滚关独立开关或恢复旧虎扑plugin单文件，不回滚其他插件。0 Actions。


## 2026-12-23 07:24 北京｜虎扑双会员整排再核（8.2.78）
- 用户新截图要求去红单会员/虎扑会员整个原生卡排；读取 07:22:28 实际 HAR，416交换/374虎扑/73 JSON。4份个人中心 lego/data GET200 都是 mine page 且 cards=[]，两张会员卡仍在截图；4份 bplapi/user/v1/more 返回 vipInfo/redVipInfo 形状同8.2.77；仅 redVipInfo 多业务标识字段（不记录值），无明确布局显示控制字段。themis/ab 只命中既有 vipswitch_ios/vipswitch_v38。会员页面 /api/vip/red/member/center/status 与 /api/vip/userInfo 等属于独立会员详情/商品配置，showSubscriptionEntry 非主页面整排行为证据，绝不改变订阅、SKU、身份或权益。
- 旧七轮删除/null/空对象/全局开关/isShow=false未能隐藏整排。本次没有新的可证实主页面容器控制字段；判断原生布局很可能由本地创建，但未反编译/真机新规则，不能声称已证明永远无解。不重复旧方案，不改正式0.2.0、MitM、账号、客户端、Vercel；保留全部原有功能。仅脱敏结构汇总，原HAR、账户及其他私密值不提交。此次私有收件1个短Linux任务成功，不触发GPT Translate。


## 2026-12-24 13:20 虎扑热启动反向研究（只归档）
[专项案例](development/case-studies/hupu-hot-start-2026-12-24/README.md)：449实际历史请求、18个精确开屏999均为既有全局Mock，12月11日5–23ms，12月15日三次163–245ms但相同Mock；无法证明上游等待。待用户当前启用闪白与停用插件未改写两份HAR。虎扑正式/湿乎乎/菜鸟V6均未改动；未部署，无Actions。

## 2026-12-24 14:54 虎扑热启动测试版 0.2.2（按实际线上正式重基）
用户发现13:43测试版圣诞大战栏目仍显示，要求用最新正式版重做。实际HTTP200下载生产 hupu.plugin 0.2.0，SHA256 `7eaf467c93f7fc277242a0df696389277c384ea1b977c625cd3d43ef0a820e8b`，Git blob `8b6294934d9b09843237c22a8745596752fe2760`，与 main 完全一致。0.2.1测试本身也有默认开关 `home_christmas_tab=true` 和完全相同的规则，非旧正式源码漏规则。四份最新热启动HAR没有导航详情接口，无法证明残留原因，需留意设备开关/频道配置缓存，若仍残留需新导航HAR。
重新从实际线上完整0.2.0生成0.2.2-warm-test，42既有开关、50其他Rewrite、脚本、MitM原样，新增仅开屏实验；测试中保留圣诞大战原规则并默认开启。13包966请求、15,680条件断言通过；使用12月23日06:47真实脱敏导航38项重放+57断言，只删圣诞大战一项，37其他导航原样；正常视频/热榜互斥组合保持。不是本轮真机验收。新候选 SHA256 `6945683d65fca4c3aaabe62efaec127e45e1adeb584fca0e38483462ad656476`，源码/测试/证据 `development/tests/hupu-hot-start-rebase-2026-12-24/`。只交付独立测试，禁同时启用两个完整虎扑插件；正式订阅、菜鸟V6及其它资源不改，不触发Actions，不新增Vercel部署。关闭实验开关恢复0.2.0规则；如不满意停测试启正式。


## 2026-12-24 15:57 北京｜虎扑净化 0.2.2 正式转正
用户14:59确认圣诞大战开关恢复；15:46反馈偶尔轻微闪白，15:57明确批准测试版转正。直接采用14:54的0.2.2-warm-test（1283d4d…，blob 4d37ae010207771fa068c431017be85a0cb93d7b），只改名称、版本、日期、简介，所有功能配置逐行一致；原42开关、湿乎乎保护、两JS、三MitM保留，新增默认开启 splash_envelope_test，总43开关/51 Rewrite/2 Script/3 MitM。仅精确HTTPS POST getOther/v3 唯一pid=999换用既有备用空响应；关闭新增开关恢复0.2.0行为，其他广告位保持。继承13实包966请求、15680断言及57导航回归，不重复测试。此前4份新HAR对照（13:27–13:40，详见专项案例），偶尔极短闪白不能证实原生视图归因，不宣称完全消除；不继续试错。
正式订阅 https://loon-sunsun.vercel.app/hupu.plugin 不变；dpl_8wPt8pbMosj6VaSZLpD93C7Dohic READY，35/35线上HTTP200、34非目标资源逐字节一致（包括菜鸟V6/脚本/图标）。源码 c93cd8b40920d74c9b1ecafcecc6733344ee6c33，blob 50eb1abcb97074f65c07e399a46aff3a1994c085，SHA256 f3560c905ac51001eceaa1b662bc4d1afa15127a17410598ada6774edab48861。旧版单文件回滚 development/snapshots/2026-12-24/hupu-promote-1557/before/hupu.plugin；历史测试仍保存，设备关闭/移除独立测试，刷新原正式订阅，避免叠加。发布提交Actions 0次，未触发工作流；无需新HAR。完整证据 development/snapshots/2026-12-24/hupu-promote-1557/deployment.json。

## 2026-12-25 19:48 北京｜虎扑净化 0.2.3 轮换活动频道
Google 云盘原始 HAR 1463_1798199016918.har 实际读取 12,209,905 bytes、324 请求、19:43:39.913–19:43:51.329；导航 GET 8.2.81 HTTP200、topNavVersion=0、navVersion=1712、38项。年度报告 en=2026/navId=78/type=H5，旧圣诞大战 en=gamexmas/navId=77/type=H5。保留原默认开关 home_christmas_tab，显示标签改为隐藏首页轮换活动栏目。按两个已证稳定ID+类型识别，不依赖中文文案；后续候选只在 fifa 与 aiai 的已证相邻位置、唯一命中、H5、usePic/isFollow=true、活动图标/属性及虎扑自身活动跳转结构共同满足时移除，歧义放行。普通频道、其他H5、原有43开关默认值、51 Rewrite、2 Script、3 MitM、湿乎乎及热启动规则完整保留。原始真实响应38→37其余字段逐字节等价（JSON结构比较）；旧实证脱敏38→37；未来槽位/反例/视频隐藏与互换56项断言通过。未进行Loon引擎或手机真机验证。原始HAR不上传。
Vercel dpl_4oZ8XJXy335cHzdFfYim5EBpRncL READY，https://loon-sunsun.vercel.app/hupu.plugin 原订阅不变，58 HTTP200，57非目标资源 UID及正文哈希不变；插件 SHA256 3b1f9650f12b3d6de86402ee9c6071ebb5f2d6286025312f56fff8d25656101a，回滚基线 dpl_rkPW7BzaB3Rj5HsC26QT4Qe4Gtmw。关闭原开关或仅恢复本插件旧版，不整体回滚其他插件。完整归档 development/snapshots/2026-12-25/hupu-activity-1948/README.md。

## 2026-12-31 05:54 北京｜虎扑净化0.2.6 开屏上游配置整模块实验
实际重读12月25日19:44:18上传的HAR1463（12,209,905字节、324请求，虎扑8.2.81）；index319 GET /3/8.2.81/config/app HTTP200/278ms，code=1、data.page_pid[175] 包含唯一 {page_id:"boot",boot:{pid:999,position:0,tt_slotId_list,ylh_slotId_list}}，旧规则没有配置入口；index8/318 999 POST 已原生空响应8/11ms。新增默认开启独立 splash_boot_module，与原 splash_fast 共同控制，只在精确GET/HTTP200/成功JSON及唯一已证形状匹配时移除整块boot；不匹配或歧义原样放行，不改缓存容量、频控、SDK超时、其他174页面、其他42个data键、所有旧规则/开关、JS、MitM和湿乎乎保护。真实回放175→174、362断言通过；线上72/72资源实际HTTP200/UID及字节一致，71非目标不变。Vercel dpl_5Xg7vPErXhhLihf6dD4Buo46txQh READY 2026-12-31 05:54:21，同正式订阅 https://loon-sunsun.vercel.app/hupu.plugin 。用户明确要求试试；未做真机渲染测试，旧缓存或原生启动容器仍可能闪白，不承诺消失。关闭新增开关恢复旧功能；旧完整0.2.5保留 [备份](development/snapshots/2026-12-31/hupu-boot-module-0554/before.plugin)，其他插件不回滚。原HAR不入仓、仅脱敏结构及测试，详 [专项档案](development/snapshots/2026-12-31/hupu-boot-module-0554/README.md)。

## 2026-12-31 16:53 北京｜虎扑0.2.7 首页图片布局独立实验
16:46:17上传HAR1549（8,016,768字节/264请求），零基216首页hotList 8条帖子，图片对象只有width/height/url/type/is_gif，无单独大小图模板；同版12月25日19:44:18 HAR1463（324请求）一致。实际检查两份themis GET /ab?app_version=8.2.81 HTTP200，1549#246 CLIENT 551项、1463#316 CLIENT 548项，唯一 bufferstyle2025 字符串0；poststyle=2、feed_params=1、bigcardclick=0、IOSImageQualityPolicy=1均不改。仅基于名称推测布局候选，未获真机因果证据，不承诺小图。用户明确继续。新默认开启独立 compact_feed_layout，严格GET/200/8.2.81/CLIENT.entryNum一致/唯一k及精确字段形状，只改该v 0→1，其他字段原样；仅新增精确themis.hupu.com MITM域名，保持其余域名、广告、开屏、帖子、原图和开关。真实回放2份、畸形/重复/幂等/精确URL共606断言通过；未实测Loon引擎和设备布局。正式0.2.7 blob 8a289ac1e2d173192f8b9fe35f42401d8fe5007e，Vercel dpl_7JAS6MeEHUhLhBJUAmfDFGV19KwE READY，72/72线上字节及UID通过，71非目标不变，原订阅不变。关闭新增开关回滚（客户端如缓存需重新启动）；旧版单文件备份保留。无原始HAR、个人配置或帖子正文上传。[证据与回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/hupu-feed-layout-1653)。

## 2026-12-31 16:58 北京｜0.2.7 真机首次验证
实际读取16:57:51上传HAR1550，7,139,655字节/168请求。themis /ab 零基159 请求16:57:19.114，耗时186ms、HTTP200、实际 `_loon.rewrite` 命中compact_feed_layout，返回bufferstyle2025字符串1；其余四个候选值不变。hotList零基125请求16:57:19.670，耗时968ms、HTTP200，9条mt，用户16:58截图对应真实单图720×1333，仍大占位。新规则命中成立、首次冷启动视觉未改善；不将配置名称当尺寸证明。若客户端启动前读取旧缓存仍有一次冷启动验证价值；用户只需再彻底退出打开一次，不需反复试验。若仍失败回滚该独立开关/规则并停止此假设。尚不更改正式插件或Vercel。原始HAR及私人内容不入仓。

## 2026-12-31 17:04 北京｜虎扑图片布局实验真机未通过，单插件回滚
用户17:04两张后续冷启动截图，单图均约679×902像素，与16:58同一显示容器宽高基本一致。结合1550真实配置1已命中，bufferstyle2025=1未能实现缩小，排除本路径；不能据此证明所有客户端原生布局永远不可改。没有再次要求抓包；不尝试其他AB猜测。只恢复原0.2.6完整文件及原3个MitM域名；保留实验0.2.7源码、记录、原始回滚与全部其他功能。Vercel生产重新指向原已READY部署dpl_BNLApDmjRRqottG3kxnjpmoaMHtb（非目标71资源UID逐一完全一致，72/72 HTTP正文SHA1验证）；原订阅不变，不新增构建、不改游民等任何非目标资源。不上传截图或原HAR。用户更新插件即可，终止该假设。


## 2027-01-02 10:24 北京｜官方评论表情包净化 0.2.8
用户明确仅删除官方表情包。读取1330、1331及最新1567（10:19:50），官方 emojiTab 清单精确确认40个资源身份；7份原始评论响应回放去除39处，保留48个非目标图片字段及文字、引用、业务结构；756条非目标请求不变。评论图与普通图片共享容器，故仅依据官方清单精确删除完整图片节点，禁止按尺寸、扩展名、字段猜测。新开关 hide_verified_comment_emoji 默认开启。线上72/72资源正文校验、非目标71不变。真机待验收；最新HAR为另一帖子，截图两图未确认。自制表情包不误删。回滚关闭该开关或恢复原版本。见 [发布记录](../snapshots/2027-01-02/hupu-comment-verified-emoji-1024/receipt.json)。


## 2027-01-02 10:28 北京｜表情包净化回滚
用户真机反馈表情包仍显示，明确请求恢复老版本。仅恢复0.2.6原始插件，0.2.8保留独立历史归档并标记真机未通过。生产订阅不变，非目标71资源未变。停止该实验，不再凭图片类型猜测。见 [回滚凭据](../snapshots/2027-01-02/hupu-comment-verified-emoji-1024/rollback.json)。
