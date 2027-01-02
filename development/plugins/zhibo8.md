# 直播吧净化 · 独立开发记录

初建 2026-12-12。证据等级见 ../AGENTS.md 与 ../MEMORY.md。A=直接源码/脱敏结构/提交；B=真机反馈；C=历史摘要；缺失明确标记。上一正式源码基线：78cc425544525cd11e9b62797f5d8c820c13d175；当前源见仓库根目录。

## 源码与版本（A）
- [zhibo8.plugin](../../zhibo8.plugin) · blob `a589300f5516101d16ad3eabf02b27e11234206d`
- [zhibo8_compact.js](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/zhibo8_compact.js)
- 生产订阅：https://loon-sunsun.vercel.app/zhibo8.plugin
- #!name=直播吧净化
- #!date=2027-01-02 18:52 北京时间
- #!desc=先自定义频道排序再隐藏。需要重新排序时，先关闭频道隐藏开关。合并广告、页面、赛事与顶部频道净化。
- #!loon_version=3.5.4(1028)

## 当前仓库开关（A，99个）
| 键 | 默认 | 说明 |
|---|---|---|
| hide_update_popup | true | 隐藏新版本提醒弹窗 |
| clean_team_stats_v2_isolate | true | 隐藏赛况球队统计 |
| clean_overview_highlight_cards | true | 隐藏赛况集锦卡片 |
| clean_finished_report_card | true | 隐藏赛况顶部战报卡片 |
| clean_finished_hot_topic | true | 隐藏赛况热议话题 |
| finished_move_highlights | true | 完赛集锦紧跟赛况 |
| fangroup | true | 去除直播间球迷群推广（测试） |
| livequiz | true | 去除直播间趣味竞猜（测试） |
| compact_news_image | true | 资讯大图改为普通小图（测试） |
| follow_icons | true | 隐藏关注页球队人物栏 |
| follow_feed | true | 隐藏关注页资讯列表 |
| newsads | true | 去除新闻列表广告 |
| mainads | true | 去除首页重点广告 |
| reward | true | 去除直播礼物 |
| tags | true | 去除新闻标签及话题 |
| activities | true | 去除赛事快捷入口 |
| audio | true | 去除语音直播入口 |
| topnotice | true | 去除直播置顶提示 |
| livepromo | true | 去除文字直播推广 |
| expert | true | 隐藏专家栏目 |
| predict | true | 隐藏预测栏目 |
| vip | true | 隐藏会员栏目 |
| prize | true | 隐藏奖金栏目 |
| hotrank | true | 隐藏战报热榜 |
| playertags | true | 隐藏战报球员标签 |
| ratingguide | true | 隐藏评分提示 |
| words | true | 隐藏热门搜索 |
| ranks | true | 隐藏搜索页全部热榜 |
| page_vip | true | 隐藏个人中心会员横幅 |
| games | true | 隐藏个人中心游戏中心 |
| discover | true | 隐藏个人中心发现 |
| related | true | 隐藏文章相关推荐 |
| page_tags | true | 隐藏文章球队球员标签 |
| commentrank | true | 隐藏热评榜标签（试验） |
| homegame | true | 隐藏首页游戏栏目 |
| splash | true | 优化后台返回开屏广告 |
| splash_theme | true | 净化启动主题及弹窗（白闪测试） |
| replay | true | 隐藏赛事录像栏目 |
| overview | false | 隐藏赛事赛况栏目 |
| matchcomment | false | 隐藏赛事评论栏目 |
| matchrating | false | 隐藏赛事评分栏目 |
| matchdata | false | 隐藏赛事数据栏目 |
| matchreport | false | 隐藏赛事战报栏目 |
| highlights | false | 隐藏赛事集锦栏目 |
| matchlive | false | 隐藏赛事直播栏目 |
| matchlineup | true | 隐藏赛事首发栏目 |
| matchgif | true | 隐藏赛事动图栏目 |
| matchintel | true | 隐藏赛事情报栏目 |
| news2 | false | 资讯·隐藏热门 |
| news3 | false | 资讯·隐藏足球 |
| news4 | false | 资讯·隐藏NBA |
| news5 | true | 资讯·隐藏电竞 |
| news6 | true | 资讯·隐藏中国足球 |
| news7 | true | 资讯·隐藏中国篮球 |
| news8 | true | 资讯·隐藏英超 |
| news9 | true | 资讯·隐藏西甲 |
| news10 | true | 资讯·隐藏德甲 |
| news11 | true | 资讯·隐藏意甲 |
| news12 | true | 资讯·隐藏欧冠 |
| news13 | true | 资讯·隐藏亚冠精英 |
| news14 | true | 资讯·隐藏彩经 |
| news15 | true | 资讯·隐藏法甲 |
| news16 | true | 资讯·隐藏网球 |
| news17 | true | 资讯·隐藏斯诺克 |
| news18 | true | 资讯·隐藏乒乓球 |
| news19 | true | 资讯·隐藏羽毛球 |
| news20 | true | 资讯·隐藏中甲 |
| news21 | true | 资讯·隐藏76人 |
| news22 | true | 资讯·隐藏湖人 |
| news23 | true | 资讯·隐藏勇士 |
| news24 | true | 资讯·隐藏火箭 |
| news25 | true | 资讯·隐藏骑士 |
| news26 | true | 资讯·隐藏F1 |
| news27 | true | 资讯·隐藏开拓者 |
| news28 | true | 资讯·隐藏精华 |
| news29 | true | 资讯·隐藏综合 |
| news30 | true | 资讯·隐藏专题 |
| home2 | true | 首页·隐藏全部 |
| home3 | false | 首页·隐藏完赛 |
| home4 | true | 首页·隐藏专家 |
| home5 | true | 首页·隐藏全民 |
| home6 | false | 首页·隐藏足球 |
| home7 | false | 首页·隐藏NBA |
| home8 | true | 首页·隐藏电竞 |
| home9 | true | 首页·隐藏中国足球 |
| home10 | true | 首页·隐藏中国篮球 |
| home11 | true | 首页·隐藏西甲 |
| home12 | true | 首页·隐藏英超 |
| home13 | true | 首页·隐藏意甲 |
| home14 | true | 首页·隐藏欧冠 |
| home15 | true | 首页·隐藏德甲 |
| home16 | true | 首页·隐藏法甲 |
| home17 | true | 首页·隐藏网球 |
| home18 | true | 首页·隐藏斯诺克 |
| home19 | true | 首页·隐藏乒乓球 |
| home20 | true | 首页·隐藏羽毛球 |
| home21 | true | 首页·隐藏亚冠精英 |
| home22 | true | 首页·隐藏中甲 |
| home23 | true | 首页·隐藏中乙 |

