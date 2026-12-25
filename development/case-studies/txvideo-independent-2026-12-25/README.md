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
