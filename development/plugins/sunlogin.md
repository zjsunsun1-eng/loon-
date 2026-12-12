# 向日葵红包提醒净化 · 独立开发记录

初建 2026-12-12。证据等级见 ../AGENTS.md 与 ../MEMORY.md。A=直接源码/脱敏结构/提交；B=真机反馈；C=历史摘要；缺失明确标记。当前 GitHub 基线：7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e。

## 源码与版本（A）
- [sunlogin.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/sunlogin.plugin) · blob `31ba2bbb12568fbae9bf84269461fa85afb0128f`

- 生产订阅：https://loon-sunsun.vercel.app/sunlogin.plugin
- #!name=向日葵红包提醒净化
- #!date=2026-12-11 18:18
- #!desc=清空设备列表红包提示数据，保留其他服务字段
- #!loon_version=3.5.4(1028)

## 当前仓库开关（A，0个）
无 switch 声明；不擅自添加。

目标：设备列表红包、未使用红包/相关推广提示净化，不影响远程连接、设备列表、账户服务及购买。历史用户确认上传保留；精确逐轮测试记录缺失。
slapi.oray.net/service/used：当 datas 为对象时，仅将 expire_content 设为含空 service_content、coupons 的原结构；coupon_count/notify/expire_notify=0，content/highlight={}、coupons=[]。其余 datas 保留。不是取消用户实际权益或阻断远程连接。正式版无独立开关（以当前源码为准）。
后续回归：设备连接、正常服务与账号数据；不做大范围域名拦截。

## 维护说明
完整接口正则、字段表达式、JS、图标引用和默认值以以上不可变源码及未来新提交为准。现行线上与 GitHub 有差异时先核对 SOURCE_INDEX.md，不静默覆盖。未找回的早期 HAR、完整源码版本和逐次实测记录为缺失；获得新证据后追加，勿编造。更新本文件与总档案，保留历史。
