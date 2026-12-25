# 腾讯视频净化独立自研 V1



## 2026-12-25 10:54 北京｜腾讯视频独立自研 V1（新版实包）
- 用户更换腾讯视频版本，报告第三方原方案实际失效，要求不完全复用。原始 HAR 1445，10:53:53上传，84,996,182字节、1,025请求、抓取10:40:03–10:41:01；仅私有原件读取，公开仓仅结构、汇总与自研代码，不上传个人数据或原始媒体。
- 从本次数据独立推导 5 条精确 Protobuf 路径、JCE 129278 真实广告列表及 129513 原生开屏配置。保留原生空广告状态及非目标字段，未知格式透传，不改请求、会员、授权或播放资源。
- 1025条实包逐条回放：22响应精准变换、32信息流/详情广告组件移除、16非空广告扩展恢复为原生空结构、4条真实播放广告移除且保留6空广告状态、4份开屏配置修改；387开关检查及22幂等回归，通过独立协议重解码；76影音请求逐字节不改。真机未验证（包括本地缓存、播放器等待及暂停广告），APP版本号未从样本可靠提取。
- 独立测试订阅 https://loon-sunsun.vercel.app/txvideo-independent-v1.plugin；原R2/画质及其余42个资源UID不动，新部署 dpl_GnRqWa9xZMQM9jXmezUpeu41HyzL READY，44资源树核验，脚本/插件稳定域名HTTP200全文一致。关闭旧腾讯净化（含其他第三方插件）及新插件对照，不叠加，异常停用V1回滚旧部署无需覆盖。官方图标未取到验证URL，不冒用。无新MitM外的远端调用。详见 [本次档案](development/case-studies/txvideo-independent-2026-12-25/README.md)。

