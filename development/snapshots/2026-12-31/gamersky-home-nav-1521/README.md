

## 2026-12-31 15:21 北京｜游戏默认频道
15:20用户真机截图证实15:15修正版成功：关注消失、导航游戏→头条，头条仍默认。15:21用户明确要求“直接进游戏”。在同一已验证HTTP原生规则内新增独立置顶默认开启 `gs_nav_default_game`，只有唯一频道2、19及唯一旧默认为头条、游戏标记为false时，将头条默认标志false、游戏true；已是游戏默认/歧义/其他默认原样，其他字段及所有旧规则、开关保留。两真实HAR1547#107和1548#153，实际最终规则解析匹配，8组合及幂等、保护共40断言通过，默认输出频道19 true、2 false。Vercel `dpl_BNLApDmjRRqottG3kxnjpmoaMHtb` READY，72/72线上资产字节SHA1一致，71非目标未变，原订阅不变。15:15布局真机已经通过；新增默认进入游戏功能尚待真机。关闭新开关恢复原默认，或单文件恢复15:15备份。原始HAR不上传；[证据与回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/gamersky-home-nav-1521)。
