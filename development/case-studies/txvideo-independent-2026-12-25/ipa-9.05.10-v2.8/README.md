# 腾讯视频 9.05.10：客户端静态解析及 JCE 双链路实验
2026-12-25 13:18 北京，V2.8。仅用户提供的同版砸壳 IPA，原始 IPA、二进制、HAR、登录信息均不入档。

## 已验证的材料
- Drive 文件 250,304,859 字节，SHA-256 `64521fd42228fe791f5da3891fd75426ea84c37aa9307032f0ac7205df0dbd1e` 与 Drive 元数据一致。
- CFBundleIdentifier com.tencent.live4iphone，9.05.10 (25345)，主二进制 432,044,752 字节。13 个 Mach-O，均见 LC_ENCRYPTION_INFO[_64] cryptid=0。ARM64 Mach-O sections + chained-fixups pointer format 6，Objective-C metadata 解析得到 46,674 个类/分类记录、583,882 个方法条目（含类/实例方法；不是全部 Swift/C++ 函数）。
- 通过 ARM64 反汇编、Objective-C selector stubs 与调用交叉引用，区分字符串、直接调用、配置条件、实包响应和真机结果。只读静态分析，不执行、修改或重签 APP。

## 已证实的客户端调用
| 功能 | 方法与实验证据（文件偏移） |
|---|---|
| 片头调度 | QADVideoADPlugin.loadDataWithRequestInfo: @0xb6b97b0，先 QADVideoSDKCallUpPreloadManager.useCallUpPreloadWithRequestInfo: @0xb6b97d4，然后 QADPreloadPreAdManager.usePreloadWithRequestInfo: @0xb6b9800，命中分别进入预加载路径；否则 @0xb6b9834 requestAdWithRequestInfo: |
| 片头订单预加载 | QADPreloadPreAdManager.usePreloadWithRequestInfo: @0xb676bc0 仅非直播、adType=1，按 videoId+fmt 获取 cacheResult，检查 isTimeValid、hasValidOrder；usePreloadData... 消费后 removeCacheWithRequestInfo:。 |
| 独立预加载开关 | QADAdConfigManager.enableCallUpPreload @0xb3b240c 读取 insideVideoAdConfig.enableInsideAdCgiForward；实包已经 false。QADPreloadPreAdManager.preloadPreAdEnable @0xb675b70 通过 helper @0xb6788d8 读取 QADTabManager boolValueForKey:，真实键 iqad_video_preload_pre_ad_enable，QADTabConfigFactory @0xb4caa58 默认 false；远程 AB 值未知。 |
| 旧缓存开关非订单控制 | QADVideoCacheHandler.covertVideoAdUrl: @0xb6c117c 调 enableVideoCache，针对广告视频素材 URL/本地缓存分支；maxVideoCacheCount 默认30是素材数。QADOrderCacheManager.updateFilterCacheOrderDiction: @0xb60ea38 则是独立历史订单筛选列表容量，达到阈值移除首条，不等同于现有片头订单缓存主动清空。V2.6 将素材上限置零失败与此一致。 |
| 真实播放广告命令 | QADVideoAdModel.getJCERequestCMD @0xb6b6e48 调 QADJceCmdAdapter.adInsideVideo；Adapter 初始化 NSDictionary @0x17404a98，键 adInsideVideo 的 NSNumber payload 0xf8fe=63742。实包服务响应信封命令 0x1f8fe=129278。adCommonConfig payload 0xf9e9=63977，对应129513。125342 不属于此静态命令表。 |
| 域名动态路由 | VBJCERequestTool.requestDomain: @0xb0f9a08 读 VBJCEServiceABImpl.jceDomainMap，后者 @0xb0faa40 取 ios_jce_map；若 cmds 包含当前请求或 '*'，调 jceCloudDomain。VBNetworkDomainManager.jceCloudDomain @0xd8e5ca8：env mode0=tacc.video.qq.com，mode1=graydiff-acc.video.qq.com，其他=iconn-acc.video.qq.com。trpcDomain @0xd8e5d08 同一分支 mode0=t.video.qq.com、mode1=pre.video.qq.com、其他=i.video.qq.com；当前实包确实是 i.video，所以生产候选 iconn-acc，不能把前两种测试环境域名盲目拦截。默认 JCE 域 iacc.qq.com 由 VBNetworkDomainManager.defaultDomain @0xd8e5bd8 和 IPA QLBase.bundle/urlInfo(_ats).res 交叉确认。 |
| QUIC 真实选择 | VBJCETask.sendUniCmdRequest: @0xb0fc3f4 设置 requestDomain，@0xb0fc570 调 shouldTryToUseQuicForJCERequest:requestDescription:，@0xb0fc57c setShouldTryToUseQuic:。QLQuicManager @0xd7e38fc 先 isActived，按 cmdId 调 QLQuicTabConfiguration.shouldUseQuicForJCEReqWithCmd: @0xd7e1ff8。使用 allJceReqEnabled + jceBlackList / jceWhiteList；配置取 ios_nx_netframework_compatible.quic （@0xd7e279c），冷启动 once 缓存。VBUniCmdHTTPConfig.setShouldTryToUseQuic @0xb914108 更新 protocolStrategy。 |
| 旧猜测 | iacc.rec.qq.com 字符串附近为直接上报路径；1445/1448 实包观察为 ReportService/ReportJ 与 GetTimeJ，非已证实的广告下发。lives.l.qq.com / news.l.qq.com 是原生配置默认广告相关域名，但三次实包未找到片头下发，未拦截。 |

