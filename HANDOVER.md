# 当前交接（滚动维护）
- 初始基线 187716efac5c9fb0e2c797fb7ba3b8aa175ad6ba；另有分支历史详见备份说明与 Git refs。
- 正式及测试状态：[PROJECT-STATE](PROJECT-STATE.md)、[PLUGIN-REGISTRY](PLUGIN-REGISTRY.md)；原 [逐轮 HANDOFF](development/HANDOFF.md) 未修改/保留。
- 工作前读取最新 remote main、协作任务记录并获取锁；交接记录必须写实际已修改等，保留所有未解决风险；禁止使用聊天旧版覆盖新代码。
- 当前接管 V1.0 只归档与工具，不改正式插件/用户设置。发布或后续开发按新用户需求，勿自动执行历史任务。

## 2026-12-23 13:30 微博最新微博同步净化（独立线上测试，未转正）
- [候选/基线/工具/回放证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-latest-1330)；[测试订阅](https://loon-weibo-detail-test.vercel.app/weibo-latest-1330.plugin)。
- 上传13:29:51，282请求；四条原推荐专用规则扩展精准最新接口，80单规则+10链式实包、168离线断言通过。最新3广告+12荐读+6组标签清理，75正常状态保留；快捷评论未知类型不扩判，热评实样未出现，待真机。旧测试资源保留，正式21:50字节不变；禁叠加，关闭测试恢复正式，未批准不转正。

## 2026-12-23 13:46 微博正式发布（13:49 线上验收）
- 用户明确要求普通净化直接发布正式版、异常回滚；最新政策见 [RELEASE-AND-ROLLBACK](https://github.com/zjsunsun1-eng/loon-/blob/main/RELEASE-AND-ROLLBACK.md)。13:30候选已转正，原[正式订阅](https://loon-sunsun.vercel.app/weibo-profile-compat.plugin)不变。
- [正式源码、旧版备份与33项线上回读](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-promote-1346)；正式 dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe READY，前部署 dpl_CbGEpFtxFmjWuUQGAtxPmHFFTKGK；32非目标资源不变，168离线断言再次通过；13:29:51上传的90项实包回放沿用（规则完全相同）。真机待使用反馈，不再阻塞普通发布，未知快捷评论与热评实样缺口保留。旧测试仅历史，禁叠加；回滚单文件优先。

## 2026-12-23 13:52 微博最新流快捷评论框结构变体正式修复
- 13:51截图确认快捷评论框残留。13:29:51上传282请求，最新75处缺失 comment_guide_type 而具有启用/非空提示/扩展结构（截图同提示11处）；原默认开关复用、两接口互斥、30项实包/104项合成断言通过、其他类型保留。29开关、22 Rewrite、2 Script、1 MitM。原订阅不变，[源码、证据、回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-23/weibo-comment-guide-1352)；dpl_Ft4s1agyufxLJpJXryeBUk3vp1yK READY，32其他源UID稳定、目标和两个脚本在线字节一致；回滚dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe。真机修复后待使用反馈。

## 2026-12-23 20:45 菜鸟净化正式更新
- 2026-12-23 20:45：菜鸟净化正式更新（插件20:30），Gemini 交接 `35ab06f4d85b8427ca6db586b0e0af5b9d651286`，使用其20:15上传抓包（18,911,627字节，兼容索引 `668b160209c994a658953886e1ed9a0a780ce32f`），沿用14/14 jq离线验收，不重复；恢复原图标，净化规则原样。12开关/14 Rewrite/0 Script/2精确MitM；开屏及我的页面推广默认净化。正式订阅 https://loon-sunsun.vercel.app/cainiao.plugin；预览 `dpl_GqQsXe8wAmY49M2v81W2Y9tGQuhm`、正式 `dpl_9A9XVzgAJ4zcqiw7hRuSzRXZKsmV` 均READY/HTTP200且全文一致，稳定域名指向正式，34资源中仅菜鸟UID变化。回滚旧20:07正式部署 `dpl_7CT5ANCCwZFeKwFh4YNTRvzCv5T2` 或单文件恢复 `5c3d7dbdee37b7039fc955486ad4466485bb5887`。真机冷启动与我的页待用户使用验证。


## 2026-12-23 21:23 新抓包诊断（只读，未改变正式规则）
- 21:23:03 上传完成，23,332,255 字节，292 个原始请求；自动兼容索引提交 `1a40c01dbe97b96dde18add572c9e52934c2c296`，该私有仓库保留原始数据。首次新版自动触发工作流成功，单次 Linux job 132 秒（按整分钟向上取整约3分钟，非账单）。
- 对照同接口 `e2e-mtop.cainiao.com/gw/mtop.cainiao.app.e2e.engine.page.fetch.cn/1.0`：20:15 样本 s0026 存在 `wallet`、`activity`、`banner`、`vip` 和 `packageArea-share`；21:23 样本 s0003（HTTP 200，JSON，原始条目31，兼容页1–3）没有这些字段，保留 `header`、`asset`、`content`、`order`、`packageArea-report`；物流、购物、回收订单仍保持默认可见。观察结果与20:30规则预期一致。
- 用户之前的截图显示时间20:18，早于20:45正式发布。不得用旧截图认定20:30版本失效。现有证据只证明最新捕获接口结构符合净化预期，不证明UI实时显示，也不单独证明过滤动作因果。等待用户确认当前界面，若残留再定位缓存、页面来源、接口变体或本地控件；不盲目改规则。当前正式订阅、源码、MitM、部署均未变化。


## 2026-12-23 21:32 菜鸟个人页缓存修复
- 用户21:27真机截图确认会员、钱包、热门活动仍在，分享推广文字消失但固定空卡残留。之前21:23真实接口字段消失不能等同UI消失；重新定位公开页面代码 0.0.43，所载 home chunk SHA-256 `5d6369159470b748427bd3b68279a0498b57470e4b35cecac40ebb68b85554da`。页面从 localStorage 和 _root_html 恢复旧状态，再将新响应浅合并至旧状态；删掉键不能覆盖旧缓存。会员、活动、底部横幅有空值渲染保护；钱包容器和分享卡片在前端固定渲染，单靠删除字段不可能保证移除整块。不得将会员等级伪造为其他等级。
- 复用4个既有开关，会员/底部横幅、钱包、活动的目标属性明确写 null，用新值覆盖缓存；分享数据原规则继续。保留全部12开关、14 Rewrite、0 Script、2 MitM，其他逻辑不变。两次抓包的代表性结构回放261断言通过、独立合成261断言通过（16种开关组合、旧缓存合并、幂等、正常业务保护、未知响应安全回退）。真机验证仍待反馈，固定钱包空壳、分享空位需精确前端改写，额外MitM尚待用户批准，不擅自扩大。
- 正式订阅不变，21:32部署 `dpl_8YhzjAZLrze765ztA63Kqj72iEC9`，预览 `dpl_46Ft9LYd9Dx4CGwSc7tTjLNcsBsK`；READY/稳定域名200正文一致，34资源仅菜鸟修改、33非目标UID完全不变。原生产 `dpl_9A9XVzgAJ4zcqiw7hRuSzRXZKsmV`（20:30）保持可回滚，原插件快照见 development/snapshots/2026-12-23/cainiao-cache-2132/previous.plugin。


## 2026-12-23 21:38 菜鸟固定页面布局修复
- 21:33重装后用户真机截图确认会员、热门活动、底部横幅和钱包回收推广均已消失，钱包固定整行及分享空卡仍在；用户明确表示未更新21:32版，因此该截图验证的是清空缓存后的20:30规则，不冒充21:32真机验收。21:35–36用户明确同意仅新增 `g.alicdn.com` MitM，同一正式更新合并21:32缓存修复。
- 原有12开关不变，追加3条精确Rewrite（17总计、0 Script、3 MitM），仅匹配已审公开菜鸟个人页0.0.43的 `p_home-index-d5201a23c41a940da123.js`，其他CDN文件不匹配。钱包组件在完成原有hooks后，仅当数据为空时返回null；分享卡在有真实跳转时才渲染，双布局均避免空格；报告、我的包裹、物流和其他卡不动。复用原独立开关，精确请求删除缓存验证头、响应no-store；无新采集、无外部传输。静态资源若已被WebView/service worker缓存，尚须真实刷新；新文件版本规则不会猜测命中，保持原数据处理回退。
- 公开CDN源文件SHA-256 `5d6369159470b748427bd3b68279a0498b57470e4b35cecac40ebb68b85554da`（只读验证，不重新分发），四种开关组合均通过Node语法检查，共71断言包括精确命中次数、重放不重复修改、正常包裹卡、不同URL/非200不触及、空值渲染。Loon引擎/iPhone实际前端未验，用户反馈为准。
- 21:38正式 `dpl_BT5fo5vdanxkrvgjjyf9nvvofnVf`，预览 `dpl_DaD2CcPEQ4bghJNji3JigWMbt8R2`，稳定域名200正文一致，34资源仅菜鸟改动，33其他UID不变；回滚 `dpl_8YhzjAZLrze765ztA63Kqj72iEC9`（21:32单文件备份development/snapshots/2026-12-23/cainiao-fixed-ui-2138/previous.plugin），保留旧20:30快照。


- **21:40真机截图验收**：相较21:33截图，原固定的「我的钱包」整行消失，分享空卡消失，两个正常包裹卡自动等宽填满；会员、热门活动和底部推广仍无，常用功能、物流/购物/回收订单及顶部资产栏仍可见（后两组原默认保留）。截图视觉确认21:38版目标效果，未执行点击业务测试。Gemini接口定位正确，新增前端补丁解决本地固定渲染；无需继续扩域。截图不公开归档。


## 2026-12-23 21:55 Gemini 原样正式发布（用户确认对比）
- 21:55用户明确接受将Dot前端/缓存修复从正式版撤下，Gemini提交 `e6169472d2c855b568fa106063bda378246b4f12` 原样发布用于对比；GitHub源不改、缺省图标不补、原有Gemini开关和两MitM保持原样。14开关/16 Rewrite/0 Script/2 MitM；Gemini只删接口字段，未继承已验21:38固定布局补丁和缓存null覆盖。已提前告知用户可能重现钱包或空位，实际真机结果未知。未重复审核其代码或测试（最新交接文档未提供可复验测试数量，不能声称通过）。
- 21:23:03原始上传已完成；21:25兼容处理完成。源抓包23,332,255字节，索引 `1a40c01dbe97b96dde18add572c9e52934c2c296`。20:30去数据，21:33重装后仍有钱包/空卡；21:38 Dot前端补丁在21:40截图确认整行/空卡消失。
- 预览 `dpl_EpzC5mScEL5beEVBHVDYr665rjAj`、正式 `dpl_8C3DqHknyexJfNwi1G1i2D1SKTWJ` READY，稳定URL200正文与Gemini提交完全一致，34资源只改菜鸟，其余33 UID不变。正式订阅 https://loon-sunsun.vercel.app/cainiao.plugin 。旧21:38可恢复部署 `dpl_6tvvPYvx7aL1814EyB6upMJg5Z7K`，原源码备份development/snapshots/2026-12-23/cainiao-gemini-compare-2155/previous.plugin。前版完整档案仍在固定提交 `10d4e918765be22e1861b67efc0c3dbe91d93e73`；不因本次对比丢失经验。
- Dot独立测试版保持 `95a72e6dc1b32f05186d7a3de8a385422da14380`，订阅 https://raw.githubusercontent.com/zjsunsun1-eng/loon-/main/development/tests/cainiao-dot-minimal.plugin （测试时只启用一版）。该测试版481实际JS断言，单独保留，不合并正式版；待用户对比后决定采用或继续优化。


### 2026-12-23 22:00 真机对照结论
用户反馈：「你的能正确去掉，Gemini 的去不掉。」Dot独立测试版目标净化通过用户反馈；Gemini原样正式版未达目标。对照依据：Gemini14开关/16 Rewrite/2 MitM，只删除响应字段；Dot14开关/20 Rewrite/3 MitM，额外明确null覆盖旧缓存，并在已授权精确CDN JS路径中添加固定组件不渲染、卡片和订单去除、设置缓存头及去除条件请求头。技术原因已通过21:27/21:33/21:40实机截图、公开实际脚本及后续用户对照结果佐证；不能以此推断所有其他APP同样适用。用户反馈确认视觉结果，未执行所有正常业务主动点击测试。正式订阅目前仍为Gemini21:47，Dot测试原样保留，待用户决定转正，不擅自覆盖。


## 2026-12-23 22:03 Dot 极简正式版转正
- 用户22:00真机明确确认Dot测试版去除正确、Gemini原样版去不掉；22:02明确授权Dot测试版转为正式。不重复既有测试，源自独立测试提交 `95a72e6dc1b32f05186d7a3de8a385422da14380`，测试文件、原SHA与订阅保留。正式仅更新名称、时间、验收描述元数据；[Argument]及后续规则字节完全一致。
- 14个开关、20条Rewrite、0 Script、3个用户已批准的MitM；默认去掉个人页顶部资产栏、包裹/账单卡及订单整块，用精确已验前端JS规则处理固定布局；其他正常业务接口不改。既有实际源文件32组合481断言、用户真机视觉对照通过；实际业务点击未全验。未来若变体改变按证据再维护，非目标域名路径不匹配。
- 正式订阅 https://loon-sunsun.vercel.app/cainiao.plugin 不变；预览 `dpl_G8KY59SZSsFGuM43Yj7hLJSHDveJ`、正式 `dpl_2AaEUbGwbE723nH5LhEkUboJGy1w` READY，稳定域名HTTP200全文一致，34资源中只改变菜鸟，33非目标UID不变。Gemini 21:47 原样回滚点 `dpl_8C3DqHknyexJfNwi1G1i2D1SKTWJ`、源提交 `e6169472d2c855b568fa106063bda378246b4f12`，单文件备份 development/snapshots/2026-12-23/cainiao-dot-promote-2203/previous-gemini.plugin；21:38旧Dot已验版本也保留。测试订阅单独保留，不与正式叠加。


## 2026-12-24 09:45 菜鸟热启动防闪白（正式可关闭优化，待真机）
- 09:36上传实包4,584,226字节、247请求，直接私密附件回读SHA一致；09:35:22与09:35:38二次开屏同一精确POST路径、pit=553、SplashRTB、requestMode=2、无已缓存广告，返回HTTP200完全一致的空result，网络耗时857/818ms。另4次mode1已有禁开屏标记，原样保留。未捕获个人页精确CDN脚本请求。网络延迟是可验证的优化点，不能仅凭HAR认定原生白屏唯一根因。
- 新增默认开关 cainiao_warm_start_fast 与版本固定请求JS；仅原开屏净化与新开关同时开启、完整已知表单/模式2/无缓存广告形态匹配时本地返回原实包相同空广告成功结构；其余请求原样放行，原14开关、20 Rewrite和3 MitM全部不变。新增1 Script，未扩大MITM，不记录/传输HAR数据与凭证。原模式1和其他广告位置保留。
- 547项本地断言；247实包请求完整回放仅2命中且与实际响应结构一致，245放行；未知/异常/模式1/不同广告位与域名均放行；真机待反馈。关闭「热启动防闪白」即完整恢复上一版行为，不必停用其他净化。[证据与测试](development/snapshots/2026-12-24/cainiao-warm-start/evidence.json)。主域名稳定订阅不变；预览 dpl_Him45At4tog5caSbyPiz2PdvVcg7、生产 dpl_4WsvNyYcY5ELrQAsfKxo9uJSnn6N READY、两目标HTTP200正文一致、35资源仅菜鸟plugin及新JS变化，原33非目标UID不变。旧生产 dpl_2AaEUbGwbE723nH5LhEkUboJGy1w 和单文件备份保留。未触发Actions。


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

## 2026-12-24 14:54 虎扑热启动测试版 0.2.2（按实际线上正式重基）
用户发现13:43测试版圣诞大战栏目仍显示，要求用最新正式版重做。实际HTTP200下载生产 hupu.plugin 0.2.0，SHA256 `7eaf467c93f7fc277242a0df696389277c384ea1b977c625cd3d43ef0a820e8b`，Git blob `8b6294934d9b09843237c22a8745596752fe2760`，与 main 完全一致。0.2.1测试本身也有默认开关 `home_christmas_tab=true` 和完全相同的规则，非旧正式源码漏规则。四份最新热启动HAR没有导航详情接口，无法证明残留原因，需留意设备开关/频道配置缓存，若仍残留需新导航HAR。
重新从实际线上完整0.2.0生成0.2.2-warm-test，42既有开关、50其他Rewrite、脚本、MitM原样，新增仅开屏实验；测试中保留圣诞大战原规则并默认开启。13包966请求、15,680条件断言通过；使用12月23日06:47真实脱敏导航38项重放+57断言，只删圣诞大战一项，37其他导航原样；正常视频/热榜互斥组合保持。不是本轮真机验收。新候选 SHA256 `6945683d65fca4c3aaabe62efaec127e45e1adeb584fca0e38483462ad656476`，源码/测试/证据 `development/tests/hupu-hot-start-rebase-2026-12-24/`。只交付独立测试，禁同时启用两个完整虎扑插件；正式订阅、菜鸟V6及其它资源不改，不触发Actions，不新增Vercel部署。关闭实验开关恢复0.2.0规则；如不满意停测试启正式。


## 2026-12-24 15:57 北京｜虎扑净化 0.2.2 正式转正
用户14:59确认圣诞大战开关恢复；15:46反馈偶尔轻微闪白，15:57明确批准测试版转正。直接采用14:54的0.2.2-warm-test（1283d4d…，blob 4d37ae010207771fa068c431017be85a0cb93d7b），只改名称、版本、日期、简介，所有功能配置逐行一致；原42开关、湿乎乎保护、两JS、三MitM保留，新增默认开启 splash_envelope_test，总43开关/51 Rewrite/2 Script/3 MitM。仅精确HTTPS POST getOther/v3 唯一pid=999换用既有备用空响应；关闭新增开关恢复0.2.0行为，其他广告位保持。继承13实包966请求、15680断言及57导航回归，不重复测试。此前4份新HAR对照（13:27–13:40，详见专项案例），偶尔极短闪白不能证实原生视图归因，不宣称完全消除；不继续试错。
正式订阅 https://loon-sunsun.vercel.app/hupu.plugin 不变；dpl_8wPt8pbMosj6VaSZLpD93C7Dohic READY，35/35线上HTTP200、34非目标资源逐字节一致（包括菜鸟V6/脚本/图标）。源码 c93cd8b40920d74c9b1ecafcecc6733344ee6c33，blob 50eb1abcb97074f65c07e399a46aff3a1994c085，SHA256 f3560c905ac51001eceaa1b662bc4d1afa15127a17410598ada6774edab48861。旧版单文件回滚 development/snapshots/2026-12-24/hupu-promote-1557/before/hupu.plugin；历史测试仍保存，设备关闭/移除独立测试，刷新原正式订阅，避免叠加。发布提交Actions 0次，未触发工作流；无需新HAR。完整证据 development/snapshots/2026-12-24/hupu-promote-1557/deployment.json。


## 2026-12-24 20:12 北京｜微博信息流显式广告补漏
20:07:27普通聊天框上传原始HAR 28,929,117字节/316请求；20:05:06截图广告的 feed/status 明确 is_ad=1、ad_state=1、mblogtype=1、mblogtypename=广告、readtimetype=adMblog、adCountInfo.isAd=true，而亮暗标题为空且无page_info/品牌来源，现有严格旧分支漏判。复用原默认开启 weibo_feed_brand_ad，增加组合判断，不按关键词、不扩接口或MitM。实包5推荐流，删除5广告、57幸存项保持，38次jq调用（实包及反例、幂等）；29开关/22 Rewrite/2 Script/1 MitM保留，真机待反馈。生产 `dpl_E9RuwpDrB68Mv2pmgP4fbNa4iinD` READY；35线上资源HTTP200及字节核验通过，34非目标不变；源码 `1d49970199882b9f80295f4551e5ea21f134db96`、blob 480bef05b26e360ddb3fadfd62d6b50e1aaa10dc。原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 不变；回滚单文件 `development/snapshots/2026-12-24/weibo-feed-ad-2012/formal-before.plugin`，不回滚其他插件。测试归档 `development/snapshots/2026-12-24/weibo-feed-ad-2012`，无原始HAR上传，Actions 0次。


## 2026-12-24 22:06 北京｜微博橱窗热卖与星宝净化
22:00上传的1434原始HAR，50,058,604字节/628请求；定位详情页橱窗热卖原生 wbox feed_ad 商品组，以及 profile/me 星宝 mine/card5（itemId 100505_-_xb）；独立默认开启两项。12详情+1个人页真实回放，删除各1整卡，25其他顶层项保留，50断言通过；旧功能、MitM和2脚本调用保持，新脚本独立URL避免缓存。31开关/23 Rewrite/2 Script/1 MitM。正式 dpl_Gn8kkLrcXGDJgjjnP2jndm5o2UiY，36资源HTTP200及全文一致，34旧非目标资产不变；初次部署路径重复src已立即修正。旧版备份与[源码、测试、回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-24/weibo-goods-star-2206)；关闭两新开关或只恢复旧插件订阅字节即可回滚。真机待确认，未提交原始HAR，未触发Actions。


## 2026-12-24 22:26 北京｜微信净化独立试验
22:22上传1435（338请求）匹配「近期头条回顾」六条 getainfo 链接元数据。请求原已携带6个链接，不是正文HTML；关闭元数据不保证正文链接消失。精准同一公众号六条匹配、独立默认开关，71断言通过；其他56公众号请求不命中。截图圈选订阅精选、二维码宣传、合集目录仍无可精确改写的明文，保留不误伤业务。测试订阅 https://loon-sunsun.vercel.app/wechat-recap-test.plugin，1开关/1 Rewrite/0 Script/1 MitM；官方图标HTTP200；测试上线 dpl_DYu3fTVESbedBWJQGFW7DHccfSLm，37资产线上字节一致、36既有不变、Actions 0。源码及实包证据（无私密原始HAR）[测试归档](https://github.com/zjsunsun1-eng/loon-/tree/main/development/tests/wechat-recap-20261224-2226)。关闭开关或停用测试插件回滚，未转为正式版，真机待反馈。


## 2026-12-24 22:38 北京｜微信净化 V2 独立实验开关
1436原始抓包323请求；V1 getainfo两次真实命中、ainfos清空，真机仍显示，确认只是元数据。关闭V1默认开关，新增五项HTML界面实验（头条回顾、作者宣传、喜欢作者、合集目录、AI摘要）及一项独立赞赏金额元数据实验；仅/s明文HTML与/mp/author精确响应，保留支付、聊天原生服务。70合成HTML+6真实及反例断言；原始HTML未捕获、公开访问403、快速阅读模板BSDIFF差分；订阅精选仍为加密原生流，无有效规则。未宣称真机通过。原测试URL不变，7开关/2 Rewrite/1 Script/1 MitM，正式插件不受影响；新部署 dpl_DkoGa9Nwbbfr5DByAsPwZovimxoe，38文件树中36旧非目标UID相同，插件及新增JS实际HTTP200全文一致。[测试、证据和回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/tests/wechat-recap-20261224-2238)，Actions 0。

## 2026-12-24 22:44 北京｜微信两版真机未生效，暂停研究
用户明确反馈两版均未去掉圈选组件。V1真实getainfo两次命中且ainfos为空仍显示；V2 76项离线通过但无真实/s HTML，原生快速阅读差分及加密链路限制仍待证，真机六项均未去掉；订阅精选未找到明文入口。状态「暂时停止研究，尚未找到有效净化入口」，不是永久无法净化。保留两版源码、证据及回滚，设备停用实验插件即可。新证据或新能力允许复查，其他广告不受限制。详见 development/case-studies/wechat-recap-2026-12-24/README.md；本次仅归档，不部署、不改插件、不触发Actions。

## 2026-12-25 01:40｜1688第三方源码学习（已完成静态研究）
- [共享研究档案](development/third-party-research/1688-xingjiu-2026-12-25.md)，固定上游 `50a410bd1549c2e2439501349bdb026d5c4933e8`。仅学习多层组件/预取/异步绑定联动、场景分派、事件帧长度与缓存控制；旧有淘宝/天猫能力复用。未取得1688原始HAR或真机证据，未运行上游脚本、未修改正式插件或发布机制。

## 2026-12-25 01:45｜必胜客与瑞幸双样本静态学习
- [共享研究档案](development/third-party-research/pizzahut-luckin-xingjiu-2026-12-25.md)。两份上游配置与JS完整读取，旧档、历史提交及消息检索未见独立研究；保存固定来源、缓存清单/正文区别、场景识别、参数兼容、正常业务保护与不采用的高风险分支。未运行上游JS、未做真机回放、不改正式插件及订阅。

## 2026-12-25 03:28｜12款第三方插件学习
- [完整静态研究与证据](development/third-party-research/multi-app-12-2026-12-25.md)。去重12个不同样本、实际读取12配置及15 JS；重点新增动态配置缓存的三层契约（华住）、DPObject表示层及频道保护（大众点评）、内容排序同步（亚朵）、组件树/引用（大麦/飞猪）、精确本地空响应（斗鱼）与共用接口场景识别。只迁移通用方法，排除登录/加密等保护分支。所有正式插件及订阅不变；未做真机或HAR回放。

## 2026-12-25 05:00 北京｜ZenMoFiShi 兼容转换重新试验
用户明确要求重新转换并发布供个人真机验证；上游 [TxvideoAD.snippet](https://github.com/ZenmoFeiShi/Qx/blob/main/TxvideoAD.snippet) 与 [Txvideoad.js](https://github.com/ZenmoFeiShi/Qx/blob/051d63e2f5e17aabcf051dfdb7dc0c75a6a125c8/Txvideoad.js) 核对：脚本 blob b5cd570d3db7f0eb2a6d08de9729ee38d2039a89，和 12月15日失败案例完全相同。此次没有新协议证据，只因用户明确授权在新版 Loon 3.5.5 复测，不代表旧失败已解决。复用旧自有兼容适配器（原作不再分发，运行时仅加载作者固定SHA源码，长度/FNV校验，首次需要GitHub访问并本地缓存；读取失败原样放行，保留青少年保护），源作者明确仅供自用。Loon 官方文档确认 binary-body-mode 对应 Uint8Array body，而 QX 原作 bodyBytes 需桥接。保留原范围2个域名规则、5个入口、4个MITM主机；测试版独立 URL，不覆盖其他插件，不恢复旧 txvideo.plugin。7项合成测试通过（缓存文本、下载、本地缓存、失败/篡改回退、无效JCE、合成开屏RPC二进制、未知请求透传），没有新HAR或真机测试。Vercel dpl_BtBysMXGdqQdssFfPhbzoKnCBL2P READY；40文件树中原38项UID均不变；新增插件与适配器线上HTTP200全文一致。旧部署 dpl_DkoGa9Nwbbfr5DByAsPwZovimxoe；停用独立测试即可回滚。订阅 https://loon-sunsun.vercel.app/txvideo-zen-retest-20261225.plugin；[插件源码](txvideo-zen-retest-20261225.plugin)、[适配器](txvideo-zen-retest-20261225.js)；真机待验。禁止启用旧重复净化插件，出现播放异常立即停用。无Actions，无其他项目修改。

## 2026-12-25 05:24 北京｜腾讯视频独立移植 R2
05:19 上传1437原始HAR（69,948,390字节，593请求）证明R1核心下载273次状态0且空正文，非原方案本身失效。现有完整本地兼容移植实包回放274次、18次改写、0异常，5份信息流响应的 AdResponseInfo 清除；开屏请求命中。用户明确授权将无外部依赖版接入原测试订阅。R2线上 READY `dpl_67gR7b3gCfHh8Zf6mjGpdL1QEcis`，原地址不变，脚本及配置HTTP200全文一致，40资源的38非目标UID不变，5脚本入口使用自有域名带R2版本参数，无运行时下载/缓存加载器；真机效果待确认。旧根目录JS是R1历史加载器，不得误作R2发布；完整R2个人备份和部署SHA见 [R2证据](development/tests/txvideo-zen-retest-20261225/r2-evidence.json)。保留原作者署名，不将完整第三方来源代码再复制到公开GitHub。旧版单插件回滚/停用，不启用旧腾讯视频插件。

## 2026-12-25 05:29｜腾讯视频 R2 初测通过、自研差距已复盘
用户报告暂时生效。旧 V1–V3 与 R2 同一1437实包对照：旧各5/124、5份AdResponseInfo均残留，R2 9/124响应、2/124请求、6/24 JCE、1配置改写，共18/274，0异常；旧V4素材规则0命中。完整[技术复盘及可复用测试工具](development/case-studies/txvideo-self-vs-zen-2026-12-25/README.md)。当前R2不修改，等待用户更换APP版本后独立抓包开发；不照搬旧协议，不保证全部广告均已去除。

## 2026-12-25 10:54 北京｜腾讯视频独立自研 V1（新版实包）
- 用户更换腾讯视频版本，报告第三方原方案实际失效，要求不完全复用。原始 HAR 1445，10:53:53上传，84,996,182字节、1,025请求、抓取10:40:03–10:41:01；仅私有原件读取，公开仓仅结构、汇总与自研代码，不上传个人数据或原始媒体。
- 从本次数据独立推导 5 条精确 Protobuf 路径、JCE 129278 真实广告列表及 129513 原生开屏配置。保留原生空广告状态及非目标字段，未知格式透传，不改请求、会员、授权或播放资源。
- 1025条实包逐条回放：22响应精准变换、32信息流/详情广告组件移除、16非空广告扩展恢复为原生空结构、4条真实播放广告移除且保留6空广告状态、4份开屏配置修改；387开关检查及22幂等回归，通过独立协议重解码；76影音请求逐字节不改。真机未验证（包括本地缓存、播放器等待及暂停广告），APP版本号未从样本可靠提取。
- 独立测试订阅 https://loon-sunsun.vercel.app/txvideo-independent-v1.plugin；原R2/画质及其余42个资源UID不动，新部署 dpl_GnRqWa9xZMQM9jXmezUpeu41HyzL READY，44资源树核验，脚本/插件稳定域名HTTP200全文一致。关闭旧腾讯净化（含其他第三方插件）及新插件对照，不叠加，异常停用V1回滚旧部署无需覆盖。官方图标未取到验证URL，不冒用。无新MitM外的远端调用。详见 [本次档案](https://github.com/zjsunsun1-eng/loon-/blob/main/development/case-studies/txvideo-independent-2026-12-25/README.md)。

## 2026-12-25 11:12 北京｜腾讯视频 V1 真机反馈及首版 MitM 规范
V1抓包时广告消失，非抓包仍有、个别视频慢；1448实包实证24响应修改、529回放无已知剩余目标。svv播放信息HTTP/1.1未完成连接与H2成功对照，未证明延迟根因或新广告域。保留V1，不盲目扩域；用户要求首次交付前完成精确MitM覆盖验收，已更新统一流程。[诊断档案](development/case-studies/txvideo-independent-2026-12-25/README.md)。

- 2026-12-25 腾讯视频独立 V2：首版V1真机抓包差异，新增3个原生广告配置开关，双实包1554回放，独立svv域名对照插件不改播放；旧版保持，待真机。[技术报告](development/case-studies/txvideo-independent-2026-12-25/README.md).

- 2026-12-25 11:25 腾讯视频：原svv MitM无改善，1451实包所有51条i.video接口有QUIC宣告，替换原辅助诊断为仅该域QUIC回退；不改V2正文/媒体。关闭抓包待真机，禁用诊断可回滚。[档案](development/case-studies/txvideo-independent-2026-12-25/README.md)。


- 2026-12-25 12:18 北京：关闭抓包实机仍有广告。12:12请求5660证实 i.video 的 MitM、QUIC头清除及信息流V2脚本命中（HTTP200、1.052秒，栏目请求）；响应正文未记录，不能据此证明广告删除成功。V2.1同订阅仅增加本地脱敏诊断：类型、长度、命令号、匹配数量、配置变化、异常类型；不记录账号/请求头/正文，无外发。三份实包1679回放输出与V2逐字节相同，24次改写，3个原有解析/运行错误仍透传，诊断开关关闭无日志。Vercel原47资源中46不变、更新插件文件并新增诊断JS，HTTP200逐字节回读。旧V2脚本保留，原插件备份见 `v2-before-diagnostic.plugin`。待关闭抓包真机日志。[证据](development/case-studies/txvideo-independent-2026-12-25/v21-diagnostic-evidence.json)。


- 2026-12-25 12:20 北京：用户要求合并自研 V2.1 与 QUIC 对照 V2，在插件 `#!date` 字段直接显示北京时间到分钟（不只在描述中）。原订阅升级 V2.2，所有脚本字节和开关保留，单域 QUIC Rule 与 HTTP 响应头 Rewrite 合并，后者单独参数控制；Loon文档未规定Rule使用Argument，故QUIC Rule固定在合并插件中，不虚称开关可禁用该Rule。旧辅助订阅可关闭，仍保留旧文件回滚。线上48资源仅一个plugin改变，HTTP200读回及SHA吻合；待关闭抓包真机诊断。无Actions。


## 2026-12-25 16:03 北京｜官方通知/专属红点
用户15:59实包1456（117请求）定位: notification/getUserUnreadNotificationsInfo 的 unreadGSNotificationsCount=1，其他四类与unreadsCount=0，isRedPointVisible=true；notificationPage/index 中 tongZhi_Mulu 的官方通知（gsAppPageName=tongZhi_GuanFang）为单独目录项。新增默认开启 official_notice 独立开关及2条精确native jq，12开关/11 Rewrite/2 Script/3 MitM；仅清官方未读数，只有其余计数明确为0才清公共红点/数字标志；保留其他业务。真实4响应及105项断言通过，余113请求不匹配；WebSocket badgeNotification握手101无帧证据，不阻断。线上旧订阅不变，Vercel dpl_rkPW7BzaB3Rj5HsC26QT4Qe4Gtmw READY，58文件中57 UID不变；插件HTTP全文回读取SHA256一致，旧JS HTTP回读SHA1一致。原版备份及测试 [记录](development/snapshots/2026-12-25/gamersky-official-notice-1603/evidence.json)，关闭开关或回滚旧部署。真机待核，无额外Actions。


## 2026-12-27 09:37 北京｜微博「我」页轮换活动整卡
09:33:06 上传 HAR 1480（11,209,668 bytes，169请求），09:32:20.364 原始 profile/me HTTP200，13项，六张 mine/card5；现行实际脚本改写后4项（个人资料＋WBTI、年度报告、跨年三卡）。IPA 16.12.3未砸壳的资源中 emodel-mytab.json 辅助识别模板，实包证实，不屏蔽整个账户接口。新增默认开启 weibo_profile_campaign：仅已证实 mine/card5、grid、组件三段、活动图片资源路径、同一活动链接在标题/主体/脚钮中一致；不依赖中文标题，不触及独立 AI/星宝开关。原包4张新判据命中（电竞旧规则已删），其余两张仍由旧推广规则处理；实机已处理响应三卡→0、账号资料保留。原始与当前各32个旧开关组合、关闭开关逐字节等价、幂等、边界、VM 共215断言。7份评论正常发生旧逻辑改写，未有确认的广告漏出证据，不改详情/评论。32开关、23 Rewrite、2 Script、1 MitM，正式订阅原地址不变。生产 dpl_DYcVtLBFYJzNDC3HNz3B5td2mAua READY，59/59 HTTP200实际字节匹配，57原非目标文件UID和字节完全不变；新脚本带版本参数；真机待反馈。旧版单文件回滚 development/snapshots/2026-12-27/weibo-campaign-0937/formal-before.plugin，旧部署 dpl_J6mj5ZnoDJkaHZgNkqK5nvZwSMQm（其他插件更新后不得整站回滚）。原始HAR、IPA和私人资料不提交。
[源码、完整回放与回滚](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-campaign-0937)。


## 2026-12-27 10:02 北京｜微博「我」模块变体优化
09:33:06 上传 HAR 1480（169 请求，SHA-256 3de0c0c5449efa8c043ae4217f2ec1285ea6e0afeb1c455a34f086199d2fcaa6）结合 IPA 16.12.3 的已验证 mine/card5 结构。原始13项中6张活动卡：旧独立活动判据命中4张，新补「无点击标题」真实变体1张（年度推荐），同一 body Wbox 链接在两个不同 Wbox 底按钮之一重复，仍须原有 card5/grid/组件/活动图联合特征，改名也可识别；任务中心不同 browser/Wbox 组合不扩大，旧独立开关保持。原始仅活动开关五张命中，8项留存；此前已改写响应三卡全部删除、账号头保留。开关关闭与09:37版逐字节等价，64组×3及额外保护共224断言；32开关、23 Rewrite、2 Script、1 MitM不动。IPA仅静态存在的 card5_1/card6/card6_1 保留放行，不猜测。正式 dpl_7SNCBxqYAJsLEsQyWvhMBvnEoYZw READY，60/60 HTTP200实际字节核验，58个原非目标资源SHA256完全不变；09:37旧脚本及单文件备份保留。真机待反馈，未改IPA/未新增拦截接口。回滚优先单插件 [旧版](development/snapshots/2026-12-27/weibo-module-1002/formal-before.plugin)，不整站回滚。
[源码与回归](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-module-1002).


## 2026-12-27 10:38 北京｜微博正文单图缩小三分之一（实验）
10:34:05 上传 HAR 1481（133 请求、9,502,180 字节、SHA256 a1fcb7caf3010ca1f06983c6b16fc042db1fbf06235a341ebae3124124b0be02），第50项（零基）为截图目标正文；09:33:06 HAR1480作为对照。两份共12个真实详情响应：8个符合普通单图，实际仅修改 large.width/height 两字段，4个其他详情完整不变；目标960×1023→640×682；原图URL及 original/largest/mw2000、largecover、首页、多图、视频及评论不改。12/12重复回放幂等，4个缺字段/异常样本原样通过。原始资源尺寸并非已证实的 UI 布局宽度；实际像素未压缩、真机布局效果待确认，可能因本地缓存或客户端等比铺满无变化。直播吧历史方案是展示模式切换，不直接移植。新开关 weibo_detail_compact_photo 默认开启，可立即关闭，旧32开关及规则不变。正式 dpl_9BsrkEQRCVckCYC8koyef9FbkzFF READY，60/60线上HTTP200字节校验，59个非目标资源完全不变。插件SHA256 048895e6a0f46c0cfa92e8f74a567efa37f8e8953f8c519bc9fa48883d373862。未改IPA/无新增MitM。回滚优先关新开关或恢复旧版单文件。 [源码与回归](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-photo-1038)。


## 2026-12-27 10:42 北京｜微博正文单图半宽/四分之一档位
用户10:41反馈2/3不明显，改两个独立开关：weibo_detail_photo_half=true（1/2）、weibo_detail_photo_quarter=false（1/4），同时开启以1/4优先，均关闭原样。沿用10:34:05 HAR1481及09:33:06 HAR1480，12真实详情×4组合共48次，8单图每档仅修改large宽高，4个其他详情不变；目标960×1023→480×512或240×256，重复回放幂等，原图URL、原图信息、多图、首页及原有32个其他开关和规则保持。仍属尺寸元数据试验，实际布局未验证，不宣称图片显示一定缩放。正式部署dpl_5pVdxKDk7SnwGyTAbzyEqjLLzZrm于10:42 READY（插件头预标10:45，实际线上时间以部署为准）；60/60线上字节校验，59非目标资源不变；SHA256 43e929c2a002bb173b5590d1012309e4f6ca629bb61d45b10206c6cb570f66e5。旧版及两个档位源码备份：[档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-photo-1042)。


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


## 2026-12-27 12:49 版本｜头条轮播 / 游戏频道快捷入口
12:44上传1485（99请求）#73、12:46上传1486（130请求）#107：2_头条列表 pageIndex=0 首元素 huanDeng，6个子项；其余24条保留。1486 #20：19_游戏列表 pageIndex=0 首元素 wangYe，contentUrl 路径 /zt/channel_navigation/banner_Channel_19_20_20260913165257.html?channelId=19；#15/#24 HTML实有游戏榜单/发售日历/优惠促销/金币预测，#83为304。直接移除父列表元素，无须拦HTML、不会留100点占位。只增 headline_carousel、game_shortcuts 两个默认开关，并入既有列表响应脚本，不增原生响应Rewrite、不抢占旧脚本；旧12开关、Rule/Rewrite/MitM及详情脚本不变。25真实响应、728旧开关逐组对比一致、2912新旧开关组合（48目标删除、2864不变）、18边界测试全过；正式Vercel 12:50:03 READY，63/63线上SHA256回读一致，原62资源仅目标plugin变化，新增版本化列表JS。真机尚待用户反馈。回滚：分别关闭新增开关或恢复上一快照 dpl_6y5V13dnijG1HhWyhi71r5GXiQDQ。 [证据与版本档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/gamersky-home-modules-1249)。


## 2026-12-28 21:48 北京｜微信净化 V1.0
HAR1500（21:31:47上传，45.2MB，811请求）首次取得两份原生公众号完整HTML及对应渲染JS；10独立开关，1 Response Script、1 MitM，采用现有 style-src 允许的CSS，不绕过CSP，不改聊天、支付、普通互动。811实包仅2正文变更、809不变；14,147 JS断言、1024静态选择器组合通过，真机未验。旧实验保留，停用旧测试插件避免同一/s脚本抢占。小程序卡片默认关闭。源码与脱敏证据：[开发与回滚](development/tests/wechat-20261228-1500/README.md)。正式订阅 https://loon-sunsun.vercel.app/wechat.plugin 待实际部署核验。


## 2026-12-29 22:30 北京｜全部现行净化模块优先审计
用户明确要求现行插件全部检查，今后优先从模块根源去广告。已实盘14个线上/自研维护插件（含奇游候选），另核对电信测试、Safari工具、退役/历史订阅不恢复。游民星空、小黑盒、直播吧、IT之家4个具备证据和回归条件的正式更新；微博、虎扑今晚已按模块更新，其余稳定或缺实际专属身份的保留，不盲删、不重复改微信MMTLS、不扩大MitM。沿用原开关/默认值/订阅/图标和依赖。171项本轮回归，Vercel dpl_4aVGC24Vx85mcY9RoEmQDxjrMucx READY、71 source UID一致（67非目标不变）、实际4订阅HTTP200全文一致；真机待验。详细每个APP的证据及限制、旧版本和回滚见 [全部插件审计](development/snapshots/2026-12-29/global-module-audit-2230/AUDIT.md)。
