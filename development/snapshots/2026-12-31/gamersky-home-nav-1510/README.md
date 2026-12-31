

## 2026-12-31 15:10 北京｜首页关注隐藏及游戏前置
15:07:35 上传 HAR1547（5,602,335 字节、137请求，游民6.34.91），零基107 GET `router5.gamersky.com/@/homePage/index/6.34.91/530153/App_iOS` HTTP200，实包匹配为 HTTP；旧原生Rewrite/Script均0。`channels` 依次为关注1、头条2、游戏19，头条 `beDefaultChannel=true`。新增两个置顶独立默认开启实验开关 `gs_nav_hide_follow`、`gs_nav_game_first`；唯一稳定 channelId+listName 匹配，完整对象交换并删除唯一非默认关注项，不改默认频道或其他字段。两项默认得到游戏19→头条2；已前置幂等，重复、缺失、失败结构防护。27项 jq/结构断言通过，136非目标请求不匹配；现有18总开关、16 Rewrite、3 Script、3 MitM。正式订阅原址，Vercel `dpl_5DfsZFzbDYJVnbXbWBYCYZiKtxeF` READY，72/72线上HTTP字节SHA1与部署UID一致，71非目标不变，图标200。真机尚待验；关闭对应开关恢复，或只恢复 `gamersky.plugin` 旧版。原始HAR不上传；[脱敏实证与恢复](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/gamersky-home-nav-1510)。