## 需求与历史
顶部频道自定义隐藏；战报/专家/预测/会员/奖金；游戏商城、录像、社区、签到、热门搜索与猜你想搜、弹窗、请作者喝咖啡、开屏广告等净化。保留搜索历史、三横线排序、正常赛事/资讯/直播。用户要求先自定义频道排序再隐藏；要重新排序时先关闭隐藏。历史曾用频道1号/2号等标法，当前源码实际命名/默认值优先。不要将旧名称硬套新版。
12-07 早期三插件合并、8开关（C，缺原版）；后续扩展；白闪曾参考作者规则解决，作者/具体差异缺失。早期 allOne.php 广告请求（曾见 47.111.8.123、118.178.168.156:8091）及 ggck.qiumibao.com redirect，历史使用 reject-200；实际正式规则以源码为准。
12-11 关注页：9f02ba8255d3 隐藏队伍/资讯；ba565b288c59、23a9422a2145 fallback；e89a5fcbc149 实验默认关闭；9ee2e184b0ea 仅关注页禁 fallback 并恢复共享推荐；1baa4f5e850f 完成已测试开关。7ddbf160dc4c 合入用户规则后，452e93da7aea 恢复已测试08:51版、移除10:02第三方新增，避免过度过滤。过去90/100开关说法是历史摘要，当前按实际源码计数。
## 重要成功：最新资讯大图→右侧小图
12-11 9567c6f2b56f 新开关；b3f0de63d297 扩展 gather；23de9a70ef2d 加 JS；4937ed98a36b latest gather 使用 response script，NBA jq 保留。真机反馈成功（B）。zhibo8_compact.js：仅数组、item.model === "news"、String(show_type)==="1"、bigimg 为字符串、thumbnail有效时 delete show_type/bigimg/img_ratio；保持 thumbnail/标题/文章元数据；异常原样放行。不能粗暴删除所有图片或将 CDN 缩图视为布局调整。
## 主要接口及回归
headline.qiumibao.com、a.qiumibao.com、rn.qiumibao.com、search.qiumibao.com、s.qiumibao.com、nc.qiumibao.com、api.qiumibao.com、dingshi2.qiumibao.com、rating.qiumibao.com、info-api.qiumibao.com、newsapi.qiumibao.com；早期 guess/pre-match 主机记录，当前 MITM 以实际源码为准。
newsapi.../application/app/ 资讯数组 jq；s.../json/match/{id}.htm show_reward=false；nc.../native/ios/json/...htm ai_label/news_content tag；api.../application/saishi/index.php data.activities=[]；s.../m/ios/json/zhibo/...htm audio/audio_v2/channel；dingshi2文字直播精准过滤；赛事会员/预测开关、频道、搜索及各种匹配参见完整源码。重要回归：关注页、最新/各体育频道、赛事直播/评分/集锦、搜索历史、正常视频、后台返回白闪、频道管理；未逐项恢复的真机测试不要标成功。
曾有7.0.4在iOS 27.3 beta3灵动岛通知消失而7.0.0正常（用户反馈），这是 APP 兼容问题，未证明由 Loon 造成。

