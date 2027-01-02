# 直播吧隐藏新版本提醒（2027-01-02 18:52 北京）

2027-01-02 18:52 北京：直播吧隐藏新版本提醒。18:47:24上传HAR1569完整105条，另对照08:09:10 HAR1564（318）、09:38:59 HAR1566（134），共557条，/ios/ 独立版本检查4个原始200正例均返回7.0.6与截图弹窗一致，客户端7.0.0；实际无更新状态对照 version_code=7.0.6 返回 update=stop、tip=false，非猜测。仅新增 hide_update_popup 默认ON，将可选提示的两个状态值改为服务器已实证的 stop/false；保留真实版本、说明、App Store链接及其他字段；整删扁平专用响应会损害手动更新和解析，故字段级例外。4/4原始门禁回放、22个同主机真实业务响应路由排除、真实无更新响应幂等；98→99开关、110→111 Rewrite，1 Script、13 MitM不变。正式 dpl_Hvs7fUkQ9M1u9hWKXzUuYQ5Mq4bo READY，原订阅不变，72/72线上HTTP200及UID一致，71非目标不变；真机待验。旧部署 dpl_5BArhKGR3GskNJjFjvajrzZ2qdtC，关闭新开关或仅恢复原插件；原始HAR不上传。

[脱敏凭证](receipt.json) · [现行源码](../../../../zhibo8.plugin) · [旧源码](https://github.com/zjsunsun1-eng/loon-/blob/78cc425544525cd11e9b62797f5d8c820c13d175/zhibo8.plugin)
