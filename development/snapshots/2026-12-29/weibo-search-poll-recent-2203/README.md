# 微博净化：搜索红点与最近看过的微博分组补丁
北京时间 2026-12-29 22:03；用户22:00:00上传 HAR1536，5,568,053 bytes，69 requests，SHA256 5c416f111f9d8a0e4085d525b451db33550618743f8dd21df85faa070d7849ad。仅归档结构和脱敏证据，不上传原HAR或私有查询内容。
- 上一版确实移除了两个 searchall 实包中的 type=61 dot 子模块，但独立 GET /2/realtime/channel_poll (零基索引33)仍下发 tab_mark_list，source/type均 red_dot，containerid type=61。新增同开关的精确列表过滤；保留其他标记、其他频道、实时频道内容与刷新。
- searchall 索引38 的 items[5] 是独立 vertical group，首个 feed.item_category=status，analysis_extra 结构化 cate=26，尾卡 card_type=6/cate_id=26，独立 cardlist route type=246，more_type=read_already。移除完整组及独立入口。若混合非目标feed不删整组；另保留原 type=264/card58 逻辑。不按标题匹配，不删除实际历史记录或常规搜索结果。旁边 type=185 媒体组、type=60 热门组及普通微博保持。
- 两项仍为原有独立开关，不新增MITM、不更改任何脚本或其他插件。真机验收待确认。
- 回滚：关闭对应开关或使用前一部署 dpl_HkYJnKBdftww2M9BYFjdGU64HbvY；前版文件保留。