## 维护说明
完整接口正则、字段表达式、JS、图标引用和默认值以以上不可变源码及未来新提交为准。现行线上与 GitHub 有差异时先核对 SOURCE_INDEX.md，不静默覆盖。未找回的早期 HAR、完整源码版本和逐次实测记录为缺失；获得新证据后追加，勿编造。更新本文件与总档案，保留历史。

- 2026-12-13 22:11（北京时间）直播吧新闻底部球队球员标签漏网修复。HAR1263实际读取2,142,006字节/69请求；s.qiumibao.com/news/native/ios/json/nba/...native.htm HTTP200，根级 ai_label 数组8项与截图完全对应（76人、勇士、马刺、库里、詹姆斯、文班亚马、皮尔斯、乔丹）。原 page_tags 仅匹配 nc.qiumibao.com/native/ios/json/；补充 s 主机的 /news/native/ios/json/ 路径，同一开关默认开启，清空已存在 ai_label，不改变正文、hot_words、评论、点赞分享。用户明确要求更新既有订阅，未另增开关。正式订阅 https://loon-sunsun.vercel.app/zhibo8.plugin，部署 dpl_5qphTbFsJBRuXrgAL7mbVbmvFLux READY/HTTP200、线上源码核对成功，18个文件仅 zhibo8.plugin UID改变；GitHub blob d397418975c9f7c2bf9b297c9b239830fac4f5c0，旧回滚点 dpl_5UW4SpTc458aFmXYd9cC5nPdsG5K。仍待真机确认标签栏及空白是否消失。

- 2026-12-16 09:05：用户要求直播间微信球迷群引流推广净化，独立开关置顶默认开启。HAR1350实际177请求，零基112条（第113条）page_10/20.json，live_pid=-9并非广告专用（正常直播也使用），故严格匹配user_chn=直播、text_url为m.zhibo8.com/appurl、mini_program_type、编码contact路径及type=siyu。新增fangroup开关和单条jq规则，覆盖page_N及lit_page_N；原有livepromo不动。实际jq回放4个列表24条，仅删除目标1条，其余23条对象完整保留；真机待测。发现GitHub与线上仅小图脚本URL不同，保留线上Vercel URL并同步仓库。commit d9e487badd60718f3090c1f75bb4920d2a439a8d，blob 3210cf9ccad73b2259338110b17e22603d41d875，正式部署 dpl_CMdAPEecqVmRK6EZDGsDckwF4QE9 READY，HTTP200全文一致，其他18文件UID不变。回滚点 dpl_35xTHC9qQmFFwnTETevVwJcPsxAC。原HAR不上传。

- 2026-12-17：用户真机确认 2026-12-16 合并的「去除直播间球迷群推广（测试）」成功，设置置顶默认开启；HAR回放及真机双重验证通过。保留当前规则，不改动。

