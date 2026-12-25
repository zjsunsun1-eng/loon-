# 关键已知问题与未证项
完整逐轮记录按目标参见 [插件注册表](PLUGIN-REGISTRY.md)、[历史档案](development/MEMORY.md) 与 [P30能力结论](development/loon-practice/phase-30/README.md)。以下不是新发现或自动重开任务。
- 虎扑湿乎乎白屏/个别帖点击无响应因果未完全定位；双会员排没有可靠远端控制证据，之前七轮无效，不重复；0.2.0已转正但新合并需要真机稳定性。保留旧回滚和实际业务保护。
- 微博首页/详情/搜索已多轮整块处理；21:50实包及离线通过但最后真机待确认；铁粉与实验开关/版本参数历史缺口按档案检查。
- 印象笔记智能推荐可能为原生控件，未证明可去；20:39折扣入口已处理，关闭抓包后还须真机确认解密。
- 奇游加速器热游请求与排行榜共享、本地常用工具标题/客服可能不受网络控制；不修改加速、节点选择、账户/会员。
- 直播吧、小黑盒、游民星空、IT之家等按各档案维护；漫画 Duo 布局/横幅及原生绘制问题未完全证明；倒数日绿点待证；抖音去广告测试V3回退后真实稳定效果未证。
- P28大体资源/长压力、P29严格655360预算门槛未通过；P30小体真实双跳不能注销这些失败；真机/原生Loon、HTTP2/3处理以及完整80插件组合未验；P30首次盲样时间前置不完整。
- 最早聊天部分历史抓包、早期代码和具体失败过程未保存；P2独立报告缺失（相邻研究仍在）。不补造、不重新训练。
- 印象笔记20:39历史真实公开配置 `public-config.json`（原SHA在snapshot REPRODUCE）未找到，不能声称重新跑过原真实样本。新增 [独立合成替代复现](development/handover/acceptance/yinxiang-synthetic.py)，原报告/原测试未被修改。

