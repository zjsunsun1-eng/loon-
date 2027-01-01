# 奇游加速器净化

2026-12-23 06:16 北京｜初版，Loon 3.5.4(1028)，原生 Rewrite v2，5个独立默认开关，无远程脚本，仅 api.qiyou.cn。源码 [qiyou.plugin](../../qiyou.plugin)。用户截图明确圈选首页轮播、账号购买等快捷入口、热游推荐、个人中心推广横幅及常用工具整个区块；正常加速、游戏信息/区服、会员状态、登录、漫画、榜单分类与导航保持原样。显示名遵循用户指定官方 App 名+净化。

## 实际证据
- 06:08:14上传原始HAR，24,250,820字节，SHA256校验通过，166交换/86 JSON。仅在已授权私库临时执行；公开仓库不含原件、完整请求、账号、Cookie或私人数据。
- client_advertisements 返回 advertise_type=6 三条及7一条；广告组的 adv_type 同类别；移除完整6/7组，保留其他组，限定iOS client_type=20。
- common_operation position=ACCT_LIST（5项）、MEMBER_BANNER（1项）、COMMON_TOOL（4项）、仅清空此位置的合法工具数组；客服没有出现在 COMMON_TOOL 实包中，可能是本地控件，不能保证标题/客服和占位完全消失，待真机。
- notices 中 ACTIVITY_NOTICE 同时包含认证大学生身份、专属会员特价；只移除该活动原对象、更新count，游戏公告和其他活动保留。
- game_top_list/ios/list?top_type=hot 的热榜选中39个游戏，前3与截图一致；仅将同组 selected_top_games 清空，其他分类、游戏清单、无参数及newest请求保留。若主动进入热门榜使用同接口，可能没有热榜结果，独立实验开关可关闭；不宣称只影响首页UI。
- game_recommend/banner另一发现页6项，不证实为圈选轮播，保留。app_game_list、login_status、members/benefits、加速配置及工具详情原样保留；未扩大到 mfront/gtbff/其他域名。

## 验证
- 32开关组合，共672项合成断言，通过；不匹配域名/路径/参数、错误HTTP、意外结构、别的广告位/正常通告、普通游戏数据保护。无真机安装。
- 实包完整回放（私库作业仅汇总）：166交换、86 JSON×7情形（默认、全关、各单开）=602断言全部通过。默认改变10个响应：{"/api/common_bll/v1/notices":2,"/api/common_bll/v2/game/game_top_list/ios/list":2,"/api/common_bll/v1/common_operation":3,"/api/common_bll/v1/client_advertisements":3}；其他JSON不变。原生 jq 在本地1.7及私有runner1.8.1，合成与真实回放不等于 Loon/iPhone 原生运行。
- P14标准单元38/38通过；13个线上插件268声明，分析器对漫画测试脚本7个未知正则交集人工核实为固定 manga.bilibili.com 与 api.qiyou.cn 不同域，无已知目标交集；真实80插件组合未获得。官方 [Rewrite v2](https://nsloon.app/docs/Rewrite/rewrite_v2/) 同阶段依次执行；原生规则不增加额外API请求/远程JS，实际手机性能未测。
- 官方 App Store： https://apps.apple.com/cn/app/id1395152179 ，Apple lookup官方512图标回读200 JPEG 30935字节。

## 发布与回滚
源码候选SHA256 `4479b637d6d8689bc8d10c73b17814c3c216296be7abe727e6ee25c28eec866e`；生产基线 20a6cd38953f3986d2d9da1d2038ecd421e707c7，旧部署 dpl_2MK3XC1G3rnHxiph2ytcmaiSWatj（31资源已逐一实际HTTP/UID确认）。新订阅目标 https://loon-sunsun.vercel.app/qiyou.plugin；部署前记录待发布，部署READY、HTTP回读及非目标资源对照后补正式凭证。用户关闭对应开关或删除新插件可立即恢复原接口；不回滚其他项目。真机未验。

## 2026-12-23 06:20 北京｜奇游加速器净化已发布（待真机）
- 源码 commit `2d99eaf42aa54aa41765d433a119ef277b74f08c`，订阅 https://loon-sunsun.vercel.app/qiyou.plugin，SHA256 `4479b637d6d8689bc8d10c73b17814c3c216296be7abe727e6ee25c28eec866e`，4564字节。
- Vercel生产 `dpl_qsjWbXqYZjsHfgyDePQja24kDgUK` READY、主域32资源逐一HTTP 200及SHA匹配，31旧资源字节全不变，仅新增 qiyou.plugin。旧部署 `dpl_2MK3XC1G3rnHxiph2ytcmaiSWatj` 保留，回滚优先删除本新插件或关闭对应开关，不影响既有项目。
- 06:08上传HAR已读取，602实包断言与672合成断言通过。默认开启五项；热游推荐与热门榜共用请求，可能同时清空热门榜；个人中心客服可能由本地硬编码，待真机，禁止宣称完全成功。无客户端会员/加速/登录修改。


## 2027-01-02 05:32 北京｜联机宝净化模块补齐（已上线，真机待验）
- 05:24:08 上传 HAR1563，6,758,407 字节、87 请求，原始响应真实读取。原插件只匹配 client_type=20，新增联机宝 iOS client_type=30 的独立广告接口整组删除（实证5组：10/9/3/2/7、同组 adv_type 一致）；同一活动的横幅、竖版与大学生特惠素材已实际提取/读取。
- 游戏内促销弹窗 game_notices：3次原始响应中的整条非必读 PIC 推广模块（客户端30/35），以实际专用活动落地模板联合结构匹配，不按活动ID、标题、品牌猜测。工具 customize/list 的2个商业跳转卡整项删除，5个实用工具原样保留。未删除游戏公告非推广类型、会员权益、设备/游戏列表、加速参数、绑定、教程与未知加密配置。未证的本地内容保留。
- 3个默认ON独立开关；原5开关、7规则、MitM及图标保持不变；候选8开关、10 Rewrite、无JS。完整87请求遍历，5原始响应改变（5广告组+3促销模块+2工具=10模块），82不命中；门禁11回放（5正例+6同主机跨接口实际保护），另9合成负例；纯广告门禁新增适配器25单元通过，旧微博34真实回放通过。真机未验。
- 原订阅 https://loon-sunsun.vercel.app/qiyou.plugin 不变。源码 `1bff875a511b02742a0bc3aa6ab4476efb706802`、Vercel `dpl_EPGXx8n4gdUdFVAYT9FPtXi61nmW` READY，72/72稳定URL HTTP/字节SHA匹配，71非目标资源不变；本次 SHA256 `5fe6e8ec057075a3684dd6858e5cd609b0353ea5034a414ff44de251245afbcb`。原版本保留，关闭新增对应开关可恢复。
- [本轮证据与回滚](../snapshots/2027-01-02/qiyou-module-0532/README.md)，公开档不含HAR、用户数据、图片或私人链接。