## 结构与策略
- i.video.qq.com 根 POST：严格检查9/0x30 trpc封包、长度、头/体解码。详情页只移除专属于 AdFeedInfo 的模块（1.2.5.1.4），首页列表广告模块（1.2.1.10.2.2.2.5.1.4）和轮播明确 _ad_insert_mix_block（1.2.1.4.2.1.10.2.2.4），保留正常组件原始字节。4.1.2/8.1.2的非空 AdResponseInfo 改为原生type-only Any，与实际757/838/869空广告对照一致。
- iacc.qq.com 根 POST：从样本76/503识别129278列表tag2的type4真实广告及ad_prepost_mix_exposure/ad_creative_id/ad_duration/ad_vid组合，保留type3 ad_prepost_mix_empty，不靠命令号单独判断。校验外层帧与gzip封包、内层长度、JCE列表数、未知字段，变换后重新解码。
- 129513四个实包明确 splashConfig.splashAdClose=false、enableHotLaunchSplashAd=true，独立开关仅反转这两项；不猜其他配置；真机开屏行为仍未证。未处理未证 iacc.rec、125848、素材CDN、缓存、暂停广告或会员特权。不要将此结果视为全部广告已去除。
- 测试命令：在仓库根目录执行 `node development/case-studies/txvideo-independent-2026-12-25/test.cjs /path/to/1445_1798166400085.har`，原始HAR只在用户私有文件库。不执行第三方脚本。使用先前自主通用wire.cjs作独立验证器，部署脚本是新编写的 Uint8Array 实现且无外部依赖。
- [官方 Loon Script API](https://nsloon.app/docs/Script/script_api/)：binary body、gzip/ungzip（build>=988）、response body接口；不是Loon真机实测。

## 2026-12-25 11:10 北京｜真机 V1 首次反馈及抓包状态差异
- 用户反馈平时仍有广告、开启抓包时广告消失，个别视频加载慢。实际读取 11:09:03 上传的 1448 HAR：58,516,807 字节、529 请求。Loon 记录 V1 两脚本共177次调用（151 + 26），24条 modifiedResponse=true（12 + 12），五个129278调度响应四条已改为3个type3空状态、一条原生空列表，两个129513均为 false/true；实际确认抓包状态的 V1 命中与广告结果。
- 使用现有 V1 回放该已改写抓包：529条、150完整 tRPC、0残余已知目标需再改写、177总开关关闭检查、352非目标保持、45影音资源保持；不是关闭抓包时的真机证据，也不是全部广告归零证明。
- 值得注意的播放连接：svv.video.qq.com /getvinfo 有5条已完成HTTP/2 200（220–256ms）与3条HTTP/1.1 100-continue（12,938/14,847/29,360ms），后者没有完整最终响应头，记录显示客户端关闭；其中一条与23ms后的H2请求正文完全相同，另两条与同一播放参数组相关。可能是重试/并行连接或客户端等待，不能以连接总寿命认定实际首帧延迟，也不能说V1导致。此域不在 V1 MitM 或 Script 内，实际播放元数据同时包含完整视频、DRM/授权结构，不能盲目改写或将 `al` 音轨列表误认广告。
- config.ab.qq.com 实包是配置/报告协议，rdelivery 返回密文配置，playproxy 两条资源列表为空；未取得可证实的额外广告模块或可安全处理的缺失域名。先不扩大 MitM、不改当前V1，不封媒体 CDN；保留下一次非抓包场景记录验证。用户另明确今后新插件首版须完成 MitM 覆盖验收，已写入 WORKFLOW/AGENTS/USER-PREFERENCES。

## 2026-12-25｜V2 原生广告缓存与传输实验
用户要求继续。以1445/1448实包129513原生配置为依据，V2继承全部四个原生开关，新增三个可各自关闭的默认开启实验开关：`feedAdConfig.enableFilterCachedFeedsAd=true`（需feed开启）；`insideVideoAdConfig.enableVideoCache=false`（需video开启，仅广告配置分支）；`splashConfig.isQuicNetworkFrame=false`（需splash开启，仅开屏广告传输）。既有129278列表策略和所有其他字段不变。没有证实这些开关在真机一定控制缓存和广告传输；保持独立订阅可撤销。
双实包1554条：关闭三个新增开关与V1逐条字节相同；6个129513响应改写精确三字段、48独立组合检查、24截断透传、165播放/影音对照逐字不改；既有逻辑前后等价。V2 MitM仍仅i.video.qq.com、iacc.qq.com。
另提供独立诊断插件，仅MitM svv.video.qq.com，无Script/Rewrite/Rule，不更改播放请求、响应、DRM或权益；只在V2关闭抓包仍有广告或卡顿时启用单变量对照。证据表明5个H2成功响应和3个100-continue未完成连接，并未证明新增域名会修复。异常关闭诊断插件，即撤回新增解密范围。
V2订阅 https://loon-sunsun.vercel.app/txvideo-independent-v2.plugin ，诊断 https://loon-sunsun.vercel.app/txvideo-playback-mitm-diagnostic.plugin 。V1及之前版本保持不变，勿叠加两套净化；关闭V2、启用V1回滚。新部署 dpl_3F4ozx3cQw6zxvLxF5x57e377dNR READY，47个资源，原44 UID全部相同，3个新增稳定URL HTTP200且全文一致；无Actions。图标仍未取到已验证地址，未冒用。
测试：`node development/case-studies/txvideo-independent-2026-12-25/test-v2.cjs /path/1445_1798166400085.har /path/1448_1798167930230.har`，原始HAR只保存在私有库；[回放结果](v2-evidence.json)。真实关闭抓包效果、启动延迟未验。

## 2026-12-25 11:25｜V2 + svv MitM 真机失败；QUIC 单域对照
11:22:36上传的1451 HAR 32,342,611字节、125请求，实际抓包11:21:06.585–11:21:15.262。用户确认V2与原svv域名诊断并开仍仅抓包时去广告、视频慢。实包中 V2 实际改写6条（i.video 5、iacc 1）；51条i.video根POST均为HTTP/2且响应头`Alt-Svc: quic=":443"; ma=1209600;`。这是服务端提供 QUIC 路径的实证，非抓包状态的QUIC实际流尚未取得。svv三条HTTP/2 200，无改写；此前只增加svv未解决。
本次只替换原独立诊断订阅为「腾讯视频 QUIC 对照（诊断 V2）」：移除无改善的svv MitM，精确`AND,((DOMAIN,i.video.qq.com),(PROTOCOL,QUIC)),REJECT-NO-DROP`与HTTPS根POST成功响应`Alt-Svc: clear`；仅i.video域名重复声明现有MitM。不拦CDN、其他QQ域名、媒体、正常TCP/HTTP2、账号及授权。目标是排除QUIC绕开HTTP改写的竞争假设；抓包状态的样本不能证明真机关闭抓包后QUIC命中或播放加速。官方规则依据 https://nsloon.app/docs/Rule/logic_rule/ 、https://nsloon.app/docs/Rule/protocol_rule/ 、https://nsloon.app/docs/Policy/ 。125实包URL筛选51目标、74非目标；9合成域名/协议条件核验，不冒称原生引擎实测。
线上部署 dpl_EyXTqc1VQ7SoaQoeoK8rcNtacm1Q READY；47资源、原46字节UID未变，单一诊断文件HTTP200全文回读，V2净化原样。旧诊断源码见本档案 `svv-mitm-diagnostic-v1.plugin`，不需要恢复可直接关闭诊断。用户更新现有诊断订阅即可，关闭抓包测试；不能承诺一定解决。无Actions。证据：[1451](quic-diagnostic-evidence.json)。


- 2026-12-25 12:18 北京：关闭抓包实机仍有广告。12:12请求5660证实 i.video 的 MitM、QUIC头清除及信息流V2脚本命中（HTTP200、1.052秒，栏目请求）；响应正文未记录，不能据此证明广告删除成功。V2.1同订阅仅增加本地脱敏诊断：类型、长度、命令号、匹配数量、配置变化、异常类型；不记录账号/请求头/正文，无外发。三份实包1679回放输出与V2逐字节相同，24次改写，3个原有解析/运行错误仍透传，诊断开关关闭无日志。Vercel原47资源中46不变、更新插件文件并新增诊断JS，HTTP200逐字节回读。旧V2脚本保留，原插件备份见 `v2-before-diagnostic.plugin`。待关闭抓包真机日志。[证据](development/case-studies/txvideo-independent-2026-12-25/v21-diagnostic-evidence.json)。


- 2026-12-25 12:20 北京：用户要求合并自研 V2.1 与 QUIC 对照 V2，在插件 `#!date` 字段直接显示北京时间到分钟（不只在描述中）。原订阅升级 V2.2，所有脚本字节和开关保留，单域 QUIC Rule 与 HTTP 响应头 Rewrite 合并，后者单独参数控制；Loon文档未规定Rule使用Argument，故QUIC Rule固定在合并插件中，不虚称开关可禁用该Rule。旧辅助订阅可关闭，仍保留旧文件回滚。线上48资源仅一个plugin改变，HTTP200读回及SHA吻合；待关闭抓包真机诊断。无Actions。
