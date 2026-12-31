# 游民星空净化 · 独立开发记录

初建 2026-12-12。证据等级见 ../AGENTS.md 与 ../MEMORY.md。A=直接源码/脱敏结构/提交；B=真机反馈；C=历史摘要；缺失明确标记。当前 GitHub 基线：7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e。

## 源码与版本（A）
- [gamersky.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/gamersky.plugin) · blob `4035fcda7d44a1c9d47b28260e8bcc25905d2f6d`
- [gamersky.js](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/gamersky.js)
- 生产订阅：https://loon-sunsun.vercel.app/gamersky.plugin
- #!name=游民星空净化
- #!date=2026-12-11 18:17
- #!desc = 开屏广告、正在热销、文章游戏卡片、相关推荐、购买卡片、推广横幅、全收集工具及QQ群推广净化；远程 JS 自动加载；异常数据直接放行；保留列表压缩兼容；按明确广告标识过滤头条；弹窗保留正常响应结构；异常数据放行
- #!loon_version=3.5.4(1028)

## 当前仓库开关（A，11个）
| 键 | 默认 | 说明 |
|---|---|---|
| feed_compat | true | 列表压缩兼容（刷新修复） |
| splash | true | 去除开屏广告 |
| ads | true | 去除广告接口 |
| related | true | 去除文章相关推荐 |
| hot | true | 去除正在热销 |
| gamecard | true | 去除文章游戏卡片 |
| banner | true | 去除推广横幅 |
| buy | true | 去除购买卡片 |
| collection | true | 去除全收集工具推广 |
| qq | true | 去除QQ群推广 |
| post_ad | true | 去除文章底部及关联广告 |

## 目标与恢复历史
去正在热销、相关推荐、想玩游戏/购买卡片、文章横幅、全收集地图/工具站/专题/Q群推广、分享/点赞/弹窗；保留评论、正常列表、右侧游戏刷新。早期本地JS成功过部分功能；本地中文脚本路径曾显示空白、首次相关推荐/想玩、分享栏仍在（B/C），路径问题是推测。后转远程 JS，合并中文名 游民星空去广告合集 → 游民星空净化。用户确认首页生效、右侧游戏正常刷新；不是所有早期目标都确认成功。旧文件曾名 游民星空净化.js、游民星空去广告合集.plugin，精确历史版本需补证。
12-11 1ea7b443eee7 原生文章底部/关联广告；5a466e277d86 TGA精确推广块；076a4a25a878 更新时间；后3.5.4基线。保留 feed_compat 刷新兼容。
## 代码机制（A）
router*.gamersky.com/@/lists/getListElements/：解析请求 listName/contentUrl；code=0，listElements，commentSetting；评论列表/异常放行；相关内容列表清空；头条按 adCategory、近期热销推荐、biaoTiLan标题正在热销、game_topic_list/blockPosition=9。过滤后空 feed 时保留原列表，避免刷新卡死。
postPage/index：post.gameInfo 删除、widgetsName 去游戏卡片；contentInHtml 仅匹配 appGameBuyCardIframe、全收集链接、QQ群推广、ImageButton 特定专题/TGA横幅与确切文案；不全局删图片。adSystem/ad/getAdAtLaunchView、getAppPopupAd、getAdInPostPage、app/config 精确 JSON 修改；完整字段参考源码。
## 未完成与回归
分享栏/点赞历史首轮未成功，后续确切测试缺失；出现新的广告才重抓包。重点测试首页连续刷新、右侧游戏、评论及正常文章内图片、购买流程。历史本地JS空白时检查脚本路径、MITM、启用脚本及实际命中。

## 维护说明
完整接口正则、字段表达式、JS、图标引用和默认值以以上不可变源码及未来新提交为准。现行线上与 GitHub 有差异时先核对 SOURCE_INDEX.md，不静默覆盖。未找回的早期 HAR、完整源码版本和逐次实测记录为缺失；获得新证据后追加，勿编造。更新本文件与总档案，保留历史。

- 2026-12-22 第七阶段：[入口防护与真实回放](../loon-practice/phase-7/README.md)。现有列表、相关、详情筛选和刷新兼容不动；两份旧实包精确对照通过，没有新增真机结论，未部署。


