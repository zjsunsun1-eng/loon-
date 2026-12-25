# 腾讯视频 9.05.10(25345) IPA V2 / Loon 原生路径复盘

2026-12-25 13:48 真机用户报告 V1 有效、Loon V2.9 未解决；13:52 用户进一步确认 V1 去的是片头播放广告，预加载/翻转跳转开屏仍在。13:51 截图确认播放详情大广告、周边内容广告卡、首页双列商家广告容器与空白素材。V2 复用已经真机有效的 V1，独立保留回滚。

V2 基于用户本人提供的同版本 IPA，恢复 V1 后验证整包 SHA256，独立反汇编并验证四处精确修改（新增 7 个不同字节，既有片头 3 字节保持）。
- 开屏冷热启动共用 isQADSplashEnabled：原生 SDK disabled 路径，不隐藏视图、不仅停止素材下载。冷启动正常回调/热启动禁用路径分别由真实调用点确认。
- 信息流 16/211：客户端 QNBUAADFeedBrowsingHistoryManager.isAd 的真实广告分类；只对两种类型进入 QNBUAFeedAdBlockFactory 原有 nil 路径，provider 对 nil 继续遍历其他 factory；普通块、其他类型不动。注意其他 factory/渲染机制可能重新生成广告，不能宣称所有占位去除。
- 暂停广告：native type 2 controller 进入已有禁止请求/报告/清理路径。未验证本地缓存 UI 是否残留。
- 中插、浮层及其他广告尚未找到足够证据安全修改。本版不调整奖励广告、登录、清晰度、会员购买、视频媒体、DRM，也不改签名/权益。

ZIP CRC、4793/4793 条完整及权限、内容差异均通过；仅主 Mach-O 变化，必须用户重新签名后安装。**V2 真机验证尚未完成**。不能以离线检查等同所有广告已去除。

## Loon：沿原生逻辑研究
原生 AB 配置按 QADTabManager 的 boolValueForKey/integerValueForKey 路径读取，包含真实键 iqad_splash_forbid_splash、iqad_video_vid_free_time_by_second、iqad_video_live_pid_free_time_by_second；低设备禁用选择 disableSplashAdInLowLevelDevice。另外 VBCardRetireManager.loadTABConfig 读取 card_retire_config_v1（enabled/native_cell_classes/vl_card_types），原生 retire gate 跳过构建相应控件。真实读取今天 10:53（1445，1025）、11:09（1448，529）、11:22（1451，125）三份 HAR，共1679请求；按 Content 对原始文本/Base64/gzip 导出的内容搜索上述七个键均 0 命中，config.ab.qq.com/tab/GetTabRemoteConfig 共3对，暂无可证实可控网络入口。现有 V2.9 不改变；不得把原生成功等价为网络层成功，不盲加域名、伪造配置、本地缓存或会员权益。

原始 IPA、HAR、访问凭证、会话资料、截图均不入库，只保留必要技术证据与重建脚本。未触发部署或 GitHub Actions。

## 14:08 真机反馈
用户实际首次打开 V2 正常且广告去掉，但第二次打开 APP 失败。V2 不满足稳定验收，不应作为正式稳定版。具体表现（闪退/卡启动/签名系统弹窗）未确认，不能将失败直接归因于某个补丁。保留 V1 作为已知片头有效回滚基线。后续迭代分别排查开屏 SDK 原生启动状态、广告卡 nil 及缓存恢复、暂停广告回调等，不重复无证据扩大修改。需要真机复测多次冷启动、热启动、清晰度/跳转、播放页面。
