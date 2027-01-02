# 项目和源码索引

现行项目与最新成品入口统一见 [GitHub 首页项目总入口](../README.md#项目总入口仅列现行版本)。下表为既有工程历史源码索引，版本及订阅以首页/稳定地址实际回读为准。

## 历史源码索引

| 项目 | 正式源码或入口 | 技术记录 |
|---|---|---|
| 虎扑 | hupu.plugin、hupu_nav_request.js | [虎扑](plugins/hupu.md)，会员七轮、导航、图片的历史源码 |
||| 直播吧（2027-01-02 20:08） | [正式订阅](https://loon-sunsun.vercel.app/zhibo8.plugin)、zhibo8.plugin、zhibo8_compact.js | [直播吧](plugins/zhibo8.md)，资讯最新固定四类，未知标签严格开关默认关 |n-sunsun.vercel.app/zhibo8.plugin)、zhibo8.plugin、zhibo8_compact.js | [直播吧](plugins/zhibo8.md)，推荐完赛固定四类，用户反馈满意 |n-sunsun.vercel.app/zhibo8.plugin)、zhibo8.plugin、zhibo8_compact.js | [直播吧](plugins/zhibo8.md)，版本提醒用户反馈满意；筛选记忆19:46独立候选，待真机 |
| 游民星空 | gamersky.plugin、gamersky.js | [游民星空](plugins/gamersky.md) |
| 小黑盒 | heybox.plugin、heybox_store.js | [小黑盒 Loon](plugins/heybox.md)，[外屏布局](OTHER_PROJECTS.md) |
| IT之家 | ithome.plugin | [IT之家](plugins/ithome.md) |
| 向日葵 | sunlogin.plugin | [向日葵](plugins/sunlogin.md) |
| 倒数日 | daysmatter.plugin | [倒数日](plugins/daysmatter.md) |
| 印象笔记 | yinxiang.plugin、yinxiang_promo.js | [印象笔记](plugins/yinxiang.md) |
| 哔哩哔哩漫画 | manga.plugin，横幅试验见 snapshots | [漫画净化](plugins/manga.md)，[漫画提取器](OTHER_PROJECTS.md) |
| 淘宝、淘宝闪购 | 未确认正式源码，私有快照有待核对的历史试验包 | [淘宝](plugins/taobao.md) · [淘宝闪购](plugins/taobao-flash.md) |
| 通用过滤镜像和第三方参考 | 公开参考链接及历史观察 | [其他](plugins/other.md) · [经验](MEMORY.md) |
| Safari GPT 网页翻译 | 私有迁移包中按原名保留已找到的脚本和版本 ZIP | [版本及进度](OTHER_PROJECTS.md) |
| 小黑盒、游民星空、漫画 IPA 诊断 | 私有迁移包含小黑盒静态布局分析辅助源码。成品及完整构建源码缺失 | [非 Loon 项目](OTHER_PROJECTS.md) |
| 跨聊天交接模拟 | development/tests/handoff-sync.md | [当前交接](HANDOFF.md) |

实际现行文件的 blob、公开订阅 URL 和部署 UID 见 [SOURCE_INDEX.md](SOURCE_INDEX.md)。生产开关以 [SWITCHES.tsv](SWITCHES.tsv) 所标 Git 快照和当前源码为准。完整维护记录以 [Git 历史](GIT_HISTORY.md) 和仓库为准。

## 2026-12-21 06:01 北京｜微博净化 05:55 版补档（不部署）

微博净化现行订阅、源码与验证状态：[微博净化接手与回滚](snapshots/2026-12-21/weibo-cleanup-0555/README.md)。

## 2026-12-22 08:02 北京｜微博首页品牌推荐广告

新增独立默认开启 `weibo_feed_brand_ad`，只过滤推荐流已确认的品牌广告卡。真实抓包 4 份路由响应回放、12 个合成反例通过；原订阅线上 30 份资源已回读，29 份不变。手机效果待确认。[详情和回滚](snapshots/2026-12-22/weibo-cleanup-0802/README.md)

- [第五阶段完整运行项目、源码分层及只读现行哈希](loon-practice/phase-5/README.md)；源码配置数见[清单](loon-practice/phase-5/PROJECTS.json)。不将过期历史版本当现行。

## 2026-12-23 06:16 北京｜奇游加速器净化初版（候选待生产回读）
5个默认开关，06:08实际HAR 166交换，602实包断言/672合成通过；保护登录、会员、加速及游戏数据。热游推荐与热门榜共用接口、常用工具本地客服待真机。详情、回滚、源码见 [奇游加速器净化](plugins/qiyou.md)。

## 2026-12-23 06:20 北京｜奇游加速器净化已发布（待真机）
- 源码 commit `2d99eaf42aa54aa41765d433a119ef277b74f08c`，订阅 https://loon-sunsun.vercel.app/qiyou.plugin，SHA256 `4479b637d6d8689bc8d10c73b17814c3c216296be7abe727e6ee25c28eec866e`，4564字节。
- Vercel生产 `dpl_qsjWbXqYZjsHfgyDePQja24kDgUK` READY、主域32资源逐一HTTP 200及SHA匹配，31旧资源字节全不变，仅新增 qiyou.plugin。旧部署 `dpl_2MK3XC1G3rnHxiph2ytcmaiSWatj` 保留，回滚优先删除本新插件或关闭对应开关，不影响既有项目。
- 06:08上传HAR已读取，602实包断言与672合成断言通过。默认开启五项；热游推荐与热门榜共用请求，可能同时清空热门榜；个人中心客服可能由本地硬编码，待真机，禁止宣称完全成功。无客户端会员/加速/登录修改。


## 2026-12-23 06:50 北京｜虎扑圣诞大战活动栏目
06:47 HAR 140交换/49虎扑JSON，导航完整响应38项，精确 gamexmas/圣诞大战整项删除后37，余项不变。独立默认开关 `home_christmas_tab`，旧40开关、49规则、JS、MITM不变；66组合及反例通过，真机待验。[复验与回滚](snapshots/2026-12-23/hupu-christmas-0650/README.md)。


## 2026-12-23 06:59 北京｜虎扑兼容测试版转正
用户确认昨日测试体验尚可并授权；完整合并42开关、50原Rewrite、2脚本，今日圣诞大战保留，独立推荐r3字节不变。见 [转正与回滚](snapshots/2026-12-23/hupu-promote-0659/README.md)，合并版真机待验。

## 2026-12-29 07:06 北京｜Safari 谷歌搜索修复 V1.0 已正式发布：只对 HTTPS GET www.google.cn/search 及其参数原样作302跳转至 www.google.com；1独立默认开关、1 Rewrite、0 Script、1精确MitM，不改DNS/策略。06:40:11私有HAR29条直接读取，旧目标304/GEOIP直连且无rewrite，79离线断言（1/29目标、28未变），69/69线上HTTP200及SHA1/SHA256均一致、68旧资产原字节不变；真机尚未验证，关闭或删除本独立插件回滚。部署 dpl_BeqTVta1aYtLPhbGjktXHGQ7JPd2 READY，正式URL https://loon-sunsun.vercel.app/safari-google-search.plugin 。

[完整档案](plugins/safari-google-search.md)

## 2026-12-31 05:54 北京｜虎扑净化0.2.6 开屏上游配置整模块实验
实际重读12月25日19:44:18上传的HAR1463（12,209,905字节、324请求，虎扑8.2.81）；index319 GET /3/8.2.81/config/app HTTP200/278ms，code=1、data.page_pid[175] 包含唯一 {page_id:"boot",boot:{pid:999,position:0,tt_slotId_list,ylh_slotId_list}}，旧规则没有配置入口；index8/318 999 POST 已原生空响应8/11ms。新增默认开启独立 splash_boot_module，与原 splash_fast 共同控制，只在精确GET/HTTP200/成功JSON及唯一已证形状匹配时移除整块boot；不匹配或歧义原样放行，不改缓存容量、频控、SDK超时、其他174页面、其他42个data键、所有旧规则/开关、JS、MitM和湿乎乎保护。真实回放175→174、362断言通过；线上72/72资源实际HTTP200/UID及字节一致，71非目标不变。Vercel dpl_5Xg7vPErXhhLihf6dD4Buo46txQh READY 2026-12-31 05:54:21，同正式订阅 https://loon-sunsun.vercel.app/hupu.plugin 。用户明确要求试试；未做真机渲染测试，旧缓存或原生启动容器仍可能闪白，不承诺消失。关闭新增开关恢复旧功能；旧完整0.2.5保留 [备份](development/snapshots/2026-12-31/hupu-boot-module-0554/before.plugin)，其他插件不回滚。原HAR不入仓、仅脱敏结构及测试，详 [专项档案](development/snapshots/2026-12-31/hupu-boot-module-0554/README.md)。


## 2027-01-02 05:32 北京｜联机宝净化模块补齐（已上线，真机待验）
- 05:24:08 上传 HAR1563，6,758,407 字节、87 请求，原始响应真实读取。原插件只匹配 client_type=20，新增联机宝 iOS client_type=30 的独立广告接口整组删除（实证5组：10/9/3/2/7、同组 adv_type 一致）；同一活动的横幅、竖版与大学生特惠素材已实际提取/读取。
- 游戏内促销弹窗 game_notices：3次原始响应中的整条非必读 PIC 推广模块（客户端30/35），以实际专用活动落地模板联合结构匹配，不按活动ID、标题、品牌猜测。工具 customize/list 的2个商业跳转卡整项删除，5个实用工具原样保留。未删除游戏公告非推广类型、会员权益、设备/游戏列表、加速参数、绑定、教程与未知加密配置。未证的本地内容保留。
- 3个默认ON独立开关；原5开关、7规则、MitM及图标保持不变；候选8开关、10 Rewrite、无JS。完整87请求遍历，5原始响应改变（5广告组+3促销模块+2工具=10模块），82不命中；门禁11回放（5正例+6同主机跨接口实际保护），另9合成负例；纯广告门禁新增适配器25单元通过，旧微博34真实回放通过。真机未验。
- 原订阅 https://loon-sunsun.vercel.app/qiyou.plugin 不变。源码 `1bff875a511b02742a0bc3aa6ab4476efb706802`、Vercel `dpl_EPGXx8n4gdUdFVAYT9FPtXi61nmW` READY，72/72稳定URL HTTP/字节SHA匹配，71非目标资源不变；本次 SHA256 `5fe6e8ec057075a3684dd6858e5cd609b0353ea5034a414ff44de251245afbcb`。原版本保留，关闭新增对应开关可恢复。
- [本轮证据与回滚](snapshots/2027-01-02/qiyou-module-0532/README.md)，公开档不含HAR、用户数据、图片或私人链接。


## 2027-01-02 19:46 北京｜直播吧筛选记忆独立候选
19:36:13 上传 HAR1570（2,030,309字节、52请求）完整实读；与1564、1566、1569对照共609请求，原始 GET /ios/config/ 中 matchs.reset_filter_time=21600 实证5例，另5空配置无变化。选择未观察到服务器提交，重启清空可能是本地行为；单位、重启语义与新值未实证。测试独立开关仅将原值21600延长为31536000，真实原始及现有改写后10响应完整差异和幂等通过，非目标不动。正式门禁不满足，禁止合入正式；原订阅18:52 SHA1回读未变。候选文件单独交付，预览READY，有效期24小时的独立分享订阅实际HTTP200正文一致；未发布到正式别名。用户需重启真机测试，关闭/卸载此独立插件恢复。 [独立候选与脱敏回放](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-02/zhibo8-filter-memory-test-1946)。


## 2027-01-02 19:57 北京｜推荐、完赛仅保留 NBA/英超/欧冠/巴塞罗那
19:51:33 用户确认独立筛选记忆试验杀后台后仍丢失，未合入正式；建议卸载该实验。19:55用户明确推荐和完赛都固定四类。1570(19:36:13)真实联赛/球队选择目录实际 l924/l24/l371/t565；4场巴萨含西甲、国王杯，当前HAR无欧冠比赛但目录ID实证。5条原始推荐赛程日期数组及4条真实完赛分页，准确固定ID匹配、整项删除其余独立赛事，保留日期、分页、目标比赛、未知标识（原NBA十佳球无label_ids）及其他业务。规则2条、独立默认ON开关home_match_focus，实证新增精确MitM schedule-api.qiumibao.com；9条真实门禁全部通过，当前72资源HTTP200及UID一致、71非目标不变。正式订阅不变，真实设备待验；关闭新开关即可恢复全部赛事。旧实验失败不可重启。新部署dpl_55CYuBT2r3zUA2H4JEfvge8BAGac，回滚dpl_Hvs7fUkQ9M1u9hWKXzUuYQ5Mq4bo。 [脱敏证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-02/zhibo8-home-focus-1957)


## 2027-01-02 20:08 北京｜资讯最新固定四类
用户要求资讯－最新沿用NBA、英超、欧冠和巴萨筛选。20:04:41 上传HAR1571完整13,288,805字节、190请求；真实原始 entry141 独立最新资讯接口 _section=news,label=最新，940新闻模块；587有目标固定ID、317明确其他ID、36无标签标识（含用户关注球队新闻），默认仅删除明确非目标317，保留623；另新增严格开关默认OFF，开启再去掉36未知，剩587。实际CBA、电竞会被文字推荐到NBA，故只以经1570真实目录证实的 l924/l24/l371/t565 精确ID，不依赖标题/文字标签。原始与既有改写后完整回放、交叉开关验证、2条门禁均通过；未改其他资讯栏目或19:57已验赛事筛选、原图脚本、MitM。正式原订阅不变，72资源HTTP200/UID核对一致，71非目标不变，真机待验。关闭新增开关恢复。部署dpl_8GGd8HtMCL8BPV4Xyfubxv7Fvvck，回滚dpl_55CYuBT2r3zUA2H4JEfvge8BAGac。[脱敏回放](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-02/zhibo8-news-focus-2008)。