## 2026-12-25 16:03 北京｜官方通知/专属红点
用户15:59实包1456（117请求）定位: notification/getUserUnreadNotificationsInfo 的 unreadGSNotificationsCount=1，其他四类与unreadsCount=0，isRedPointVisible=true；notificationPage/index 中 tongZhi_Mulu 的官方通知（gsAppPageName=tongZhi_GuanFang）为单独目录项。新增默认开启 official_notice 独立开关及2条精确native jq，12开关/11 Rewrite/2 Script/3 MitM；仅清官方未读数，只有其余计数明确为0才清公共红点/数字标志；保留其他业务。真实4响应及105项断言通过，余113请求不匹配；WebSocket badgeNotification握手101无帧证据，不阻断。线上旧订阅不变，Vercel dpl_rkPW7BzaB3Rj5HsC26QT4Qe4Gtmw READY，58文件中57 UID不变；插件HTTP全文回读取SHA256一致，旧JS HTTP回读SHA1一致。原版备份及测试 [记录](development/snapshots/2026-12-25/gamersky-official-notice-1603/evidence.json)，关闭开关或回滚旧部署。真机待核，无额外Actions。


## 2026-12-27 12:49 版本｜头条轮播 / 游戏频道快捷入口
12:44上传1485（99请求）#73、12:46上传1486（130请求）#107：2_头条列表 pageIndex=0 首元素 huanDeng，6个子项；其余24条保留。1486 #20：19_游戏列表 pageIndex=0 首元素 wangYe，contentUrl 路径 /zt/channel_navigation/banner_Channel_19_20_20260913165257.html?channelId=19；#15/#24 HTML实有游戏榜单/发售日历/优惠促销/金币预测，#83为304。直接移除父列表元素，无须拦HTML、不会留100点占位。只增 headline_carousel、game_shortcuts 两个默认开关，并入既有列表响应脚本，不增原生响应Rewrite、不抢占旧脚本；旧12开关、Rule/Rewrite/MitM及详情脚本不变。25真实响应、728旧开关逐组对比一致、2912新旧开关组合（48目标删除、2864不变）、18边界测试全过；正式Vercel 12:50:03 READY，63/63线上SHA256回读一致，原62资源仅目标plugin变化，新增版本化列表JS。真机尚待用户反馈。回滚：分别关闭新增开关或恢复上一快照 dpl_6y5V13dnijG1HhWyhi71r5GXiQDQ。 [证据与版本档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/gamersky-home-modules-1249)。


## 2026-12-28 17:21 北京｜找游戏推荐页
17:18上传抓包（101请求）第22条 `gameHome/list/sections`，listName=游戏库/推荐列表、pageIndex=0，25个父列表元素。两个独立默认开关精确移除顶部 huanDeng_Ai（6轮播）及 anNiuZu_HengXiang_ZuoShangWenZiYouXiaTuBiao（二级导航四个卡片），不删一级五个功能按钮，不触碰其他频道/游戏列表/文章/评论；新响应路径用同一列表净化脚本，无重复匹配。实包4开关组合和边界27项，旧逻辑6响应192组合一致；原仓库和线上脚本SHA一致。原版保留，关闭对应开关可恢复；真机待用户验收。[脱敏证据](../snapshots/2026-12-28/gamersky-game-library-1721/evidence.json)。

## 2026-12-31 03:55 北京｜全部自研净化插件第二轮复查（03:57正式部署）
逐一实际读取14个现行维护入口，共303独立开关、291条件路由、246 jq全部编译、11 JS语法通过。实包与结构回放、未证和错误探针分开记录；不把空载荷错误当成真机故障。微博03:45已修复顶部活动header_card：03:41:10 HAR1545。游民星空原1498实包两种游戏库模块存在确定位置/标题依赖，移除依赖、改按模板身份和子组件结构；原25→23、一级5项保留，277断言含1537旧实际路由256组合等价。新增版本化JS仅实际游戏库入口引用；旧JS和其他全部开关、MITM和路由保留。另实际复验微博3次3广告移除18正常、直播吧27列表9推广移除213正常、虎扑历史fixture90项、奇游672合成、联通256合成、IT之家64合成、小黑盒27合成、游民实际广告配置2项。电信仍是四图片实验，腾讯视频多个诊断/回滚、微信/漫画/微博独立测试不混为正式；未改已稳定或缺实证的预期功能。正式 Vercel dpl_Ad7iYm3DFa18NTHYEz9F4bAHvCzj READY（北京时间2026-12-31 03:57:49），72/72稳定URL实际HTTP读回逐字节一致，旧71文件中70项未变，仅gamersky.plugin更新另新增脚本；原订阅不变 https://loon-sunsun.vercel.app/gamersky.plugin 。真机待验；仅单文件恢复 development/snapshots/2026-12-31/global-module-audit-0355/before/gamersky.plugin（旧JS仍线上）或关闭两个游戏库开关。详见 development/snapshots/2026-12-31/global-module-audit-0355/AUDIT.md 。无原始HAR、用户数据入仓，0额外Actions。