## 2026-12-23 13:30 微博最新微博同步净化（独立线上测试，未转正）
- [候选/基线/工具/回放证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-latest-1330)；[测试订阅](https://loon-weibo-detail-test.vercel.app/weibo-latest-1330.plugin)。
- 上传13:29:51，282请求；四条原推荐专用规则扩展精准最新接口，80单规则+10链式实包、168离线断言通过。最新3广告+12荐读+6组标签清理，75正常状态保留；快捷评论未知类型不扩判，热评实样未出现，待真机。旧测试资源保留，正式21:50字节不变；禁叠加，关闭测试恢复正式，未批准不转正。

## 2026-12-23 13:46 微博正式发布（13:49 线上验收）
- 用户明确要求普通净化直接发布正式版、异常回滚；最新政策见 [RELEASE-AND-ROLLBACK](https://github.com/zjsunsun1-eng/loon-/blob/main/RELEASE-AND-ROLLBACK.md)。13:30候选已转正，原[正式订阅](https://loon-sunsun.vercel.app/weibo-profile-compat.plugin)不变。
- [正式源码、旧版备份与33项线上回读](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-promote-1346)；正式 dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe READY，前部署 dpl_CbGEpFtxFmjWuUQGAtxPmHFFTKGK；32非目标资源不变，168离线断言再次通过；13:29:51上传的90项实包回放沿用（规则完全相同）。真机待使用反馈，不再阻塞普通发布，未知快捷评论与热评实样缺口保留。旧测试仅历史，禁叠加；回滚单文件优先。

## 2026-12-23 13:52 微博最新流快捷评论框结构变体正式修复
- 13:51截图确认快捷评论框残留。13:29:51上传282请求，最新75处缺失 comment_guide_type 而具有启用/非空提示/扩展结构（截图同提示11处）；原默认开关复用、两接口互斥、30项实包/104项合成断言通过、其他类型保留。29开关、22 Rewrite、2 Script、1 MitM。原订阅不变，[源码、证据、回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-comment-guide-1352)；dpl_Ft4s1agyufxLJpJXryeBUk3vp1yK READY，32其他源UID稳定、目标和两个脚本在线字节一致；回滚dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe。真机修复后待使用反馈。


## 2026-12-24 09:58 菜鸟热启动实验真机失败，已恢复原正式版
- 用户09:56确认热启动仍闪白，重装无改善；09:57:56正确新实包（1,774,819字节，140请求，09:49:51–09:50:14）。模式2本地响应真实命中两次30/83ms，返回空广告200；但模式1四次真实执行请求脚本后 modifiedRequest=true、HAR请求头缺 Content-Type，响应HTTP415；09:36旧版同模式四次200并带禁止开屏标记。离线VM中 $done({}) 未能复现Loon实际传输层问题。故不再默认或保留实验规则于正式插件，不伪称解决白屏。
- 正式恢复22:03真机已验插件字节，14开关/20 Rewrite/0 Script/3 MitM；Vercel已重新提升原READY部署 dpl_2AaEUbGwbE723nH5LhEkUboJGy1w，稳定URL HTTP200全文一致。仅撤回新插件和依赖，33非目标资源均为旧部署同UID；保留失败候选代码、回读证据和历史版本，不重新部署其他内容。源代码恢复上一版，失败案例保留 [warm-start-device-failure.json](https://github.com/zjsunsun1-eng/loon-/blob/main/development/snapshots/2026-12-24/cainiao-warm-start/warm-start-device-failure.json)。下一步只做关闭整个插件的同场景真机对照，避免反复改变已成功净化；若关闭仍闪，优先判断APP原生过渡，不能根据HAR冒称因果已定位。


## 2026-12-24 10:04 菜鸟热启动 V2（用户要求继续，正式可关闭实验）
- 复核09:36与09:57两份真实抓包共387条。两份的主开屏mode1共8次，Content-Length 14,443–14,898；二次mode2共4次10,374–10,571。同一接口、方法、pit与其他静态头不能区分模式；Content-Length只是预筛选，不是语义判断。Loon官方文档明确不支持请求Body作if条件。新增限制当前App 8.11.1207、pit553、表单Content-Type及10300–10599字节范围；只有进入候选才解析正文精确核实mode2、无缓存、已知结构，匹配才返回真实空广告结构；未知正文显式返回原请求headers，保留原body，避免V1 $done({}) 的实机丢头问题。主模式8次在规则层全部排除，不进入脚本。
- 41断言、387次真实回放仅4候选命中且响应结构与原实包一致；383不触发脚本、8主开屏直接放行。独立开关「热启动防闪白」默认开启，旧14开关、20 Rewrite、3 MitM、原先净化功能不变。白屏成因及真机是否彻底改善待确认；体积变体超范围保持服务器原路径。若还有白屏，不反复无证据部署，先关闭整个插件单变量对照。V2前版本旧22:03可恢复。
- 预览 dpl_8tfFSMrNzANcZPSsi1HA8K5hedYB、正式 dpl_AyuGL7xKkVq4UYjQYdKvV8UP6m1Z READY；稳定地址两目标HTTP200全文一致，35资源仅菜鸟plugin和新版本固定JS变化，其他33 UID不变；[证据](https://github.com/zjsunsun1-eng/loon-/blob/main/development/snapshots/2026-12-24/cainiao-warm-r2/evidence.json)，未触发Actions。

## 2026-12-24 11:23 菜鸟热启动原生禁止展示 V3（正式可关闭实验，未真机验收）
- 11:18:49用户上传关闭插件实包 `1421_1798081972021.har`，244请求，11:12:53–11:14:52，SHA256 `cefa7f1a61bf23d25caef2bcdec8346ab009f98c072c5d98ca40c43075f1a1bc`。主开屏11:14:43原生缓存控制行与字符串false禁止标记分开；旧规则虽会改为true却删掉缓存控制行。11:14:51六个FlyAd候选无禁止标记，旧规则输出空列表。2351双开屏热、冷及总开关本已字符串false，realtimeRequestTimeout=1500，不改配置或超时。请求携带9/10缓存广告ID及1缓存素材ID，原生失效列表为空；无可靠失效ID类型验证，不自行填充或清除缓存。
- V3 复用 cainiao_warm_start_fast 默认开关：仅精确show.cn/1.0成功响应pit553，保留原生invalid_preloaded_ads、cachedControlDtoList、invalidCachedAdIds字段及内容，已有forbidSplashAdInfo只改字符串true，明确广告去掉；纯已识别开屏候选响应缺标志时按实包原生禁止控制结构合成一条无素材无追踪的禁止记录，动态使用本次时间戳，未知混合结构不添加，天然空响应保留。旧开屏规则互斥作为关闭开关路径；V2请求Script彻底移除，原请求正文、Content-Type、MitM及其他净化规则不变。15开关、21 Rewrite（互斥增加1）、0 Script、3 MitM。
- 两份旧+新共631请求范围回放，18条精确开屏响应、153断言通过：六广告变一禁止记录、原缓存行+禁止行两条保留，空响应不动，2351及未知业务/类型、所有原非热启动规则与默认值一致。未验证Loon客户端是否实际接受合成标记或消除白屏；不将离线通过等同真机修复。
- 正式 `dpl_4GwHRFJNcn23ey4H69Dr17ZPaykA` READY、稳定订阅原址HTTP200，35资源百分百SHA1/长度回读匹配，其余34个线上字节未改（内部源树额外src前缀但公开URL均正常）。旧V2部署 dpl_AyuGL7xKkVq4UYjQYdKvV8UP6m1Z、旧22:03版本 dpl_2AaEUbGwbE723nH5LhEkUboJGy1w、上一插件独立备份及请求JS历史均保留。关闭「热启动防闪白」即可恢复原开屏净化，不必关整个插件；若仍闪白，先停止实验，按真机对照确定是否App原生过渡。无GitHub Actions触发。证据、工具、回滚文件：`development/snapshots/2026-12-24/cainiao-native-r3/`。

## 2026-12-24 12:13 菜鸟热启动 V4（开屏 SDK 原生控制，单变量）
- 12:11用户真机确认V3仍闪白，12:12上传1422，实际回读5,349,082字节/72请求，SHA256 45683f3a1b0070cd6a947f8dd54d573ece0f6195b38cb0cc6f688e81b5ef063a；两次主开屏保留缓存控制与forbid=true，一次936ms只保留forbid=true，无FlyAd或415。另两GET为1028非开屏。V3真实响应层生效，但页面闪白未解决。
- 对照Cloinhc虎扑原生广告状态及SDK层设计（不复制第三方代码、-41或全局域名拦截）。新实证：mshow.cn 的1827→553六组ExtPidRule，一组NEVER及三false，五组ALWAYS/实时竞价、四组直连、两组预加载仍开启。仅新增精确响应jq，复用原生NEVER、三个false，保留非553、竞价ID、2351、2719、所有其他字段和原有V3。新独立默认开关 cainiao_splash_sdk_block，关即恢复V3；原有15开关、21 Rewrite、0 Script、3 MitM完全不变；新16/22/0/3。不动请求、Content-Type、缓存ID、频控或业务。
- 四份实包703请求，36 mshow成功响应，11配置/55组修改，795断言。本轮另离线确认精确show.cn+POST+nbnetflow-pit=553仅17请求（4次历史415），10个非目标GET保留；对比保留禁止记录、只保留缓存行、固定空列表，后者会丢真实动态控制，故不同时发布mock或频控实验。2351疲劳参数单位/客户端行为缺证。V4真机待测，不保证去闪白。
- 正式 `dpl_GaGuzbmJnux9aFwXMThmmd8JPQNW` READY；稳定订阅200，35线上文件逐一和期望字节一致、其余34不变。源码SHA256 aa0b777389a51e1d11b2c81b82bdaeb0ea761b6e8e5317e87b486e6112343489，Git blob 37e4160d682ec151d40a9f28b88bb038b2cb29ad；回滚V3 `dpl_4GwHRFJNcn23ey4H69Dr17ZPaykA` 或关闭新增开关。归档 development/snapshots/2026-12-24/cainiao-sdk-r4/。不触发Actions；未上传原HAR。

## 2026-12-24 12:45 菜鸟净化 V5 单变量
12:43用户反馈V4仍闪白。保留V4 SDK控制、原生forbid=true、原始缓存行、其他规则与开关，新增默认开启“开屏候选清空不补记录（实验V5）”。只取消V3对纯广告候选响应的合成禁止行，原有原生禁止行照旧，不伪造cache ID，不改请求、MitM、频控及正常业务。关闭新增开关精确恢复V4。
实包：09:36、09:57、11:18和12:12四包703请求、167断言。11:18 1421原始index5 6条广告，V4→1条合成禁止，V5→0条；index64原生cache+forbid仍2条且缓存内容一致。12:12的1422响应已经过V3改写，不能把记录来源误判为服务器原生；对其回放保持现有控制行。未断言真机闪白解决。V4源码备份previous.plugin；本次17开关/23 Rewrite/0 Script/3 MitM。未引入请求拦截或统一mock。若真机无改善，再单独评估精准即时响应（需保留动态控制的风险）或原生容器限制，频控单位无证不猜。
正式部署 dpl_FRe9qMWrCi4ioaxt836HqysJCHiW READY；35资源线上HTTP逐一对应字节一致，其余34不变。SHA256 b677c57b0b4ece2cc42c1caf5ad0216eb3e433fbd15a9d3f53ac8c9a4d0f2a13，Git blob ac5197a288644f80cb5a8ca054daae8a84939692。回滚 dpl_GaGuzbmJnux9aFwXMThmmd8JPQNW。测试、证据、回滚 development/snapshots/2026-12-24/cainiao-no-marker-r5/。无原始HAR上传，不触发Actions。

## 2026-12-24 12:56 菜鸟净化 V6 即时空响应单变量
12:53用户反馈V5仍闪白；1423_1798087925911.har（12:53上传，4,351,002字节，91请求，SHA256 098dcbe0ffa5fea15a4d925f9b3106d9e6057f37bce9f4f62d723daf73186102）确认两次1827配置全6组NEVER/false，553 POST index37/47/85耗时268/144/515ms、结果2/0/2，无实际广告，2个控制行仍有原生cache+forbid=true；GET 1028不属开屏。V5真实空响应已经生效。
V6新增默认开关“开屏即时空响应（实验V6）”；原生Rewrite response.body.mock，根据Loon官方 https://nsloon.app/docs/Rewrite/rewrite_v2/ 在请求上游前生成，精确URL、POST及大小写不敏感请求头nbnetflow-pit=553；仅总开屏、热启动及V6均开启命中。采用1423 index47真实空响应完整JSON封装和HTTP200、Cache-Control no-cache；不使用请求脚本、请求体或Content-Type修改，其他请求及原V5规则不变。无法取得上游动态缓存控制，这是可关闭的单变量诊断：关闭V6即时恢复V5。注意并不证明客户端白屏由网络等待引起，真机尚待反馈。若仍闪白且抓包确认mock即时返回，优先认定本地容器/渲染边界的可能性，避免继续无证猜测；必要时回滚实验。
五份实包794请求、20精确匹配（含历史4次415）、835断言；5个真实动态缓存控制响应将被本地静态空响应替代，风险明确记录；GET1028和其他坑位均不命中。验证原有jq不会再向空响应追加记录，18开关/24 Rewrite/0 Script/3 MitM。真机Loon引擎未实际执行，离线匹配及语法依据均有证，需用户验证。部署 dpl_HfvRmKvi5h21G27sEkBQpjstsaKy READY；35线上资源逐一HTTP字节核对、其余34不变。SHA256 bee0d0b90834ccc01e17db1c7d2516b68f06798d0d7ae6d6e7fcf9df7846fe2d，Git blob a2170845dcd8f9c73f560b6c3504c1598a0260f8。回滚 dpl_FRe9qMWrCi4ioaxt836HqysJCHiW，证据与代码 development/snapshots/2026-12-24/cainiao-instant-r6/。无原始HAR上传，无Actions触发。


## 2026-12-24 13:10 菜鸟 V6 真机初测成功 / 冻结版本
用户确认初测成功，Dot实读1424：120请求、553三次POST 41/15/33ms，均HTTP200且与V6真实空响应完全一致，415=0；长期稳定性待确认。保持V6（源码5e4a370f1a3132ee7f53507f81dd062fb1f3b693、正式部署dpl_HfvRmKvi5h21G27sEkBQpjstsaKy）无改动；关闭即时Mock独立开关恢复V5。动态缓存控制会被跳过，不宣称一定长期无影响。完整六轮排查、复用规范、真实脱敏证据见 development/case-studies/cainiao-hot-start-2026-12-24/README.md 与 device-1424.json。只归档，不部署、不继续优化、不触发Actions。


## 2026-12-24 13:20 虎扑热启动反向研究（只归档）
[专项案例](development/case-studies/hupu-hot-start-2026-12-24/README.md)：449实际历史请求、18个精确开屏999均为既有全局Mock，12月11日5–23ms，12月15日三次163–245ms但相同Mock；无法证明上游等待。待用户当前启用闪白与停用插件未改写两份HAR。虎扑正式/湿乎乎/菜鸟V6均未改动；未部署，无Actions。


## 2026-12-24 15:57 北京｜虎扑净化 0.2.2 正式转正
用户14:59确认圣诞大战开关恢复；15:46反馈偶尔轻微闪白，15:57明确批准测试版转正。直接采用14:54的0.2.2-warm-test（1283d4d…，blob 4d37ae010207771fa068c431017be85a0cb93d7b），只改名称、版本、日期、简介，所有功能配置逐行一致；原42开关、湿乎乎保护、两JS、三MitM保留，新增默认开启 splash_envelope_test，总43开关/51 Rewrite/2 Script/3 MitM。仅精确HTTPS POST getOther/v3 唯一pid=999换用既有备用空响应；关闭新增开关恢复0.2.0行为，其他广告位保持。继承13实包966请求、15680断言及57导航回归，不重复测试。此前4份新HAR对照（13:27–13:40，详见专项案例），偶尔极短闪白不能证实原生视图归因，不宣称完全消除；不继续试错。
正式订阅 https://loon-sunsun.vercel.app/hupu.plugin 不变；dpl_8wPt8pbMosj6VaSZLpD93C7Dohic READY，35/35线上HTTP200、34非目标资源逐字节一致（包括菜鸟V6/脚本/图标）。源码 c93cd8b40920d74c9b1ecafcecc6733344ee6c33，blob 50eb1abcb97074f65c07e399a46aff3a1994c085，SHA256 f3560c905ac51001eceaa1b662bc4d1afa15127a17410598ada6774edab48861。旧版单文件回滚 development/snapshots/2026-12-24/hupu-promote-1557/before/hupu.plugin；历史测试仍保存，设备关闭/移除独立测试，刷新原正式订阅，避免叠加。发布提交Actions 0次，未触发工作流；无需新HAR。完整证据 development/snapshots/2026-12-24/hupu-promote-1557/deployment.json。


- 微博20:12：官方组合标记但亮暗广告标题为空的投放漏判已修复，真机待反馈；未知无商业标记的普通帖保持不动。

## 2026-12-24 22:44 北京｜微信两版真机未生效，暂停研究
用户明确反馈两版均未去掉圈选组件。V1真实getainfo两次命中且ainfos为空仍显示；V2 76项离线通过但无真实/s HTML，原生快速阅读差分及加密链路限制仍待证，真机六项均未去掉；订阅精选未找到明文入口。状态「暂时停止研究，尚未找到有效净化入口」，不是永久无法净化。保留两版源码、证据及回滚，设备停用实验插件即可。新证据或新能力允许复查，其他广告不受限制。详见 development/case-studies/wechat-recap-2026-12-24/README.md；本次仅归档，不部署、不改插件、不触发Actions。

## 2026-12-25 05:24 北京｜腾讯视频独立移植 R2
05:19 上传1437原始HAR（69,948,390字节，593请求）证明R1核心下载273次状态0且空正文，非原方案本身失效。现有完整本地兼容移植实包回放274次、18次改写、0异常，5份信息流响应的 AdResponseInfo 清除；开屏请求命中。用户明确授权将无外部依赖版接入原测试订阅。R2线上 READY `dpl_67gR7b3gCfHh8Zf6mjGpdL1QEcis`，原地址不变，脚本及配置HTTP200全文一致，40资源的38非目标UID不变，5脚本入口使用自有域名带R2版本参数，无运行时下载/缓存加载器；真机效果待确认。旧根目录JS是R1历史加载器，不得误作R2发布；完整R2个人备份和部署SHA见 [R2证据](development/tests/txvideo-zen-retest-20261225/r2-evidence.json)。保留原作者署名，不将完整第三方来源代码再复制到公开GitHub。旧版单插件回滚/停用，不启用旧腾讯视频插件。

## 2026-12-25 05:29｜腾讯视频 R2 初测通过、自研差距已复盘
用户报告暂时生效。旧 V1–V3 与 R2 同一1437实包对照：旧各5/124、5份AdResponseInfo均残留，R2 9/124响应、2/124请求、6/24 JCE、1配置改写，共18/274，0异常；旧V4素材规则0命中。完整[技术复盘及可复用测试工具](development/case-studies/txvideo-self-vs-zen-2026-12-25/README.md)。当前R2不修改，等待用户更换APP版本后独立抓包开发；不照搬旧协议，不保证全部广告均已去除。

## 2026-12-25 10:54 北京｜腾讯视频独立自研 V1（新版实包）
- 用户更换腾讯视频版本，报告第三方原方案实际失效，要求不完全复用。原始 HAR 1445，10:53:53上传，84,996,182字节、1,025请求、抓取10:40:03–10:41:01；仅私有原件读取，公开仓仅结构、汇总与自研代码，不上传个人数据或原始媒体。
- 从本次数据独立推导 5 条精确 Protobuf 路径、JCE 129278 真实广告列表及 129513 原生开屏配置。保留原生空广告状态及非目标字段，未知格式透传，不改请求、会员、授权或播放资源。
- 1025条实包逐条回放：22响应精准变换、32信息流/详情广告组件移除、16非空广告扩展恢复为原生空结构、4条真实播放广告移除且保留6空广告状态、4份开屏配置修改；387开关检查及22幂等回归，通过独立协议重解码；76影音请求逐字节不改。真机未验证（包括本地缓存、播放器等待及暂停广告），APP版本号未从样本可靠提取。
- 独立测试订阅 https://loon-sunsun.vercel.app/txvideo-independent-v1.plugin；原R2/画质及其余42个资源UID不动，新部署 dpl_GnRqWa9xZMQM9jXmezUpeu41HyzL READY，44资源树核验，脚本/插件稳定域名HTTP200全文一致。关闭旧腾讯净化（含其他第三方插件）及新插件对照，不叠加，异常停用V1回滚旧部署无需覆盖。官方图标未取到验证URL，不冒用。无新MitM外的远端调用。详见 [本次档案](https://github.com/zjsunsun1-eng/loon-/blob/main/development/case-studies/txvideo-independent-2026-12-25/README.md)。