## 实包交叉检查
- 10:53:53、11:09:03、11:22:36 三份历史抓包（1445/1448/1451）总 matched 532 次。i.video 分别257/151/51条。未见 iconn-acc/tacc/graydiff-acc；所以云端分流存在已证实，当前正常模式是否命中仍未验证。
- 实包 cmd129278 9 次：1445 两个有广告列表，各删除2条类型4，保留3条非广告；其余已为空或3条非广告；cmd129513 六次（1445/1448）。旧版已能正确改写上述实包。
- 正常模式 V2.4 诊断头显示 cmd125342 检查1713字节不改写，证明脚本和二进制输入正常，但并非实际片头响应。此前 12:43 和后续用户明确有广告。
- 远程配置 rdelivery /v3/config/pull 响应为 cipher_text；未在三份实包明文发现上述 AB 字段。不能凭静态默认值认定真机远程状态；不解密、不随意清空密文、不改其它业务配置。
- 未证实 QUIC 是唯一原因，也未证实云端域在本设备当前启用；预加载/缓存命中也是可能因素。

## V2.8 最小对照
只在现有一个订阅中补主 JCE iacc.qq.com 及生产候选 iconn-acc.video.qq.com 的精确 QUIC 拒绝回退（非整域拦截）；后者增加 MitM 和可关闭的根路径 POST JCE 结构校验脚本，解析失败原样透传。原净化核心不变；诊断记录 route=primary/cloud/feed。既有 i.video QUIC 规则、所有旧开关保留；网络层规则无独立参数开关（官方文档仅支持 Script/Rewrite 参数），若变慢可回退整插件。未修改支付/登录/清晰度权限或媒体资源地址。
- [Loon 协议规则](https://nsloon.app/docs/Rule/protocol_rule/)；[策略](https://nsloon.app/docs/Policy/)；[Plugin](https://nsloon.app/docs/Plugin/)
- 532 条真实请求与 V2.4 body 字节对照全同，24 条实际原核心改写。将已有73条主 JCE 实包仅替换 URL 为云端候选做离线路由重放（8 修改与原主域一致），73 份坏包自动透传，诊断关闭和存储异常均不影响 body。**重放不是真实云端请求。** 未实测设备正常模式，不能称广告已去。
- 回滚：原 V2.7 插件另存，单独导入并关闭 V2.8；不得双开。若新方案仍失败，优先检查真实正常模式 route/last-play，而非继续添加泛域名。没有运行或修改 IPA。
