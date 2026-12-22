# 印象笔记净化 · 独立开发记录

初建 2026-12-12。证据等级见 ../AGENTS.md 与 ../MEMORY.md。A=直接源码/脱敏结构/提交；B=真机反馈；C=历史摘要；缺失明确标记。当前 GitHub 基线：7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e。

## 源码与版本（A）
- [yinxiang.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/yinxiang.plugin) · blob `bd08a0f0dc14191a5a5777247bdd80a3e57888d3`
- [yinxiang_promo.js](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/yinxiang_promo.js)
- [yinxiang-icon.png](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/yinxiang-icon.png)
- 生产订阅：https://loon-sunsun.vercel.app/yinxiang.plugin
- #!name = 印象笔记净化
- #!date=2026-12-11 18:18
- #!desc = 去除首页会员推广横幅；试验隐藏我的页面推广红点。不修改笔记、账号、会员权益和同步。远程 JS 自动加载。
- #!loon_version=3.5.4(1028)
- #!system = iOS,iPadOS

## 当前仓库开关（A，2个）
| 键 | 默认 | 说明 |
|---|---|---|
| hide_banner | true | 去除首页会员横幅 |
| hide_badge | true | 隐藏我的推广红点（试验） |

需求：首页会员推广横幅及我的推广红点（试验），保留正常笔记、账号、同步、会员权益。早期本地 JS 用户确认能安装/使用（B/C），逐项最新真机结果缺失。
app.yinxiang.com/edam/user POST HTTP200，Thrift 二进制响应。JS 先验证 Uint8Array、长度、0x80010002 版本/消息类型、RPC名长度与边界，保留原序列 ID。getMarketingPromotionCardV4（hide_banner）、getMarketingPromotionActivityListV3（hide_badge）：仅 field0/list<struct>/stop 精确结构，非空改空成功列表。getMarketingPromotionActivityEntry：匹配精确13字节尾部两布尔字段结构，修改推广入口标志；不匹配原样放行。无网络调用、不记录用户数据、不存储，异常 fail open。布尔参数要求与现有 Loon 实现一致。不要当普通 JSON 清除。
红点仍试验，回归同步/笔记/账号/正常通知、会员功能；二进制必须比较协议头/字段/长度，不猜固定偏移。

## 维护说明
完整接口正则、字段表达式、JS、图标引用和默认值以以上不可变源码及未来新提交为准。现行线上与 GitHub 有差异时先核对 SOURCE_INDEX.md，不静默覆盖。未找回的早期 HAR、完整源码版本和逐次实测记录为缺失；获得新证据后追加，勿编造。更新本文件与总档案，保留历史。


## 2026-12-22 19:44 顶部促销入口
[源码及报告](../snapshots/2026-12-22/yinxiang-topbar-1944/README.md)；顶部实际推广图像已匹配用户截图，精确清空两个顶栏展示配置别名，未扩大MitM；当前用户正常模式可否解密配置域名及客户端渲染待真机验证。底部智能推荐展开为会员升级推广，当前证据未支持安全移除整个原生栏，原样保留。


## 2026-12-22 20:39 北京｜印象笔记常态 MitM 精确补充
用户20:37:46同意仅新增 `config.app.yinxiang.com`。19:51:09 HAR证实旧规则清空2个展示字段，175字段不变；用户实际抓包开/关对照支持普通模式未正常解密。只改插件日期及一个域名；原两开关、jq、JS、其他29资源完整保留。63组离线、公开配置回放及30/30线上匿名字节回读通过。部署 dpl_HVSFZAso1kisc8QR8DxSRJMuib2f，源 a6932ccdc011051ef5fcd981937498bc3cd14718，SHA256 99cddfd8f4532fa4cf8ce6e46b024f79d6bdf54dc795189e1ea7b24ee2e91db9，原版19:44可按目标文件回滚。关闭抓包真机验证待用户确认，底部智能推荐仍无安全证据。
[源码和证据](../snapshots/2026-12-22/yinxiang-mitm-2039/README.md) · [部署回读](../snapshots/2026-12-22/yinxiang-mitm-2039/DEPLOYMENT-READBACK.json)
