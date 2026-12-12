# 倒数日去广告 · 独立开发记录

初建 2026-12-12。证据等级见 ../AGENTS.md 与 ../MEMORY.md。A=直接源码/脱敏结构/提交；B=真机反馈；C=历史摘要；缺失明确标记。当前 GitHub 基线：7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e。

## 源码与版本（A）
- [daysmatter.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/daysmatter.plugin) · blob `fb4beed543cdbaff73b5cf3d5a22976bcea6e7dd`

- 生产订阅：https://loon-sunsun.vercel.app/daysmatter.plugin
- #!name=倒数日去广告
- #!date=2026-12-11 18:18
- #!desc=倒数日净化：保留倒数事件、账户、同步、节假日及默认事件接口；清空网络推广、每日新闻、历史上的今天等附加内容。
- #!loon_version=3.5.4(1028)

## 当前仓库开关（A，0个）
无 switch 声明；不擅自添加。

## 需求及当前规则
倒数事件、账户、同步、节假日、默认事件保留，推广、每日新闻、历史上的今天清理。app-cdn.2q10.com/app/idays/popups 清 page_popups；honored 清 apps/grids/banner_popups/banner，badge={}、enable_dm_cam/enable_idaily=false、analytics={}；idays-cdn.../app_ad=false、on_this_day map_values([])；idaily-cdn.../api/list/v3/android_mini/zh_hans 仅 app_ver=52 清空。当前正式版本不代表未读红点已解决。
## 待解决：新消息蓝色气泡/绿色数字
HAR1199（开插件，89条）、1200（关，62条）、1201（点击，61条）历史记录；绿色数字开关插件/抓包时有时消失，关闭净化也可消失。用户点击「新的信息」进入 iCity 收件箱官方消息后数字清除。honored 的 badge 是推广字段，不能证明控制未读。dmtr/users/mine、dmtr/inbox/{id}、m/dmtr/inbox/entries/{id} 观察到二进制；launching 长度变化不代表广告字段，不要阻断同步。下一次出现新消息时先不点击，抓未读原始/开关对照，再精准定位。无新线索不重复试验。原始 HAR 可见编号，详细结构未完整恢复。

## 维护说明
完整接口正则、字段表达式、JS、图标引用和默认值以以上不可变源码及未来新提交为准。现行线上与 GitHub 有差异时先核对 SOURCE_INDEX.md，不静默覆盖。未找回的早期 HAR、完整源码版本和逐次实测记录为缺失；获得新证据后追加，勿编造。更新本文件与总档案，保留历史。
