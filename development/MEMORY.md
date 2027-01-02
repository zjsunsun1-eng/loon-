# Loon 永久开发档案

初建：2026-12-12（北京时间）。基线：[7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e](https://github.com/zjsunsun1-eng/loon-/commit/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e)。档案不参与插件运行。

证据等级：A＝本次直接读取的源码、提交、脱敏抓包结构或部署元数据；B＝用户明确真机反馈/原聊天可见记录；C＝恢复的历史摘要或此前助手结论，待原始证据复核；H＝假设；缺失＝没有足够记录。部署成功不等于真机成功。

## 长期记忆与技术经验
- B（2026-12-19）：所有 Loon 插件先读 [开发规范](AGENTS.md)、[交接](HANDOFF.md)、[进度](PROGRESS.md)、本文件、目标插件档案与最新源码；继承成功功能和各开关默认值，避免无证据复试。每阶段及时同步并从 GitHub 回读，保持正式订阅和其他插件不变，原始 HAR 或敏感数据不得写入公开仓库。
- B：旧置顶长聊天保留，新专用聊天继续维护；用户最重视 Loon 长期经验，不再以 IPA 修改为主。记忆不能保证完整，所以以此仓库和实际代码为依据。
- B：游民星空先本地 JS 后远程合并；右侧游戏刷新正常是重要回归指标。早期中文本地脚本路径显示空白，后远程 JS 解决方向；确切早期版本缺失。普通规则不能彻底净化时主动使用 JS。
- A/B：虎扑视频频道突破：HAR 1207/1208 的 topNavVersion=1646、navs 空；1209 使用请求 JS 改为0，返回38项；1210 观察正常顺序、互换顺序与37项隐藏视频，用户确认两开关成功。不要将空增量误认为客户端写死；精准删除 videofeed，保留播放。用户指定默认互换热榜/视频，隐藏默认关。
- B：虎扑专区 logo 清空、team_link/link 清空、adminApplicable=0 + adminList=[] + title 清空，足球话题/曼城专区成功。单独关闭申请会变查看版主，补空 adminList 后版规等入口同时消失。搜索提示 result.list=[] 真机成功。
- A/B：虎扑双会员卡片失败：关闭全局开关、删除、null、{}、组合、清缓存、isShow=false、删除+全局开关均未达到隐藏。文案可变，容器仍存在。IPA 中原生类名字符串确实见于此前工具输出；调用关系及 isAvailable 强制赋值是此前分析结论（C，未留反汇编证据）。不可当作已证明永久无解；当前 Loon 方案无有效控制字段，原生视图若不依赖网络则网络代理不能直接隐藏。11:24 删除正式版无效开关，勿反复测试。
- B/C：虎扑图片大小：六轮独立试验，宽高/比例/HTML CSS 不能可靠缩小原生布局；CDN resize 只降低清晰度，恢复原分辨率。未发现可靠字号字段。开屏闪白实验保留结构正确的快速空响应，用户反馈后期正常，因果未证明。
- A/B：直播吧最新资讯大图缩成右侧小图，JS 仅对 model=news、show_type=1、bigimg 和有效 thumbnail 的列表项删除 show_type/bigimg/img_ratio。保留标题、小图和文章元数据。曾回滚第三方合并，不能把所有广告规则整包导入。
- A：印象笔记 Thrift 二进制按 RPC 名、版本标识、字段类型、序列号严格匹配；成功空列表保留协议头及 stop，不重写笔记/同步/账号。红点仍标试验。
- A：小黑盒游戏库以 type=title 切换栏目，连带处理 space 避免空隙；独立栏目开关，offset>=3 单独处理更多；未知结构放行。不要把 iPhone 外屏 IPA 适配问题当 Loon 已解决。
- B/C：倒数日绿色数字有时关闭插件也消失，点击新消息进入 iCity 收件箱后消失；可能未读状态，不能简单阻断二进制同步。等待再次出现未读时不要先点，抓包对照。
- B/C：B站漫画 blockAds 通用插件曾造成购买弹窗异常，去掉冲突规则的镜像恢复；资源异常后重更新消失，原因未定。横幅独立测试待确认；不触及会员权限、付费及漫画加密。

## Loon 版本兼容
A：当前仓库多数正式源码标记 #!loon_version=3.5.4(1028)，原生 response.json.jq 顺序匹配规则已使用。2026-12-11 多次 baseline 提交可查。B：用户 3.5.3 下部分 3.5.4 规则不生效。不要将新特性自动视为去广告能力无限；新增语法先查官方文档和实际版本，再验证。

## 参考作者与待恢复
- C：fmz200/wool_scripts blockAds、kelee Lpx/iWallBiZhi_remove_ads 与 BiliComic_remove_ads、xingjiu29/txvideo、aoomee/Loon-Adblock WeiboPure、Hey-sayiwanna 淘宝闪购 v20 曾作为学习对象。具体借鉴代码/许可、提交、测试未完整恢复。不得未经许可整包搬运；优先独立实现，记录来源、许可证及必要署名。可回看这些公开项目，未经重新核验不宣称已掌握最新源码。
- C：直播吧开屏曾参考其他作者解决白屏闪；具体作者及精确规则差异缺失。
- C：此前助手曾报告8款3.5.4优化及漫画大幅精简；不能当作全部真机验证，现有源码和实际反馈优先。
- 缺失：旧聊天全部逐轮 HAR、早期脚本、精确失败原因、其他未入库插件、淘宝/淘宝闪购上线地址。后续找到原始来源再追加，不凭空填补。

## 跨环境操作补记
- Loon 3.5.4 是用户指定的维护基准；启用真实运行前应核对插件头的最低构建号及所用功能。旧版本资料只作为回溯证据。
- 导航增量返回空列表时，先检查客户端已持有的版本号和完整请求，确认拿到条目后才做精准筛选；请求改写和响应筛选分开验证。类似输入也必须以当次抓包结构为准。
- 分开验证数据被改写、界面有变化、功能完整通过。虎扑会员第六轮是可重复的反例：两个对象的 isShow=false 已在抓包里出现，原生卡片仍占位。
- 闪购信息栏慢、倒数日数字时隐时现均需要受控对照。先量请求数量、响应时长、脚本耗时和缓存差别，再判断原因。
- 新聊天主动读取最新交接索引；长期记录以仓库为准。用户收到最后确认前，将真机反馈、路径和验证状态更新到对应档案。

- 2026-12-13 抖音：用户多次抓包报错且业务请求缺失，Loon [General] disable-udp-ports = 443 后播放正常、1236捕获306条。优先排查QUIC/HTTP3及TCP回退；全局设置可能影响不支持回退的应用，异常时撤销。抖音POST请求体还可能为Zstandard压缩，不能仅按JSON解析；具体见 douyin.md。


## 2026-12-19 06:49 北京｜Loon 订阅交付统一使用 Vercel

- 按用户重申，发给用户导入 Loon 的链接，无论测试版还是正式版，一律发可公开下载且已回读验证的 Vercel 地址，不发 GitHub Raw 充当订阅；GitHub 继续保留源码、测试、变更档案和回滚依据。
- 开工先看对应插件的历史档案和上一版线上地址；现有正式订阅原址不变。实验用独立路径或已隔离的测试项目，核对插件及其脚本 URL 的 HTTP 200 和全文，不影响其他插件。Vercel 未就绪或额度不足就说明，不擅自换 GitHub 订阅。
- 仅适用于 Loon 插件，不恢复 GPT Translate 的 Vercel 部署。此条为文档更新，不触发部署。


- 2026-12-19 微博：HAR1358 三个详情请求均有既有去热搜正文 Rewrite、script=[]，广告仍留。Loon 官方文档确认 Response Body Rewrite 命中会禁用 Response Script；不能片面依据离线JS回放判断真实执行。先比较 HAR 的 _loon.rewrite、_loon.script、_loonOriginal 与改写后响应，必要时改用可按序叠加的原生 jq Rewrite。V3本地两种执行顺序回放一致，尚待真机；详见 [微博档案](plugins/weibo-detail-ad.md)。


## 2026-12-19 · Dot 的 Loon 专项经验校准
- 用户要求优先让 Dot 在 Loon 插件开发中继承现有经验。项目执行手册：[LOON_DOT_PLAYBOOK.md](LOON_DOT_PLAYBOOK.md)，快速诊断表：[DIAGNOSTICS.md](DIAGNOSTICS.md)。这是流程、知识库与离线测试校准，不是模型微调。
- 必学关键案例：微博响应 Rewrite/Response Script 冲突（先证实脚本是否执行）；直播吧群推广必须多字段组合识别（live_pid=-9 不足以判广告）；虎扑湿乎乎 topic_id=177 的列表放行与 cardType=30/31 标签过滤是两个不同问题；腾讯视频净化已被用户要求删除，不得恢复；虎扑会员卡片/原生排序栏失败方案不可无证据重试。
- Dot 校准完成标准：离线案例分析有原档案/源码证据、正负例测试和限制说明；诊断工具有可复现测试；结果经独立核验。不得仅凭“已读取/已训练”宣称通过。

## 2026-12-19｜专项校准第一轮：离线通过
已用固定 Git 快照做 [五案和离线回归](calibration/README.md)。经验：明确空日志不等于没采集日志；正常 -9 不可泛删；列表放行和标签过滤要分别验证；界面没变化且数据已改到时不继续猜字段。

## 2026-12-20 09:44 北京｜虎扑新闻底部足球球队卡片
- 真机截图确认漏网。[诊断与回归档](plugins/hupu-team-cards-2026-12-20.md)：现网只过滤既有 23/30/31；同一新闻公开网页详情显示独立的球队卡 `cardType=24`。本次只在既有 refactor 响应与 article_tags 开关下按球队卡结构过滤，不基于标题/球队名单。六篇公开页面字段回放与合成回归通过；无对应 App HAR，待真机。部署状态另记录。


- 微博「我」页：同一响应只执行一条 Loon Response Script，不能叠加第二条或 Body Rewrite；旧星号脚本族遇缺失 `itemId` 会因 `.match` 失败。独立候选只接管精确路径，关闭后原规则可继续命中；原始 HAR 可在私库做隔离回放，不复制原文。

- 2026-12-21 05:03 北京：微博「我」页独立测试加「隐藏快捷入口、最近看过的人和任务区」开关，默认关，须先开原测试开关。原始 HAR 完整样本 5→2，保留本人区块和管理项；三份增量原样，新开关关闭时四份均与上一版逐字节一致。公开订阅和 JS 已回读；真机待验。回滚只关新增开关。

- 2026-12-21 北京 05:11：微博「我」页兼容测试新增「隐藏『更多功能』」开关，默认开启；原总开关、其他开关与正式规则不变。新实包确认独立 `100505_-_manage` 横条，只删该条；资料、统计和导航不动。真机显示待验；关闭单独开关即可回滚。

- 2026-12-21 05:39 北京：微博评论「查看我的铁粉关系」独立兼容测试，默认开启；最新原始 HAR 三份实包各去 1 条，旧评论广告规则行为对照通过。其他订阅不变，真机待验。

- 2026-12-21 05:43 北京：微博「我」页测试订阅按直播吧净化同款 `#!date` 与 `#!author=The Last of Us` 展示版本日期及署名。仅改插件头，脚本、现有开关、订阅 URL 与其他 24 个文件不变。线上 dpl_7TW8ezjSbm8nexLP98jogQKH8euv READY；该文件 UID `246530a8ef5a2923934b0fd32161d337550b6bb7`，可只恢复上一部署 dpl_7uWNBvdrCdQJuYJTQKowemHXWQD5 的单个插件文件。

- 2026-12-21 05:50 北京：按用户确认，同一 App 后续直接在现有使用的订阅内加独立默认开关，保留原址与按文件回滚，不要求用户重复导入。铁粉横条合入现有微博「我」页订阅；仅更改该 .plugin，旧三个开关、原个人页脚本、铁粉脚本及其他 24 个线上文件未变。旧独立铁粉测试 URL 保留作回滚/留档，不再要求使用；若已启用可关闭独立版，避免重复。

- 2026-12-21 05:55 北京：应用户要求，将微博「我」页、铁粉横条和微博详情功能合为「微博净化」，仍沿用用户已有 Vercel 订阅地址。两个详情开关、两个回复脚本和两个详情 Rewrite 完整继承，其他 24 个线上文件不改。旧详情和独立铁粉订阅保留作回滚/旧安装兼容，更新后如已同时启用可分别关闭，避免重复。今后自维护插件采用「App 名＋净化」命名；同一 App 用现有订阅增加独立开关，不为小功能拆新订阅。

## 2026-12-21 06:01 北京｜微博净化 05:55 版补档（不部署）

微博净化可由 [微博净化接手与回滚](snapshots/2026-12-21/weibo-cleanup-0555/README.md) 接手。分清旧真机截图、最新合并版 HTTP 回读及是否实际命中。优先单订阅+独立开关；保留原作者显示、订阅 URL、上线字节快照和单文件回滚。

## 2026-12-22 04:44 北京｜微博净化评论文字与二级广告

04:36 版回放通过但 04:42 用户真机反馈广告仍在、评论不能正常使用（具体客户端机制尚未确认）；已回滚上一正常05:55正式版本，废弃删除提示组件和二级回复同路由 JS 的做法。抓包确认二级回复已存在正文 jq 和旧脚本记录；旧 jq 会补加 ad_from_comment，因此该字段不能用作必要条件。
- 用户明确只去掉拉黑提示字，不整行删除组件；评论发送和浏览优先。扫码截图/抓包证明真实 UI 问题，不以离线通过冒充真机。原生 jq 优先处理已经被其他正文 Rewrite 接管的二级回复。[04:44 最新接手与回滚快照](snapshots/2026-12-22/weibo-cleanup-0444/README.md)

## 2026-12-22 04:52 北京｜微博净化独立荐读卡片

用户再明确30天提示是评论125下、排序上方的字，不是删除评论组件或按钮；04:53说明提示已去掉。勿再次删除整组件或评论列表；本次只修荐读，用户发送评论能力独立验收。[04:52 当前接手与回滚](snapshots/2026-12-22/weibo-cleanup-0452/README.md)

## 2026-12-22 05:01 北京｜移除拉黑提示空条

用户真机已确认 04:52 的荐读消失且右侧评论按钮能发评论；04:59 反馈拉黑提示文字清空后，带 × 的整条仍占空间。05:01 改成仅删除严格匹配的 `detail/comment_header_tip`（类型值 0/0＋原警告文字序列），不删除按热度、正常评论、入口或其它空白组件。沿用 `weibo_block_tip` 默认开启；使用新版本化脚本路径，04:52 的旧脚本字节保留。匹配旧真实原始/改写后 9 份主评论响应、72 个开关组合，去掉两个警告（原始/改写后共四次），其它字段和所有正常行均与基线旧逻辑一致。节点格式未知则不扩展。真机待确认新版本空占位消失及评论发送。

单一 Vercel 原订阅不变，源码 08bd4a8ce42b7116aed06db5b98d5c24cf786e51，生产 dpl_HfWFk9tftLvHfk62RDRjT7AUTVhj，回滚 dpl_GR49BWmYL1epBYEhMPUmCfZUiMpY 或只恢复 04:52 主订阅，旧 JS 一直保留。27 个文件，25 个旧文件完全不变，仅主插件变化并新增脚本。 正式 HTTP 回读 28/28，两个目标正文与源码逐字节一致。实包回放运行 50897877858（157110515072），发布回读 50898040907（157111041955）。

## 2026-12-22 07:05 北京｜帖子标签与罗伯特总结

维持原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin。新增四个独立且默认开启的实验开关：帖子下方热搜讨论、热文指数（含爆文）以及作者橱窗；评论列表中的罗伯特总结卡片。三个标签只在首页、详情和详情转发的指定帖子数据对象中删除已证实的 tag_struct 元素。罗伯特只删除评论响应 items 中 title、类型、scheme、opinions 均吻合的 card/236，继续使用原评论脚本路径的运行方式，改用独立新版本化脚本。保留原广告、荐读、拉黑提示、铁粉逻辑和其它开关；不改评论提交或正常评论。未匹配的格式保留。

277 条真实抓包请求；20 份首页/详情/转发原始或改写后响应 × 7 种非空标签组合，140 次通过；16 份主评论原始或改写后响应 × 16 开关组合，256 次通过。分别在现行/原始响应命中热搜 1/1、热文指数 1/3、作者橱窗 1/1、罗伯特总结 2/2；同一抓包的原始/改写不是不同页面。正常内容、互动、数组顺序、非目标字段及大整数回归；VM执行与实包回放不是 Loon 真机。二级回复规则未改。热搜实包命中详情转发，首页的同形标签按同一严格判据，未在本包证实首页热搜实显。

源提交 `ddfcbde1f9fd10c409bd789f5a7f3d5e50b509ad`。Vercel `dpl_BTMHjtcsA3XQzFZT9aCNiFnqfPet` READY，原域名 28 个公开资源 HTTP 200，26 个旧非目标资源逐字节不变；主订阅、新脚本及三个带版本参数脚本请求按预期比对。官方图标 HTTP 200，最低 Loon 3.5.4(1028) 不变。手机上待刷新后验证四类 UI 和评论入口，不标为真机通过。回滚：独立关闭对应新增开关，或用 05:01 冻结主插件，仅恢复微博文件；整站若无更新才可回到 `dpl_HfWFk9tftLvHfk62RDRjT7AUTVhj`。

[实测与回滚快照](snapshots/2026-12-22/weibo-cleanup-0705/README.md)

## 2026-12-22 07:16 北京｜铁粉横栏、相关推荐、快捷评论框及商业评论

原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 不变。07:05 四项已获用户真机确认；保留全部旧逻辑。新加四个默认开启且可独立关闭的开关：详情铁粉参与互动横栏、详情相关推荐作者卡、首页两种快捷评论框、明确带商业标记的博主购买评论。铁粉只识别详情卡片 227 + 按钮“评论”及两个精确 guide 字段；相关推荐只处理有对应标题和结构的 143/10 作者分组；首页只关闭 feed/status 两种 comment_guide，不修改已有评论按钮、底部互动或正文。

图 3 的目标是普通布局的博主回复，但数据有 commercial_id=1 并附 url_type=39、origin_object_type=adFeedTextLink 的“官方购买链接”。匹配作者、两个商业信号及已证实际跳转类型才隐藏主评论卡，不按第几条、是否置顶或仅有链接区分；未核到置顶标记。实包只有一条满足，另一条有同名购买链接但无商业标记，正常保留。子回复、发送接口和上一版脚本文件都不改。

实包共 386 请求。16 份首页/详情相关响应中 22 个单规则与 6 个组合顺序通过；9 份主评论 × 32 开关组合通过 288 次，VM 走 Loon 入口、反例和幂等另查。目标链实包有 Script、无覆盖它的 Rewrite；正常评论、Loon 入口、大整数字段与原语义回归。原始和改写副本各自统计，不当不同帖子。07:16 仍待真机使用反馈。

源 `fee52e068085af62f10b5383d4b06806f8256218`，部署 `dpl_ARWWT3k6fUkpMGfVsWFQBcUdGfS8` READY；同域29个资源实际读取 HTTP200，比对27个旧非目标资源不变；三个带版本缓存参数脚本核对一致，官方图标 200；只改主订阅并新增专用脚本。仅回滚微博文件，或分别关闭开关；目标前一全站部署 `dpl_BTMHjtcsA3XQzFZT9aCNiFnqfPet` 仅在其他应用未再发布时才使用。

[实包与回滚快照](snapshots/2026-12-22/weibo-cleanup-0716/README.md)

## 2026-12-22 07:50 北京｜补齐微博相关推荐和评论变体

原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 不变。继续原开关，不加新开关：① 详情“相关推荐”下的原生作者卡照旧，新增严格匹配内外均标广告的 Card10 WBox 作者组；② 首页的 `comment_guide` 增加“这里在等你的评论哦”文案，普通发评按钮仍不触及；③ 商业评论保留 07:16 判据，并额外仅在博主主评论**整条仅为该广告短链**、具有同一 `adFeedTextLink`/类型39/微博购物跳转、并有同一个博主的明确店铺回复时隐藏该条。缺失商业证据时不凭链接、排名、文案或所谓置顶删除。本轮目标不是下面另一整条首页荐读。

240 请求新实包与 386 请求旧实包；22 次首页/详情改写对比，16 份真实主评论响应×32 开关组合共 512 次，精确新增命中一条广告评论；包含普通讨论追加文字、无博主店铺回复、非广告链接及非博主反例。抓包原始/改写为同一次网络交换副本。手机实测仍待确认；07:16 实包的旧条件在回放保留。

源码 `ec09f418e4a870fc2bc4bf10c3636d0d140378ec`，生产 `dpl_65CEimvZYUnKQdEc6zTyjDFjFynX` READY；原地址 30 个资源均 HTTP 200、28 个旧非目标资源逐字节不变；主插件、新脚本、带版本的三个脚本入口均回读。图标 HTTP200，最低 Loon 3.5.4(1028) 不变。旧版 `dpl_ARWWT3k6fUkpMGfVsWFQBcUdGfS8`；仅回滚微博主文件或关闭对应开关，其他插件发布后不得回滚整站。

[实包与回滚快照](snapshots/2026-12-22/weibo-cleanup-0750/README.md)

## 2026-12-22 08:02 北京｜微博首页品牌推荐广告

新增独立默认开启 `weibo_feed_brand_ad`，只过滤推荐流已确认的品牌广告卡。真实抓包 4 份路由响应回放、12 个合成反例通过；原订阅线上 30 份资源已回读，29 份不变。手机效果待确认。[详情和回滚](snapshots/2026-12-22/weibo-cleanup-0802/README.md)

## 2026-12-22 08:12 北京｜补齐首页品牌广告变体

08:08 上传的真实抓包含两次 Apple 广告响应。现沿用原开关，补一种有明确平台标记的广告结构，不按广告主或文案拦截。联通回归通过，未匹配的普通内容验证不变；地点标签未在本包复现，未改。30 个线上资源已回读，29 个非目标文件不变，手机真机待验。

[回放和回滚快照](snapshots/2026-12-22/weibo-cleanup-0812/README.md)

## 2026-12-22 08:18 北京｜过滤首页「荐读」广告卡

新增独立默认开启的 `weibo_feed_rec`，只隐藏首页推荐流内有平台双主题「荐读」标题及商业标记的整张卡。普通推荐、视频、评论入口、二级评论荐读开关、Apple/联通广告规则不变；地点标签未涉。08:12 上传的新实包与三份旧实包复测；手机验证待确认。

[回放和回滚快照](snapshots/2026-12-22/weibo-cleanup-0818/README.md)

## 2026-12-22 08:27 北京｜补齐首页显式标记的图文广告

08:22 上传的包内，目标卡在首页 API 的原始与当前两份正文均存在。它不是仅本地缓存：现行分支要求品牌来源或 `page_info`，该卡两者均未满足，双主题标题实际为「广告」而非「荐读」。

[测试与回滚](snapshots/2026-12-22/weibo-cleanup-0827/README.md)

## 2026-12-23 06:16 北京｜奇游加速器净化初版（候选待生产回读）
5个默认开关，06:08实际HAR 166交换，602实包断言/672合成通过；保护登录、会员、加速及游戏数据。热游推荐与热门榜共用接口、常用工具本地客服待真机。详情、回滚、源码见 [奇游加速器净化](plugins/qiyou.md)。


## 2026-12-23 06:50 北京｜虎扑圣诞大战活动栏目
06:47 HAR 140交换/49虎扑JSON，导航完整响应38项，精确 gamexmas/圣诞大战整项删除后37，余项不变。独立默认开关 `home_christmas_tab`，旧40开关、49规则、JS、MITM不变；66组合及反例通过，真机待验。[复验与回滚](snapshots/2026-12-23/hupu-christmas-0650/README.md)。


## 2026-12-23 06:59 北京｜虎扑兼容测试版转正
用户确认昨日测试体验尚可并授权；完整合并42开关、50原Rewrite、2脚本，今日圣诞大战保留，独立推荐r3字节不变。见 [转正与回滚](snapshots/2026-12-23/hupu-promote-0659/README.md)，合并版真机待验。


## 2026-12-23 07:24 北京｜虎扑双会员整排再核（8.2.78）
- 用户新截图要求去红单会员/虎扑会员整个原生卡排；读取 07:22:28 实际 HAR，416交换/374虎扑/73 JSON。4份个人中心 lego/data GET200 都是 mine page 且 cards=[]，两张会员卡仍在截图；4份 bplapi/user/v1/more 返回 vipInfo/redVipInfo 形状同8.2.77；仅 redVipInfo 多业务标识字段（不记录值），无明确布局显示控制字段。themis/ab 只命中既有 vipswitch_ios/vipswitch_v38。会员页面 /api/vip/red/member/center/status 与 /api/vip/userInfo 等属于独立会员详情/商品配置，showSubscriptionEntry 非主页面整排行为证据，绝不改变订阅、SKU、身份或权益。
- 旧七轮删除/null/空对象/全局开关/isShow=false未能隐藏整排。本次没有新的可证实主页面容器控制字段；判断原生布局很可能由本地创建，但未反编译/真机新规则，不能声称已证明永远无解。不重复旧方案，不改正式0.2.0、MitM、账号、客户端、Vercel；保留全部原有功能。仅脱敏结构汇总，原HAR、账户及其他私密值不提交。此次私有收件1个短Linux任务成功，不触发GPT Translate。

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

## 2026-12-24 22:44 北京｜微信两版真机未生效，暂停研究
用户明确反馈两版均未去掉圈选组件。V1真实getainfo两次命中且ainfos为空仍显示；V2 76项离线通过但无真实/s HTML，原生快速阅读差分及加密链路限制仍待证，真机六项均未去掉；订阅精选未找到明文入口。状态「暂时停止研究，尚未找到有效净化入口」，不是永久无法净化。保留两版源码、证据及回滚，设备停用实验插件即可。新证据或新能力允许复查，其他广告不受限制。详见 development/case-studies/wechat-recap-2026-12-24/README.md；本次仅归档，不部署、不改插件、不触发Actions。

## 2026-12-25 19:48 北京｜虎扑净化 0.2.3 轮换活动频道
Google 云盘原始 HAR 1463_1798199016918.har 实际读取 12,209,905 bytes、324 请求、19:43:39.913–19:43:51.329；导航 GET 8.2.81 HTTP200、topNavVersion=0、navVersion=1712、38项。年度报告 en=2026/navId=78/type=H5，旧圣诞大战 en=gamexmas/navId=77/type=H5。保留原默认开关 home_christmas_tab，显示标签改为隐藏首页轮换活动栏目。按两个已证稳定ID+类型识别，不依赖中文文案；后续候选只在 fifa 与 aiai 的已证相邻位置、唯一命中、H5、usePic/isFollow=true、活动图标/属性及虎扑自身活动跳转结构共同满足时移除，歧义放行。普通频道、其他H5、原有43开关默认值、51 Rewrite、2 Script、3 MitM、湿乎乎及热启动规则完整保留。原始真实响应38→37其余字段逐字节等价（JSON结构比较）；旧实证脱敏38→37；未来槽位/反例/视频隐藏与互换56项断言通过。未进行Loon引擎或手机真机验证。原始HAR不上传。
Vercel dpl_4oZ8XJXy335cHzdFfYim5EBpRncL READY，https://loon-sunsun.vercel.app/hupu.plugin 原订阅不变，58 HTTP200，57非目标资源 UID及正文哈希不变；插件 SHA256 3b1f9650f12b3d6de86402ee9c6071ebb5f2d6286025312f56fff8d25656101a，回滚基线 dpl_rkPW7BzaB3Rj5HsC26QT4Qe4Gtmw。关闭原开关或仅恢复本插件旧版，不整体回滚其他插件。完整归档 development/snapshots/2026-12-25/hupu-activity-1948/README.md。

## 2026-12-26 04:30 北京｜IT之家净化红包横幅补漏
04:27:13 用户私有抓包，75请求、appver955；napi.ithome.com/api/topmenu/getfeeds 的 data.list 21项，目标为 feedType=10004、feedContent.itemType=1、已证实支付宝 YYYY-zfb/banner.html 路径。扩展既有 removeHongbao 默认开启，不新增开关/MitM/脚本，旧10023红包规则保留，非目标20项原样。真实 jq 16组开关+16幂等、16合成边界通过，Loon真机待验证。正式 Vercel dpl_J6mj5ZnoDJkaHZgNkqK5nvZwSMQm READY，原订阅 HTTP200，58资源逐一SHA1回读、57非目标不变；目标SHA256 95a355340cd0d32bfe49a9edecdecbecaf31487d800d9c79d5b5e4916079b8c5，旧部署 dpl_4oZ8XJXy335cHzdFfYim5EBpRncL。回滚单文件或暂关红包开关，不整体回滚其他插件。[脱敏证据、测试和回滚](snapshots/2026-12-26/ithome-hongbao-0430/README.md)。


## 2026-12-27 10:50 北京｜微博正文相关推荐横幅与缩图失败归档
用户10:47确认1/4档真机无变化；撤销2/3、1/2、1/4尺寸元数据尝试，恢复10:02正常净化基线；没有证明Loon能控制原生单图视图宽度，后续有新的显示字段/布局证据才研究，不盲改原图分辨率。10:46:42上传1482 HAR（79请求，6,907,953字节，SHA256 bdcd49979025d28ccfcd6e64ca6066cf81d1f103ec09ceccc6669be7ed67f7a4）第20项零基 /2/statuses/container_detail 原始及改写均残留相关推荐广告group/vertical。已有规则只处理带is_ad_card/promotion的222/236及作者推荐组，漏掉原生card22。新判据为广告关闭图标、feedback removeSection且153动作、双子卡143/22、card_ad_style=1、auto_flow=1、两个 actionlog type 同属活动、真实图片项scheme一致；不依赖文案或具体活动type，不删除正常相关推荐。旧detail_ad开关保持；原32开关、2脚本、1 MitM不变。三次抓包30份原始/改写详情，2个同目标整组精准移除、28不变，18保护、2轮换、3异常、30幂等；线上部署dpl_E5n3ZrbDWMJMRoiXquFozEWYZ8L1 READY，60/60文件回读，59非目标不变，SHA256 da3342e136b8d9a83a4caa79e5242eb8279582b52edb56bb799b71638b9337c7。真机广告效果待验。当前IPA之前仅局部资源与我页模板实读，用户10:50要求全模块反向审计；另行标注待做，不能把先前局部结论当全覆盖。 [实证源码](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-banner-1050)。


## 2026-12-27 11:08 北京｜微博IPA全模块反向覆盖审计与开屏补齐
按用户要求重取完整原IPA，分卷合并后331,474,969字节，SHA256与09:28原件一致（df57245c12b8b86e26085132ae483955622bd010d8a85715ed8278de53acf570）。全ZIP10734条CRC、10436文件分类，1196相关资源、71嵌套包、33个Wbox manifest及可读代码、18个原生头/未加密区域实际扫描；17个加密二进制与1个加密子成员不解密。原版资源与完整矩阵已存私有iOS档案[接手入口](https://github.com/zjsunsun1-eng/iOS-App-deb/blob/main/Records/Weibo/2026-12-27-IPA全模块反向审计/README.md)。新增开屏独立默认开关 weibo_boot_realtime_ad，仅POST bootrealtime.uve.weibo.com/v3/ad/realtime返回200{}，与今日三份实包既有改写结果一致（1480#164、1481#131、1482#78，原服务器响应不可得，不宣称真机验证）。378非目标请求+4边界不命中。保留32旧开关，新增1精确MitM主机，不泛化。正式 dpl_Dks9JjMk1WBu5RMevKJcqbvYYxkQ READY，60项线上字节核验、59非目标不变，SHA256 feaf20c1ec796e0c23eee5bf88518569a7f52dd4e5b2070c8ca1281e5c75cb73。
发现页弹窗 e2tymx47d6、互动开屏 a7hyx4xtgc、发现广告窗口 vortj0z422、悬浮广告 mqaxh72dt4 为明确静态广告模块但本轮三份HAR未捕获，不将模块ID冒充HTTP路由，不笼统删通用Wbox；9dstukzrq3 已在3份真实评论原始中出现且改写后均消失，既有规则覆盖。正文card22 10:50已修。作者榜单v_plus_darwin八项仅非商业标签候选、stock正常股票链接保留。图片：1482#20真实large960×1490→240×373但用户确认界面无变化，photo/info三条全{}，IPA本地timelineConfig与ng7mmtmgv1设置原生门控证实，不再盲改。用户11:08截图通用设置无微博样式与浏览设置，图片清晰度不是布局；不修改IPA。待真机与新证据。[源码及回读](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-ipa-audit-1108)。


## 2026-12-27 11:17 北京｜四个静态广告Wbox模块测试开关
用户11:11明确授权，沿用微博正式订阅，新增4个默认开启且独立可关闭、带「测试」前缀的开关：测试｜隐藏发现页广告弹窗 e2tymx47d6 (pages/discoverdialog/discoverdialog)；测试｜隐藏发现页广告窗口 vortj0z422 (pages/cny/cny, pages/discoverwindow/discoverwindow)；测试｜隐藏全局悬浮广告横幅 mqaxh72dt4 (pages/banner/banner)；测试｜隐藏互动开屏广告 a7hyx4xtgc (pages/index/index)。只对精确ID及已证实页面路径、明确广告容器或Wbox模块进行清理；不封通用Wbox、正常正文、评论、视频、发现页或其他业务。仅现有api.weibo.cn的限定UI端点，未增加MitM；不修改IPA。三份原始/改写HAR（1480 09:33、1481 10:34、1482 10:46）55条相关请求93份JSON响应保持不变，326其他请求不进入；离线16开关组合、16幂等、29正例、44保护反例通过。四ID未在实包出现，正例为模拟，未取得真机触发/效果证据；如异常逐个关闭。线上dpl_AYJUtRgdZr3HU3vNu257QG9nWeXp READY，60/60线上字节校验，59非目标未变；SHA256 0890bad1bd3b5ed3116e901ffb2500de58e872a2a0de387bd30a7259a588b9e1，回滚dpl_Dks9JjMk1WBu5RMevKJcqbvYYxkQ。 [测试及交接](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-static-ad-test-1117)。


## 2026-12-27 11:25 北京｜微博四测试开关真机失败回滚及230视频广告精准补齐
11:21用户报告详情视频广告、我页推广全面复现，已回滚至11:08部署 dpl_Dks9JjMk1WBu5RMevKJcqbvYYxkQ，线上旧版SHA一致。实读1483_1798341599907.har（11:20上传，75请求，SHA256 10b66499293461921305f1d54163c97839efee3dedd15af21b379ef98940c815）：#25/#54 container_detail_comment及#40 profile/me 新增4个原生rewrite命中，script为空，日志Modify response body by rewrite/Forward fake response；旧1480-1482同端点原生rewrite为0、原脚本在场。证明新增原生改写与原JS执行路径冲突，不是仅静态ID过滤的正确性问题。用原脚本离线复放#25/#54评论17→14项，#40个人页13→1（用户明确开启原全部个人页开关配置；保留账号卡）。用户11:24确认我页恢复，新微博无广告。
1484_1798341745210.har（11:23上传，178请求，SHA256 baeb1f6eddd6d79d7a5e658ab65305397cd97eaf2923f108a30ca065d63186f8）#19/#59/#109/#132四条新微博的236广告原有规则均移除，5个评论请求中原JS恢复；#156与1483 #24/#53为同一微博，实际重新请求，230视频广告仍保留，不能将全部残留归因缓存。仅在11:08基线现有detail_ad判据增加 card230+is_ad_card=1+is_detail=true+promotion对象+close_button对象+video_info.video对象+promotion.mark含_reallog_mark_ad:；未增rewrite/开关/MitM/脚本，撤回全部四测试开关。44份真实详情原始/改写复放，6份新增移除（同一微博3次请求的两份响应副本）、38份保持与基线一致、44幂等、8保护反例通过。生产 dpl_7WyeHtvVkDycpewJa7VQFH82qMwf READY并显式promote，60/60线上实读，59非目标不变，SHA256 100e5e87d8917c22c99ed120c2406182da246cd7b3aa89cfcb5ff998a0699823。无额外部署重试，回滚仅变更alias。真机230修复待用户确认。长期规则：对依赖JS的接口禁止直接加全局response.json.jq，如需新增模块应并入既有处理器并复测真实请求的script/Rewrite执行链；否则离线数据测试通过也不能转正。 [实证](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-1483-1484-recovery-1125)。


## 2026-12-27 11:35 北京｜四个Wbox广告模块合并测试与执行链防回归
用户11:31/11:32要求合并四规则并复用经验。Loon官方文档[Script 执行顺序](https://nsloon.app/docs/Script/script_v2/#rewrite-与-script)说明命中响应正文改写会禁止响应脚本；[Rewrite 参数与字符串](https://nsloon.app/docs/Rewrite/rewrite_v2/)支持带类型参数及双引号模板。11:17失败证据已在1483 #25/#40/#54记录，旧原生广泛rewrite抢占原JS；1484原脚本恢复。此次基于11:24含230修复的稳定版，27个原有response条件逐项文本完全相同、2原Script匹配和tag/超时/参数原值保留、Rewrite数量不变、MitM完全不变。一个默认true的测试总开关 test_weibo_wbox_combined，精确ID和页面（e2tymx47d6、vortj0z422、mqaxh72dt4、a7hyx4xtgc）。只在已有5个native jq入口内合并过滤器（timeline_hot/timeline、searchall、container_detail、extend、build_comments），同一个原guard起效时执行；已有2个脚本（profile/me、container_detail_comment）在原处理结束后运行同一语义过滤器，不扩大匹配，也不覆盖第三方脚本。关总开关后原逻辑不变；如果某原处理器关闭，其入口无新增覆盖。对未证实 client/launch、cardlist 等新端点不盲挂，不宣称四广告所有真实入口全覆盖，不拦原Wbox下载。保护正文、评论、正常视频/通用模块，精确长整数避免JS精度损坏。
五份实抓包1480/1481/1482/1483/1484（09:33/10:34/10:46/11:20/11:23，分别169/133/79/75/178请求，634合计）重新下载并SHA均与已档原件一致。56份原生相关JSON、49份原JS相关响应（实际重跑196个case，旧脚本有效变更54种配置副本）开关前后与基线相同；原生25正例/36保护，五既有入口合成20正例，JS20正例/60保护，全部通过。实际四ID无正触发证据，真机尚待验证；若异常先关闭总开关，或回滚11:24部署dpl_7WyeHtvVkDycpewJa7VQFH82qMwf。线上 dpl_6y5V13dnijG1HhWyhi71r5GXiQDQ READY，62文件实际字节回读，原59非目标不变、新2脚本保留旧资源，主插件SHA256 21a830f6e1af674b1410ade8bde452ac8cdfe3e5c7a2d540626e44801980d3e1。未新增Actions。[公开规则与完整测试](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-wbox-merged-1135)。

## 2026-12-29 07:06 北京｜Safari 谷歌搜索修复 V1.0 已正式发布：只对 HTTPS GET www.google.cn/search 及其参数原样作302跳转至 www.google.com；1独立默认开关、1 Rewrite、0 Script、1精确MitM，不改DNS/策略。06:40:11私有HAR29条直接读取，旧目标304/GEOIP直连且无rewrite，79离线断言（1/29目标、28未变），69/69线上HTTP200及SHA1/SHA256均一致、68旧资产原字节不变；真机尚未验证，关闭或删除本独立插件回滚。部署 dpl_BeqTVta1aYtLPhbGjktXHGQ7JPd2 READY，正式URL https://loon-sunsun.vercel.app/safari-google-search.plugin 。

[完整档案](plugins/safari-google-search.md)


- 2026-12-29 11:12 北京｜直播吧竞猜及球迷群推广：11:08:38 上传 HAR1519 共77请求，零基45、75同一文字直播页命中两类各1项，均live_pid=-13。竞猜仅匹配 m.zhibo8.com/appurl 的独立 type=quiz_live 查询参数与 -13；新增置顶 livequiz 默认开启。球迷群原 fangroup 保留 -9 及其他严格多字段条件，新增 -13，保留开关及旧标签。原 livepromo、评分、比分、评论、直播文字、其他路径、Script、MitM、现有120px图标HTTP200和订阅不变。10个实包列表96对象，4开关组合40次、幂等及负例共88断言；默认去除2个竞猜、2个球迷群重复响应中的目标，92正常对象原样，真机待验。源码 74d9895031ecc63151efa0510953c5c690fd96af，blob 747587045131b9ff75eef51327f2112b7f6db713。生产 dpl_3crTCY5F2bk4wKMqFbMK9CXF3Zsr READY，原 https://loon-sunsun.vercel.app/zhibo8.plugin HTTP200、SHA1 250bd9359cc79e12688900d47d1c99457919389d；69个部署资源逻辑路径及UID核对仅目标文件变化。旧部署 dpl_BeqTVta1aYtLPhbGjktXHGQ7JPd2，回滚优先关闭 livequiz/fangroup 或在最新站点单文件恢复旧UID，其他插件发布后不得整站回滚。Actions 0；原始HAR不上传。[脱敏证据和校验](https://github.com/zjsunsun1-eng/loon-/blob/74d9895031ecc63151efa0510953c5c690fd96af/development/tests/zhibo8-20261229-live-quiz/receipt.json)。


- 2026-12-29 11:17 北京｜**竞猜模块修复第二轮**：11:16:10上传 HAR1520 共69请求，零基45 page_10/1380.json 明确新版 livequiz 已匹配但竞猜仍显示，比赛第四节的 live_pid=4，与11:08第三节 -13 不同；因此不是缓存或增量路径缺失。只删除原 livequiz 的节次条件，以原 host/path 精确独立查询参数 type=quiz_live 定位整体模块，不依赖标题、图片或节次，原 fangroup、livepromo、其他开关不动。两实包24列表195对象，206断言、实际移除3竞猜与2重复群推广对象、保留190正常对象；覆盖 -13 与4真实值、全部模拟节次、非目标query、异常和幂等。11:12真机未成功，11:17待真机。源码 fc551bfdec4bf0fc3124bffa484b842aad60feed，blob 0b1c43d6744460b7d2c7cdb1523fff8eab705427；生产 dpl_E4Xp1QqJ87U4NwzCwDeTuK3sDjnA READY，69资源UID仅zhibo8.plugin变化，新SHA1 a3db3086224d736838d8d2f872a133af72c6e119，原订阅不变；回滚关 livequiz 或仅恢复旧文件。原始HAR不上传，[脱敏证据](https://github.com/zjsunsun1-eng/loon-/blob/fc551bfdec4bf0fc3124bffa484b842aad60feed/development/tests/zhibo8-20261229-live-quiz/receipt-1520.json)。


- 2026-12-29 11:22 北京｜**球迷群模块修复第三轮**：11:21:24上传 HAR1521 共60请求，零基35 page_10/1480.json，第四节 live_pid=4，「登蜜集结」推广其余身份/深链与第三节一致，11:17旧fangroup仍有节次限制。去掉节次判断，保留原严格 broadcaster=直播、m.zhibo8.com/appurl、mini_program_type、contact路径及siyu标记，整块移除，不按标题或号码通杀；livequiz保持11:17版。三实包27个列表219对象，230断言，3竞猜及3群推广重复响应目标被去除，213正常对象逐项相同；覆盖真实-13/4、合成各节次、非推广链接、异常及幂等。11:22真机待确认。源码 514bedaae149999da5090a4c3f7ebcfe5a1acc4d，blob 2f691a15a9b3c689795d675ecd8806537729322a，生产 dpl_DrB5h1n5LLy7hjSJc8ZfcseVRzT3 READY，69个资源逻辑路径/UID只目标变化，SHA1 23b52488ffda48d158045c4ff05692aa571e7e27，原正式订阅不变，旧部署 dpl_E4Xp1QqJ87U4NwzCwDeTuK3sDjnA。回滚单文件或关fangroup；原始HAR不上传。[脱敏回放](https://github.com/zjsunsun1-eng/loon-/blob/514bedaae149999da5090a4c3f7ebcfe5a1acc4d/development/tests/zhibo8-20261229-live-quiz/receipt-1521.json)。

## 2026-12-29 11:27 北京｜模块优先、从根源净化（用户确认）

- 广告、推广、活动、引流及多余入口一旦有真实抓包和独立模块身份，优先在数据入口按稳定的模块标识整块移除（结构化数组/组件项或正确的原生空响应），避免只隐藏图片、文案或单个展示字段，也避免以标题、图片、活动ID、比赛节次、页码、时间等易变值逐个追删。能够在正确入口阻止模块渲染时，不再做下游补丁。
- 模块身份必须有实际证据：例如独立 type、model、template、明确深链功能类型、稳定业务标记，并与 host/path 及必要结构联合核验。不能以共享组件模板、宽泛关键词或不专属类型通杀；不得破坏正常数据、导航、评论、比分、评分、登录、支付及播放器。若无法证明模块独立且安全，先保留旧成功规则、进一步取证或用最小安全字段方案，不盲删。
- 默认独立开关、原规则链回归、异常原样保留、幂等、跨不同活动/页/状态的正反例、真机回读和单插件回滚仍为门禁。仅离线通过不等于真机成功；不扩大 MitM，不增加无关脚本或部署。
- 直播吧实际复盘：HAR1519/1520/1521 显示竞猜和球迷群同一模块在第3/4节 live_pid 从 -13 变为4。稳定身份分别是精确 quiz_live 功能参数，以及主播发布的专属 mini_program_type/contact/siyu 深链，不应把节次作为模块身份。11:22版去掉两处节次依赖、保留独立模块条件；27个实包列表、230断言、213正常对象完整保留，真机待确认。见 [三轮脱敏证据](tests/zhibo8-20261229-live-quiz/receipt-1521.json)。本规范仅约束今后修改，不批量重写或部署已稳定插件。

## 2026-12-31 05:54 北京｜虎扑净化0.2.6 开屏上游配置整模块实验
实际重读12月25日19:44:18上传的HAR1463（12,209,905字节、324请求，虎扑8.2.81）；index319 GET /3/8.2.81/config/app HTTP200/278ms，code=1、data.page_pid[175] 包含唯一 {page_id:"boot",boot:{pid:999,position:0,tt_slotId_list,ylh_slotId_list}}，旧规则没有配置入口；index8/318 999 POST 已原生空响应8/11ms。新增默认开启独立 splash_boot_module，与原 splash_fast 共同控制，只在精确GET/HTTP200/成功JSON及唯一已证形状匹配时移除整块boot；不匹配或歧义原样放行，不改缓存容量、频控、SDK超时、其他174页面、其他42个data键、所有旧规则/开关、JS、MitM和湿乎乎保护。真实回放175→174、362断言通过；线上72/72资源实际HTTP200/UID及字节一致，71非目标不变。Vercel dpl_5Xg7vPErXhhLihf6dD4Buo46txQh READY 2026-12-31 05:54:21，同正式订阅 https://loon-sunsun.vercel.app/hupu.plugin 。用户明确要求试试；未做真机渲染测试，旧缓存或原生启动容器仍可能闪白，不承诺消失。关闭新增开关恢复旧功能；旧完整0.2.5保留 [备份](development/snapshots/2026-12-31/hupu-boot-module-0554/before.plugin)，其他插件不回滚。原HAR不入仓、仅脱敏结构及测试，详 [专项档案](development/snapshots/2026-12-31/hupu-boot-module-0554/README.md)。

## 2026-12-31 16:53 北京｜虎扑0.2.7 首页图片布局独立实验
16:46:17上传HAR1549（8,016,768字节/264请求），零基216首页hotList 8条帖子，图片对象只有width/height/url/type/is_gif，无单独大小图模板；同版12月25日19:44:18 HAR1463（324请求）一致。实际检查两份themis GET /ab?app_version=8.2.81 HTTP200，1549#246 CLIENT 551项、1463#316 CLIENT 548项，唯一 bufferstyle2025 字符串0；poststyle=2、feed_params=1、bigcardclick=0、IOSImageQualityPolicy=1均不改。仅基于名称推测布局候选，未获真机因果证据，不承诺小图。用户明确继续。新默认开启独立 compact_feed_layout，严格GET/200/8.2.81/CLIENT.entryNum一致/唯一k及精确字段形状，只改该v 0→1，其他字段原样；仅新增精确themis.hupu.com MITM域名，保持其余域名、广告、开屏、帖子、原图和开关。真实回放2份、畸形/重复/幂等/精确URL共606断言通过；未实测Loon引擎和设备布局。正式0.2.7 blob 8a289ac1e2d173192f8b9fe35f42401d8fe5007e，Vercel dpl_7JAS6MeEHUhLhBJUAmfDFGV19KwE READY，72/72线上字节及UID通过，71非目标不变，原订阅不变。关闭新增开关回滚（客户端如缓存需重新启动）；旧版单文件备份保留。无原始HAR、个人配置或帖子正文上传。[证据与回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/hupu-feed-layout-1653)。

## 2026-12-31 17:04 北京｜虎扑图片布局实验真机未通过，单插件回滚
用户17:04两张后续冷启动截图，单图均约679×902像素，与16:58同一显示容器宽高基本一致。结合1550真实配置1已命中，bufferstyle2025=1未能实现缩小，排除本路径；不能据此证明所有客户端原生布局永远不可改。没有再次要求抓包；不尝试其他AB猜测。只恢复原0.2.6完整文件及原3个MitM域名；保留实验0.2.7源码、记录、原始回滚与全部其他功能。Vercel生产重新指向原已READY部署dpl_BNLApDmjRRqottG3kxnjpmoaMHtb（非目标71资源UID逐一完全一致，72/72 HTTP正文SHA1验证）；原订阅不变，不新增构建、不改游民等任何非目标资源。不上传截图或原HAR。用户更新插件即可，终止该假设。

## 2027-01-02 18:52 北京｜直播吧新版本提醒净化
2027-01-02 18:52 北京：直播吧隐藏新版本提醒。18:47:24上传HAR1569完整105条，另对照08:09:10 HAR1564（318）、09:38:59 HAR1566（134），共557条，/ios/ 独立版本检查4个原始200正例均返回7.0.6与截图弹窗一致，客户端7.0.0；实际无更新状态对照 version_code=7.0.6 返回 update=stop、tip=false，非猜测。仅新增 hide_update_popup 默认ON，将可选提示的两个状态值改为服务器已实证的 stop/false；保留真实版本、说明、App Store链接及其他字段；整删扁平专用响应会损害手动更新和解析，故字段级例外。4/4原始门禁回放、22个同主机真实业务响应路由排除、真实无更新响应幂等；98→99开关、110→111 Rewrite，1 Script、13 MitM不变。正式 dpl_Hvs7fUkQ9M1u9hWKXzUuYQ5Mq4bo READY，原订阅不变，72/72线上HTTP200及UID一致，71非目标不变；真机待验。旧部署 dpl_5BArhKGR3GskNJjFjvajrzZ2qdtC，关闭新开关或仅恢复原插件；原始HAR不上传。 [脱敏凭证](snapshots/2027-01-02/zhibo8-update-popup-1852/receipt.json)


## 2027-01-02 19:57 北京｜推荐、完赛仅保留 NBA/英超/欧冠/巴塞罗那
19:51:33 用户确认独立筛选记忆试验杀后台后仍丢失，未合入正式；建议卸载该实验。19:55用户明确推荐和完赛都固定四类。1570(19:36:13)真实联赛/球队选择目录实际 l924/l24/l371/t565；4场巴萨含西甲、国王杯，当前HAR无欧冠比赛但目录ID实证。5条原始推荐赛程日期数组及4条真实完赛分页，准确固定ID匹配、整项删除其余独立赛事，保留日期、分页、目标比赛、未知标识（原NBA十佳球无label_ids）及其他业务。规则2条、独立默认ON开关home_match_focus，实证新增精确MitM schedule-api.qiumibao.com；9条真实门禁全部通过，当前72资源HTTP200及UID一致、71非目标不变。正式订阅不变，真实设备待验；关闭新开关即可恢复全部赛事。旧实验失败不可重启。新部署dpl_55CYuBT2r3zUA2H4JEfvge8BAGac，回滚dpl_Hvs7fUkQ9M1u9hWKXzUuYQ5Mq4bo。 [脱敏证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-02/zhibo8-home-focus-1957)


## 2027-01-02 20:08 北京｜资讯最新固定四类
用户要求资讯－最新沿用NBA、英超、欧冠和巴萨筛选。20:04:41 上传HAR1571完整13,288,805字节、190请求；真实原始 entry141 独立最新资讯接口 _section=news,label=最新，940新闻模块；587有目标固定ID、317明确其他ID、36无标签标识（含用户关注球队新闻），默认仅删除明确非目标317，保留623；另新增严格开关默认OFF，开启再去掉36未知，剩587。实际CBA、电竞会被文字推荐到NBA，故只以经1570真实目录证实的 l924/l24/l371/t565 精确ID，不依赖标题/文字标签。原始与既有改写后完整回放、交叉开关验证、2条门禁均通过；未改其他资讯栏目或19:57已验赛事筛选、原图脚本、MitM。正式原订阅不变，72资源HTTP200/UID核对一致，71非目标不变，真机待验。关闭新增开关恢复。部署dpl_8GGd8HtMCL8BPV4Xyfubxv7Fvvck，回滚dpl_55CYuBT2r3zUA2H4JEfvge8BAGac。[脱敏回放](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2027-01-02/zhibo8-news-focus-2008)。