## 2026-12-31 15:10 北京｜首页关注隐藏及游戏前置
15:07:35 上传 HAR1547（5,602,335 字节、137请求，游民6.34.91），零基107 GET `router5.gamersky.com/@/homePage/index/6.34.91/530153/App_iOS` HTTP200，实包匹配为 HTTP；旧原生Rewrite/Script均0。`channels` 依次为关注1、头条2、游戏19，头条 `beDefaultChannel=true`。新增两个置顶独立默认开启实验开关 `gs_nav_hide_follow`、`gs_nav_game_first`；唯一稳定 channelId+listName 匹配，完整对象交换并删除唯一非默认关注项，不改默认频道或其他字段。两项默认得到游戏19→头条2；已前置幂等，重复、缺失、失败结构防护。27项 jq/结构断言通过，136非目标请求不匹配；现有18总开关、16 Rewrite、3 Script、3 MitM。正式订阅原址，Vercel `dpl_5DfsZFzbDYJVnbXbWBYCYZiKtxeF` READY，72/72线上HTTP字节SHA1与部署UID一致，71非目标不变，图标200。真机尚待验；关闭对应开关恢复，或只恢复 `gamersky.plugin` 旧版。原始HAR不上传；[脱敏实证与恢复](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/gamersky-home-nav-1510)。


## 2026-12-31 15:15 北京｜首页导航协议实机纠错
15:13:04上传1548原包（7,031,985字节/177请求），零基153 HTTP GET homePage/index返回1、2、19，_loon.rewrite=0、script=0。15:14用户截图确认15:10版及两开关已启用，15:10真机失败并非缓存或未更新。实际发布规则错误限定 `https:`，前轮离线匹配用独立正则 `https?`，未从发布插件提取验证，遗漏HTTP。仅将导航规则正则 `https:`→`https?:`，不改jq、开关、其他规则、脚本或MitM；直接从发布文件解析实际匹配正则：1547#107、1548#153旧均0，新均1，312非目标不匹配；两实包4开关组合与幂等16断言，默认3→2且头条仍默认。Vercel `dpl_GMQBEAwBVs5AebEUvLR93WoDKmkr` READY，72/72线上SHA1一致，仅gamersky.plugin改变（SHA1 `0acb6cb2ac86722f528ee61912b0d9130ce1aaa6`，Git blob `8fac3afb219283c83d07c647dd91bf0b2e03250c`）。原订阅不变，图标及旧功能不变。第二轮真机待验；回滚关对应开关或恢复原03:55备份，勿整站回滚。后续测试必须从最终发布文件提取正则逐条匹配真实URL，不得独立手写测试正则代替。原HAR留私有云盘，[证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/gamersky-home-nav-1515)。


## 2026-12-31 15:21 北京｜游戏默认频道
15:20用户真机截图证实15:15修正版成功：关注消失、导航游戏→头条，头条仍默认。15:21用户明确要求“直接进游戏”。在同一已验证HTTP原生规则内新增独立置顶默认开启 `gs_nav_default_game`，只有唯一频道2、19及唯一旧默认为头条、游戏标记为false时，将头条默认标志false、游戏true；已是游戏默认/歧义/其他默认原样，其他字段及所有旧规则、开关保留。两真实HAR1547#107和1548#153，实际最终规则解析匹配，8组合及幂等、保护共40断言通过，默认输出频道19 true、2 false。Vercel `dpl_BNLApDmjRRqottG3kxnjpmoaMHtb` READY，72/72线上资产字节SHA1一致，71非目标未变，原订阅不变。15:15布局真机已经通过；新增默认进入游戏功能尚待真机。关闭新开关恢复原默认，或单文件恢复15:15备份。原始HAR不上传；[证据与回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/gamersky-home-nav-1521)。
