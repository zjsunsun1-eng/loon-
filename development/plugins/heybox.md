# 小黑盒净化 · 独立开发记录

初建 2026-12-12。证据等级见 ../AGENTS.md 与 ../MEMORY.md。A=直接源码/脱敏结构/提交；B=真机反馈；C=历史摘要；缺失明确标记。当前 GitHub 基线：7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e。

## 源码与版本（A）
- [heybox.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/heybox.plugin) · blob `6b86bd3c2bcd0536aebb8f55303623ab6aa246cb`
- [heybox_store.js](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/heybox_store.js)
- 生产订阅：https://loon-sunsun.vercel.app/heybox.plugin
- #!name=小黑盒净化
- #!date=2026-12-11 18:17
- #!desc=净化相关搜索、底部标签、置顶抽奖、热点横幅、频道栏、推荐刷新提示及首页推广帖子。热点保留全部频道；开启即净化。
- #!loon_version=3.5.4(1028)

## 当前仓库开关（A，22个）
| 键 | 默认 | 说明 |
|---|---|---|
| search | true | 去除相关搜索 |
| tags | true | 去除底部标签 |
| lottery | true | 去除作者置顶抽奖推广 |
| banner | true | 去除热点轮播横幅 |
| hot_tabs | true | 精简热点频道栏（保留全部） |
| home_topics | true | 隐藏首页推荐频道图标栏 |
| notify | true | 隐藏已推荐新内容提示 |
| feed_ads | true | 去除首页推荐推广 |
| store_header | true | 隐藏游戏库顶部轮播推广 |
| store_shortcuts | true | 隐藏游戏库顶部快捷入口 |
| profile_cards | true | 隐藏个人页游戏横排卡片 |
| search_banner | true | 隐藏搜索页轮播广告 |
| search_found | true | 隐藏搜索发现 |
| search_rank | true | 隐藏搜索页热榜 |
| store_recommend | false | 隐藏为你推荐 |
| store_upcoming | false | 隐藏即将上线 |
| store_more | false | 隐藏为你推荐更多 |
| store_steam | true | 隐藏Steam促销 |
| store_hot | true | 隐藏黑盒热销 |
| store_wall | true | 隐藏安利墙 |
| store_other | true | 隐藏其他游戏库栏目 |
| store_single | true | 隐藏游戏库单张大图卡片 |

## 目标与历史
首页推荐/频道、热点横幅、帖子相关搜索/底部标签、置顶抽奖、红点及推广提示、个人页游戏卡片、搜索横幅/发现/热榜、游戏库快捷入口及独立栏目。保留热点全部频道、历史记录和正常帖子。早期 get_overall_ad_info/get_ads_info_v2、feeds/banner、query_promote 等曾抓包分析（C；具体广告图匹配未完整恢复）。用户要求去除关闭后台开关（历史），勿重新添加。
12-11 f990fd955286 游戏库/个人/搜索；71eaa7f68e00 space及个人卡片；9028ee03c700 保留指定游戏库/置顶抽奖；4930efd41752 全宽卡片；95641306eae2/ dcd5fc386dea 独立栏目开关，3.5.4基线。为你推荐、即将上线、为你推荐更多默认关闭隐藏，其余以源码为准。
## 接口与技术
api.xiaoheihe.cn/bbs/app/link/tree/v2、link/web/view、feeds：result.link/links、body.text 内嵌 JSON、simple_card.title、bbs_link_content.content_tags；置顶抽奖按 top_comment/is_link_owner 与文案判断，不删普通评论。feeds/news：content_type=23且banners数组；maxnews/app/setup/favour：保留 tag.key=-1；feeds/banner topic_banner.top_topics/subscribed_topics；feeds notify_msg、feedback_config.extra.feed_type=ad。
/bbs/app/api/search/welcome_page/v2 ads_banner/Lists；/search/found result.search_found.list；/account/home_v2 game_cards/stats_orders、/account/game_servers bind_infos。
/game/all_recommend/v2 result.all_list：type=title/name 切换栏目，space暂存消除被隐藏栏目相邻空隙；header、mini_app_v2/v3、middle_game_card_video、game_card_single_with_tab；offset>=3 时更多推荐逻辑，异常放行。JS 使用独立开关，不全局清空。
## 区分 IPA 适配
外屏顶部黑边/白色状态栏、帖子字体遮挡、内屏等曾做 IPA 实验（用户原始反馈部分恢复），不是 Loon 规则已解决，不能把该任务混入净化。用户已转以 Loon 为主。回归：游戏库分页/空间、主页推荐、正常图文、热点全部、搜索历史；逐项早期真机记录缺失。

## 维护说明
完整接口正则、字段表达式、JS、图标引用和默认值以以上不可变源码及未来新提交为准。现行线上与 GitHub 有差异时先核对 SOURCE_INDEX.md，不静默覆盖。未找回的早期 HAR、完整源码版本和逐次实测记录为缺失；获得新证据后追加，勿编造。更新本文件与总档案，保留历史。

- 2026-12-15 14:22 北京时间：用户要求将小黑盒正文底部「活动」标签直接更新正式净化。HAR1327 实际读取11908795 bytes/149条，api.xiaoheihe.cn/bbs/app/link/tree/v2 两份成功响应 result.link.body.text 为内嵌JSON数组，各有一个 type=simple_card、simple_card.title=活动；/bbs/app/feeds 一份预加载 result.links[].link_content.preload_detail.body.text 有同类卡片。实际jq回放三处各去1项，其他字段和正文数组元素不变。新增独立默认开启 activity_card，22→23开关；仅匹配上述两个接口，精确过滤活动卡片，异常及无目标保持原字符串；不改首页外层底部话题标签、其他卡片、正文/图片/评论、游戏库JS及原22开关。源码 heybox.plugin commit a8ab7f3f358f462055a2ee45cd521bbcfcebbb0d blob dd5f5aab3846ab2c91dbb9233cf1c818aef299a3。保留线上现有 Vercel JS URL 映射；旧部署文件UID复用，预览 dpl_EAg9qVYZcHWBujMunsJEKAAzQRvo、正式 dpl_J95nkZ19bZUJ2dYppL3i2kK3bVcs 均 READY/HTTP200，线上与预期源码一致，18文件仅heybox.plugin UID变化，其他17不变。原订阅 https://loon-sunsun.vercel.app/heybox.plugin；回滚 dpl_CfhgZRvuMxwCHSTNVmXts4qZKsEg。按用户明确要求直接正式发布，尚待真机确认，不上传原HAR。

- 2026-12-22 第六阶段：[64 组真实对照](../loon-practice/phase-6/README.md)与十段无目标内嵌 JSON 原样；游戏库候选少做序列化只经 3,072 组合合成检查。线上 12-15 14:22 / 23 开关只读一致，未更新。
