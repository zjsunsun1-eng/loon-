# 淘宝闪购 · 独立历史研究记录

C/B：历史用户提供 Hey-sayiwanna 的 TaobaoFlashPure.v20.js 片段（饿了么12.11+，Surge/Loon/Quantumult X 共用），提出借鉴而非仅照搬。片段说明 v20 处理订单详情地图右下角免单/开卡浮标（ALSC_ELEMAP_GAMEWINDOW，header triggerService/afterPurchaseService）、本单限时福利（order.detail.tb.window）、底部 order_detail_feeds；保留订单状态、地图、骑手、商品。原作者完整文件、许可证、实际请求结构与具体实现尚未重新取得，不把摘要当源码。

B：用户重装后无开屏广告，但开启参考插件后信息栏打开很慢；曾发「开插件.har」「没开插件(1).har」做对照。确切耗时原因和成功修复版本缺失。优先进行同版本开关对照，检查超时、过宽匹配、重复 rewrite、脚本执行和正常数据空响应，不扩大拦截；先核对许可再独立实现。正式独立订阅未核实。