- 2026-12-22 第五阶段：重读 HAR1350 和 1263；三条适用直播页的 12 组双开关 A/B 等价，有真实的 AI 工坊同删正例；结构候选仅在模拟修复字段换序、相邻、查询值误匹配。无新真机或上线。[结果](../loon-practice/phase-5/README.md)。


- 2026-12-29 11:12 北京｜直播吧竞猜及球迷群推广：11:08:38 上传 HAR1519 共77请求，零基45、75同一文字直播页命中两类各1项，均live_pid=-13。竞猜仅匹配 m.zhibo8.com/appurl 的独立 type=quiz_live 查询参数与 -13；新增置顶 livequiz 默认开启。球迷群原 fangroup 保留 -9 及其他严格多字段条件，新增 -13，保留开关及旧标签。原 livepromo、评分、比分、评论、直播文字、其他路径、Script、MitM、现有120px图标HTTP200和订阅不变。10个实包列表96对象，4开关组合40次、幂等及负例共88断言；默认去除2个竞猜、2个球迷群重复响应中的目标，92正常对象原样，真机待验。源码 74d9895031ecc63151efa0510953c5c690fd96af，blob 747587045131b9ff75eef51327f2112b7f6db713。生产 dpl_3crTCY5F2bk4wKMqFbMK9CXF3Zsr READY，原 https://loon-sunsun.vercel.app/zhibo8.plugin HTTP200、SHA1 250bd9359cc79e12688900d47d1c99457919389d；69个部署资源逻辑路径及UID核对仅目标文件变化。旧部署 dpl_BeqTVta1aYtLPhbGjktXHGQ7JPd2，回滚优先关闭 livequiz/fangroup 或在最新站点单文件恢复旧UID，其他插件发布后不得整站回滚。Actions 0；原始HAR不上传。[脱敏证据和校验](https://github.com/zjsunsun1-eng/loon-/blob/74d9895031ecc63151efa0510953c5c690fd96af/development/tests/zhibo8-20261229-live-quiz/receipt.json)。


