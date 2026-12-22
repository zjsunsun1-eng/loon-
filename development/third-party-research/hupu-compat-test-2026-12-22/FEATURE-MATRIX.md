# 功能/开关对照（正式 vs 测试）

原40个开关与默认值、49条Rewrite精确保持。下列是源码配置与静态行为合同，不是功能真机全量通过。

|#|参数|正式/测试默认|功能（现有标签）|正式响应规则行号|测试差异|
|---:|---|---|---|---|---|
|1|home_ai_workshop|true / true|隐藏首页推荐AI工坊小程序（实验）|63|无|
|2|wet_list_passthrough|true / true|湿乎乎帖子列表原样放行（稳定性测试）|113, 114|无|
|3|forum_tabs|true / true|隐藏专区额外栏目（实验）|64|无|
|4|man_city_tabs|true / true|曼城隐藏24小时榜及精华（实验）|65|无|
|5|wet_forum_tabs|true / true|湿乎乎隐藏24小时榜及精华（实验）|66|无|
|6|reply_atmosphere|true / true|隐藏评论气氛评分|67|无|
|7|hide_video|false / false|隐藏视频频道|68, 69|无|
|8|swap_video|true / true|交换热榜与视频位置（关闭隐藏后生效）|69|无|
|9|topic_bg|true / true|隐藏专区背景大图|70|无|
|10|topic_admin|true / true|隐藏招募版主及专区信息入口|72|无|
|11|topic_team|true / true|隐藏球队资料|71|无|
|12|global_ad_mock|true / true|全局广告快速拦截（实验）|75, 76, 77, 78, 89, 90, 92, 98, 102, 103, 115, 119|无|
|13|feed_ad|true / true|去除首页信息流广告|77|无|
|14|reply_ad|true / true|去除帖子回复广告|78|无|
|15|deep_talk|true / true|隐藏问AI及问深聊|93|无|
|16|red_badge|true / true|隐藏底部红色数字提醒|80|无|
|17|nba_banner|true / true|隐藏NBA页面轮播横幅|82|无|
|18|football_banner|true / true|隐藏国际足球轮播横幅|83|无|
|19|nba_shortcuts|true / true|隐藏NBA的AI工坊及游戏入口|84|无|
|20|football_shortcuts|true / true|隐藏国际足球冠军经理及游戏入口|85|无|
|21|sport_match_ad|true / true|隐藏NBA及足球比分下方推广|86, 89|无|
|22|football_news_ad|true / true|去除国际足球资讯广告|90, 92|无|
|23|splash_fast|true / true|优化开屏广告白屏（测试）|76|无|
|24|article_banner|true / true|隐藏文章内已识别的推广图片|94|无|
|25|article_tags|true / true|隐藏文章底部关联标签（测试）|95, 96|无|
|26|sport_recent|true / true|隐藏查看近期热门比赛|87|无|
|27|forum_ad|true / true|去除话题区帖子列表广告|98, 113, 114|无|
|28|search_hot|true / true|隐藏搜索热门词|99|无|
|29|search_hint|true / true|隐藏大家都在搜及默认搜索词|73|无|
|30|search_banner|true / true|隐藏搜索推广横幅|100, 103|无|
|31|forum_banner|true / true|隐藏话题区顶部横幅|102, 115, 117|无|
|32|search_rank|true / true|隐藏搜索热榜内容（测试）|104, 105|无|
|33|mine_message|true / true|隐藏个人中心消息栏|107|无|
|34|mine_subscribe|true / true|隐藏个人中心播客及评分插眼|106, 108|无|
|35|mine_grids|true / true|隐藏个人中心关注浏览点亮收藏|109|无|
|36|mine_promo|true / true|隐藏个人中心推广卡片|110|无|
|37|mine_apps|true / true|隐藏个人中心我的应用|111|无|
|38|forum_pinned|true / true|隐藏已识别的专区置顶游戏推广|116|无|
|39|nba_news_ad|true / true|去除NBA资讯分页广告|119|无|
|40|nba_native_promo|true / true|隐藏NBA资讯娱乐推荐及AI工坊推广|122|无|
|41|recommend_lab_r3|无 / true|首页推荐流独立广告位置净化|独立新增 Response Script|仅测试版|
