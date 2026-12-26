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

## 2026-12-27 06:54–07:00 北京｜星球未读绿色数字对照
- 真机：重装后绿色「1」仍在（06:54截图，尚未点击）；07:00用户确认点进星球后消失。说明不是单纯旧安装缓存，也不是已净化的推广 badge 本身；未证明具体服务端字段。
- 06:54 上传 HAR1478（390767字节，38请求，SHA256 `6e200dcd90c4932a0c8ca0e5171006073b296b784ba81ca87ae2f9d94d2b3521`）：3次 honored HTTP200/228字节，实际 badge={}、apps/grids/banner/popups 已清空；3次 icity-sync /api/v2/dmtr/common/launching HTTP200/application/clhaze，6064字节，正文高熵非JSON，三次SHA不同，不能据此推导未读字段。
- 06:59 上传 HAR1479（409134字节，29请求，SHA256 `7878f0a992ccff7eae6553ef1fa086fc2b069e8f23a9b2045f5a755d8dd584c9`）：2次 honored 与前包相同，badge={}；launching、foreground 各6064字节，仍application/clhaze；没有新增可识别的 inbox 请求或明文未读字段。不能断言点击一定无联网或确切加密字段。
- 现有5条Rewrite和3个MitM全部保留，禁止整段清空或阻断 icity-sync、节假日、账户和同步。下一步若用户提供合法本地 IPA，优先定位原生星球角标绘制/显示，仅隐藏角标、保留入口、正常通知与数据；未提供IPA、未制作插件、未真机验证修复。原始HAR不上传、无凭证入档。