- 2026-12-29 11:17 北京｜**竞猜模块修复第二轮**：11:16:10上传 HAR1520 共69请求，零基45 page_10/1380.json 明确新版 livequiz 已匹配但竞猜仍显示，比赛第四节的 live_pid=4，与11:08第三节 -13 不同；因此不是缓存或增量路径缺失。只删除原 livequiz 的节次条件，以原 host/path 精确独立查询参数 type=quiz_live 定位整体模块，不依赖标题、图片或节次，原 fangroup、livepromo、其他开关不动。两实包24列表195对象，206断言、实际移除3竞猜与2重复群推广对象、保留190正常对象；覆盖 -13 与4真实值、全部模拟节次、非目标query、异常和幂等。11:12真机未成功，11:17待真机。源码 fc551bfdec4bf0fc3124bffa484b842aad60feed，blob 0b1c43d6744460b7d2c7cdb1523fff8eab705427；生产 dpl_E4Xp1QqJ87U4NwzCwDeTuK3sDjnA READY，69资源UID仅zhibo8.plugin变化，新SHA1 a3db3086224d736838d8d2f872a133af72c6e119，原订阅不变；回滚关 livequiz 或仅恢复旧文件。原始HAR不上传，[脱敏证据](https://github.com/zjsunsun1-eng/loon-/blob/fc551bfdec4bf0fc3124bffa484b842aad60feed/development/tests/zhibo8-20261229-live-quiz/receipt-1520.json)。


- 2026-12-29 11:22 北京｜**球迷群模块修复第三轮**：11:21:24上传 HAR1521 共60请求，零基35 page_10/1480.json，第四节 live_pid=4，「登蜜集结」推广其余身份/深链与第三节一致，11:17旧fangroup仍有节次限制。去掉节次判断，保留原严格 broadcaster=直播、m.zhibo8.com/appurl、mini_program_type、contact路径及siyu标记，整块移除，不按标题或号码通杀；livequiz保持11:17版。三实包27个列表219对象，230断言，3竞猜及3群推广重复响应目标被去除，213正常对象逐项相同；覆盖真实-13/4、合成各节次、非推广链接、异常及幂等。11:22真机待确认。源码 514bedaae149999da5090a4c3f7ebcfe5a1acc4d，blob 2f691a15a9b3c689795d675ecd8806537729322a，生产 dpl_DrB5h1n5LLy7hjSJc8ZfcseVRzT3 READY，69个资源逻辑路径/UID只目标变化，SHA1 23b52488ffda48d158045c4ff05692aa571e7e27，原正式订阅不变，旧部署 dpl_E4Xp1QqJ87U4NwzCwDeTuK3sDjnA。回滚单文件或关fangroup；原始HAR不上传。[脱敏回放](https://github.com/zjsunsun1-eng/loon-/blob/514bedaae149999da5090a4c3f7ebcfe5a1acc4d/development/tests/zhibo8-20261229-live-quiz/receipt-1521.json)。


## 2027-01-02 08:15 北京｜直播吧完赛赛况净化
08:09:10上传HAR1564，318请求、6个目标原始响应；整块去除赛况战报/集锦列表及入口、分节比分、双方最佳；实际 finish.list 重排集锦至赛况后并移除评论，真实评论资源指针去除，底部原生控件待真机。保留球队统计、主比分、评分与正常业务。4开关默认ON；5条原生改写、一个实证必要字面MitM；10项门禁/6个完整链回放、72项线上HTTP/SHA1、71非目标资源不变。原订阅不变。源码0fb7cd02b1953d2ec12a184d202b892e4e46dd04，部署dpl_5k7PDkQJYu4zyKCxK6SJSKAZPhpV。证据见 development/snapshots/2027-01-02/zhibo8-match-overview-0815，关闭独立开关回退。


## 2027-01-02 08:23 北京｜直播吧完赛四栏
08:19–08:20 用户修订：评论第一（默认）、集锦第二，仅保留评分、数据；去赛况、精选、战报、直播。沿用08:09:10完整HAR1564（318请求）两种实际完赛频道；保留原始评论资源指针 pinglun，取消上一版屏蔽评论专属规则与开关。原 rec/all 与其他既有功能不动；4项真实门禁、6组合链回归、72资源全回读、71非目标不变。原订阅不变，真机待验。源码1a46e04bdb44ed6bc92268b9179867839111b455；部署dpl_hLAwvxmKem8DwoHV5pkWvGs5Wh2s；[证据](snapshots/2027-01-02/zhibo8-finished-four-tabs-0823/README.md)。


## 2027-01-02 08:30 北京｜完赛初始化闪退修正版
08:23用户确认点入完赛闪退，08:15已实际回滚。08:30不同候选：真实完整原始HAR1564及3份旧直播HAR1519/1520/1521，完成态两份根默认均saikuang且战报/集锦非空、直播三份live且战报/集锦空。同步真实默认及备用表，保留备用赛况、原空finish默认；仅完赛可见四栏，直播不变，恢复评论指针。7门禁、9完整链、524请求、515不命中、72回读、71非目标不变；真机待验，失败立即回滚08:15且停止试错。源码cb50bbd55dcccfe29b04469bb6370cafa15cd00c；部署dpl_G3uutfCsAK6MDXvP6TV4AXaBBkdE；[证据](snapshots/2027-01-02/zhibo8-finished-init-0830/README.md)。


## 2027-01-02 09:34 北京｜完赛直播旧版多表逻辑
用户要求恢复旧隐藏直播实现并保留今天已验通过布局。旧规则原有开关默认关闭；此次独立新开关默认开启，仅完赛同步五张真实频道表移除live。原完整HAR1564/1565及旧直播1519/1520/1521六项门禁和六项完整链通过；进行中原样，默认评论、集锦第二、评分数据保留，真机待验。前一版09:24真机通过；若闪退只关闭 finish_hide_live_legacy 或回滚旧部署。72项原地址回读、71其他资源不变。[证据](../snapshots/2027-01-02/zhibo8-finished-live-legacy-0934/receipt.json)。部署 dpl_AyPzYk7crqwY9jdCjJEAqe2uimUC，回滚 dpl_8unJJtaVZEnoR7fNFnsTKNEVyG9Z，源码 68fd282c750ab6fbf46fcb2983e2e117eb3e1e8d。


## 2027-01-02 09:41 北京｜旧版多表隐藏真机失败及回滚后取证
09:35 确认闪退，已恢复09:24已验版，原订阅及源码回读一致。09:38:59上传原始HAR1566（134请求、2862058字节）实际完赛第69条：评论默认第一、集锦第二、评分、数据、直播；确有独立文字直播请求。该抓包仅为回滚后稳定版，不能证明失败原因。未取得独立字段禁用的真实响应证据，不猜字段、不再发布重复失败方案。后续若需要继续可用原有默认关闭 matchlive 单独真机诊断，立即关闭回退。[失败及回滚证据](../snapshots/2027-01-02/zhibo8-finished-live-legacy-0934/device-failure-rollback-0935.json)。


## 2027-01-02 09:49 北京｜按用户要求恢复今日修改前正式版
恢复精确12月29日22:30原版（原始 Git blob 2c6dd11092f7ae9f7b8ce4247f8ccc6c1323b864）；09:24已真机验证的今日净化版作为备用（完整源码 0d21f4550e7596153d675b9b9b6b0169cde2d640 与原部署均保留）。原历史部署72项与当前相比只有直播吧插件不同；旧部署 instant rollback 超出免费历史回滚范围，执行标准原历史部署重新部署，重新核验72项源UID和正式alias后提升，原正式订阅HTTP正文完全一致，不开付费计划、不修改新规则、其他71资源不变。日期保留原历史版本以明确恢复。新部署 dpl_EpiHi44ct6yZAZZ73PvMXfiVSD1x，备用 dpl_8unJJtaVZEnoR7fNFnsTKNEVyG9Z。[恢复凭证](../snapshots/2027-01-02/zhibo8-user-restore-pre-today-0949/receipt.json)。


## 2027-01-02 09:56 北京｜从原旧版重新净化两块及集锦排序
用户09:53圈出赛况战报卡片与热议话题、09:54要求集锦在赛况后；仅新增三个独立默认开启开关。HAR1564/1565/1566完整原始证据实读，12门禁/10完整链回放通过，原评论、战报栏目、直播、数据评分、比分、默认赛况、双方最佳均保留。精准增加cache.qiumibao.com MitM（实包明确解密主机）；未修改旧matchlive开关。72源UID一致、71非目标不变，原订阅线上正文核对一致，真机待验。备用09:24保留、回滚至旧版 dpl_EpiHi44ct6yZAZZ73PvMXfiVSD1x。正式部署 dpl_G8Ep3GeDJTcWysoLz4iCDstFXsXS，源码 07c4a2cfb66dbfe3a1f547f862a312e4c286e6e6。[脱敏凭证](../snapshots/2027-01-02/zhibo8-overview-two-blocks-highlight-0956/receipt.json)。


## 2027-01-02 10:02 北京｜去赛况球队统计、集锦区
用户截图明确删除球队统计及赛况集锦卡片。真实完整HAR1564/1565/1566复验；仅删除data.v2_stats_team（09:03曾真机确认）、jijin_channel、video_channel及实证孤立标题；保留V1、原统计数据、独立顶部集锦和数据、直播、评论、比分及其他栏目。新增两个独立开关默认ON、实际解密字面MitM dc.qiumibao.com，11门禁回放/13完整链，含6个正常匹配对照。72部署资源UID一致、71非目标不变，线上原订阅正文一致，真机待验；回滚 dpl_G8Ep3GeDJTcWysoLz4iCDstFXsXS，09:24备用不改。正式部署 dpl_6oxB5sYd9KiYk4zkb684P33W4ME3；源码 f87bf1e1280624c3add91ea83870668a69f23b9c。[脱敏凭证](../snapshots/2027-01-02/zhibo8-overview-stats-highlight-1002/receipt.json)。

## 2027-01-02 18:52 北京｜隐藏新版本提醒
2027-01-02 18:52 北京：直播吧隐藏新版本提醒。18:47:24上传HAR1569完整105条，另对照08:09:10 HAR1564（318）、09:38:59 HAR1566（134），共557条，/ios/ 独立版本检查4个原始200正例均返回7.0.6与截图弹窗一致，客户端7.0.0；实际无更新状态对照 version_code=7.0.6 返回 update=stop、tip=false，非猜测。仅新增 hide_update_popup 默认ON，将可选提示的两个状态值改为服务器已实证的 stop/false；保留真实版本、说明、App Store链接及其他字段；整删扁平专用响应会损害手动更新和解析，故字段级例外。4/4原始门禁回放、22个同主机真实业务响应路由排除、真实无更新响应幂等；98→99开关、110→111 Rewrite，1 Script、13 MitM不变。正式 dpl_Hvs7fUkQ9M1u9hWKXzUuYQ5Mq4bo READY，原订阅不变，72/72线上HTTP200及UID一致，71非目标不变；真机待验。旧部署 dpl_5BArhKGR3GskNJjFjvajrzZ2qdtC，关闭新开关或仅恢复原插件；原始HAR不上传。 [脱敏凭证](../snapshots/2027-01-02/zhibo8-update-popup-1852/receipt.json)

2027-01-02 18:56 北京：18:52新版本提醒净化交付后，用户回复「漂亮」，记为用户正面真机反馈；未提供新增截图或抓包，其余功能状态不扩大认定。


## 2027-01-02 19:46 北京｜直播吧筛选记忆独立候选
19:36:13 上传 HAR1570（2,030,309字节、52请求）完整实读；与1564、1566、1569对照共609请求，原始 GET /ios/config/ 中 matchs.reset_filter_time=21600 实证5例，另5空配置无变化。选择未观察到服务器提交，重启清空可能是本地行为；单位、重启语义与新值未实证。测试独立开关仅将原值21600延长为31536000，真实原始及现有改写后10响应完整差异和幂等通过，非目标不动。正式门禁不满足，禁止合入正式；原订阅18:52 SHA1回读未变。候选文件单独交付，预览READY，有效期24小时的独立分享订阅实际HTTP200正文一致；未发布到正式别名。用户需重启真机测试，关闭/卸载此独立插件恢复。 [独立候选与脱敏回放](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-02/zhibo8-filter-memory-test-1946)。


## 2027-01-02 19:57 北京｜推荐、完赛仅保留 NBA/英超/欧冠/巴塞罗那
19:51:33 用户确认独立筛选记忆试验杀后台后仍丢失，未合入正式；建议卸载该实验。19:55用户明确推荐和完赛都固定四类。1570(19:36:13)真实联赛/球队选择目录实际 l924/l24/l371/t565；4场巴萨含西甲、国王杯，当前HAR无欧冠比赛但目录ID实证。5条原始推荐赛程日期数组及4条真实完赛分页，准确固定ID匹配、整项删除其余独立赛事，保留日期、分页、目标比赛、未知标识（原NBA十佳球无label_ids）及其他业务。规则2条、独立默认ON开关home_match_focus，实证新增精确MitM schedule-api.qiumibao.com；9条真实门禁全部通过，当前72资源HTTP200及UID一致、71非目标不变。正式订阅不变，真实设备待验；关闭新开关即可恢复全部赛事。旧实验失败不可重启。新部署dpl_55CYuBT2r3zUA2H4JEfvge8BAGac，回滚dpl_Hvs7fUkQ9M1u9hWKXzUuYQ5Mq4bo。 [脱敏证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-02/zhibo8-home-focus-1957)


2027-01-02 20:02:01 北京：19:57版固定四类筛选交付后，用户回复「漂亮 这都行」，记录为本次功能正面真机反馈。未新增截图/HAR，不将尚未出现的欧冠实赛或其他功能扩大为独立验收。


## 2027-01-02 20:08 北京｜资讯最新固定四类
用户要求资讯－最新沿用NBA、英超、欧冠和巴萨筛选。20:04:41 上传HAR1571完整13,288,805字节、190请求；真实原始 entry141 独立最新资讯接口 _section=news,label=最新，940新闻模块；587有目标固定ID、317明确其他ID、36无标签标识（含用户关注球队新闻），默认仅删除明确非目标317，保留623；另新增严格开关默认OFF，开启再去掉36未知，剩587。实际CBA、电竞会被文字推荐到NBA，故只以经1570真实目录证实的 l924/l24/l371/t565 精确ID，不依赖标题/文字标签。原始与既有改写后完整回放、交叉开关验证、2条门禁均通过；未改其他资讯栏目或19:57已验赛事筛选、原图脚本、MitM。正式原订阅不变，72资源HTTP200/UID核对一致，71非目标不变，真机待验。关闭新增开关恢复。部署dpl_8GGd8HtMCL8BPV4Xyfubxv7Fvvck，回滚dpl_55CYuBT2r3zUA2H4JEfvge8BAGac。[脱敏回放](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-02/zhibo8-news-focus-2008)。
