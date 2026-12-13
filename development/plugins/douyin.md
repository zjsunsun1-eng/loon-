# 抖音净化 · 独立开发记录

2026-12-13 16:28（北京时间，用户本地时间）。首轮需求：隐藏首页顶部频道栏（经验/精选/热点/同城/团购/商城/直播/关注/推荐等，具体保留项尚未指定）；隐藏直播间右下角游戏推广卡片，保留视频、直播及正常交互。

## HAR 1231（A，本次实际解析）
文件 7,219,168 字节，12条请求：lf3-static.bytednsdoc.com 的支付授权/加载动画 JSON 8条（4个资源重复，HTTP200）；直播 thirdgame FLV 3条（2条200、1条302；涉及 pull-flv-t1.douyincdn.com、pull-flv-q26.douyincdn.com、zz5-pull.yirujs.com）；另有不相关 txvideo.plugin 请求404。未捕获可识别的顶部频道配置、直播间业务信息或推广卡片数据响应。不能把 thirdgame 视频流当广告接口拦截，否则可能使直播黑屏。未上传原始 HAR、完整 URL 查询参数、账号/设备/请求头。

## 当前判断与下一步
顶部频道栏可能有网络配置，也可能依赖客户端原生布局；尚不能确定。公开参考 ac54u-mobile/Aweme 的顶部频道隐藏依赖 iOS Hook，而非 Loon 规则，不能视为网络方案已成功。直播推广可能由进房配置、实时消息（WebSocket/二进制）或独立推广接口提供，尚无本次证据。优先抓包前彻底退出 APP、开启完整记录与正确 MITM（仅目标接口，确认现有规则没有排除），重新打开首页停留后停止并导出；第二份从进入直播间之前开始、等推广卡片出现后停止导出，保留业务请求与响应而非仅视频流。若两个抓包仍缺业务响应，再诊断 QUIC、证书、过滤、长连接/缓存，不能盲改所有主机或支付/视频。先不要点击游戏推广或进入下载页面。

状态：待补有效抓包；没有足够证据制作独立规则，本轮未生成测试版、未部署、未修改正式插件。后续有明确接口再制作两个独立开关，具体默认及保留频道以用户需求为准。

## HAR 1232/1233（第二轮，A）
实际解析：1232 7361字节、3请求（QQ SDK get_sdk_config 两次、无关插件更新一次）；1233 21593422字节、15请求（12条 thirdgame FLV，包括IP形式及CDN域名、1条DNS、1条插件更新、1条QQ SDK）。均无可见抖音核心业务配置/推广接口。优先诊断Loon记录过滤、HTTPS解密和QUIC，先核对用户当前设置；不要阻断直播流。本轮无新规则或部署。

## HAR 1236（第三轮，A/B）
用户此前多次开启抓包出现视频报错、业务接口缺失，临时 [General] disable-udp-ports = 443 后反馈正常。实际读取1236，共306请求。支持QUIC回退假设，未作严格多变量隔离。POST aweme.snssdk.com/aweme/homepage/combine/ 请求体为base64封装的Zstandard（magic 28b52ffd），实际用libzstd解压成功。home_tab.data_hash与响应 home_tab.data.tab_data_hash_v2 相同，响应 status_msg=已有相同数据。请求 home_tab.user_tabs、showing_tabs、tabs 各含 homepage_home.sub_channels，标识 homepage_hangout、homepage_mediumvideo、homepage_pad_hot、homepage_nearby、homepage_groupon、homepage_mall、homepage_tablive、homepage_follow、homepage_hot_container（内有 homepage_hot、homepage_square）。其它底部tab保留。没有完整服务端返回schema，不能直接编造响应。请求体压缩且可能受签名约束，不能直接按普通JSON改写。webcast.amemv.com/webcast/setting/ JSON data.gamecp_setting_filter_config.filter_rules 包含 not_douyin_game:{rule_key:biz_type,rule_value:[1,2]}、is_ad:{rule_key:is_ad,rule_value:[1]}；filter_config.gamecp_entrance_forbid_config.rules=[[not_douyin_game],[is_ad]]。实际布尔逻辑和覆盖范围尚未确认。gamecp_reserve_explain_card_timer_config.is_open_timer_introduce_card=false；live_component_system_para.stage_game 两目标组件均0，不能凭0/1猜测。进房为protobuf，websocket 101。下一步优先定位可安全匹配的游戏组件数据及完整频道配置；不阻断视频、支付或进房。未部署。

- 抖音独立测试V1：关闭 gamecp_explain_card_tag_status_enable (true→false) 与 gamecp_promote_card_ui_style_config.atmosphere_view_enable (1→0)，两个默认开启的独立开关，仅匹配 webcast.amemv.com/webcast/setting/；保留其余字段，未验证真机或整个卡片隐藏，不修改频道请求。订阅 https://douyin-clean-test.vercel.app/douyin.plugin，部署 dpl_AijVLbNMjFpedVYndQJh2QhrkVKg，READY/HTTP200；源码 development/tests/douyin-v1.plugin，提交 0344a64657e465a2c90100097d145dcb4a51c9f9。待用户重启抖音观察卡片及直播播放。其他正式插件未动。

- 抖音 V1 图标更新：引用 Apple CDN 官方抖音 APP 图标，规则/开关不变，订阅地址不变。源码 development/tests/douyin-v1-icon.plugin，提交 74d4d7242a677f7530d3c127ca037057a7b5a5d8，部署 dpl_CKCoRvdECptRtvMcR1pkv7FeMMgL，核验 undefined/HTTP 200，源码一致=true。真机测试仍待反馈。

- 抖音 V1 真机反馈：卡片仍在。重新读取 HAR1237 共580请求，两次 setting HTTP200，tag=false、atmosphere=0、feature=0，入口过滤配置仍原样。V1仅证实字段改写，未实现卡片隐藏。V2 独立实验：保留V1两个开关和图标，增加默认开启入口过滤开关；仅当原 is_ad.rule_value=[1] 且 forbid rules=[["not_douyin_game"],["is_ad"]] 时改为 [0,1]，其他字段不变。假设布尔型广告标记0/1均可匹配禁止条件，实际逻辑与范围未知；观察正常游戏入口是否受影响，异常关闭新增开关。不修改直播流、频道或正式插件。源码 development/tests/douyin-v2.plugin，提交 bf1b823cb82b778d901510ee3ca92be7e5a40c1f，部署 dpl_CY44HjiuReZfAYiKafZhhY5YoS6e，READY/HTTP200，在线一致=true。待真机验证。

- HAR1238 真实读取 62,581,678 bytes /384请求。V2 setting 返回 is_ad.rule_value=[0,1]、tag=false、atmosphere=0；用户截图卡片仍在，V2界面失败。两份 enter_backend 59334字节响应采用十进制长度+LF+protobuf帧，分别第14/15号（零基）帧含 backend_cardinfo_request，路径 2/1/2/2/1/1/1/5/20 为JSON，card_type=5、mp_id存在、extra.start_btn_text=立即玩。V3新增默认开关，仅对精确匹配的卡片删除路径2/1/2/2/1/1/1，重算祖先和帧长度，保留未知字段/其他帧，异常放行。JS使用Loon官方binary_body_mode及$response.body。保留V1/V2开关仅为独立测试对照，未证实有效。未执行JS实包回放，待真机验证。源码 development/tests/douyin-v3.plugin、development/tests/douyin-v3-card.js；提交 f17f431742b7abef1dbb55b605a7105e5580fb98、a575af2b0bf9daced8c1861e925b3f87e99d9434；部署 dpl_FazPefhvGQURsqEKRFhV6VS1geFn，READY，线上文件一致=true。不修改正式插件或视频流。

- HAR1239 实际读取 68,143,309 bytes /395请求。用户确认V3游戏推广卡片消失。4次 enter_backend HTTP200，其中两份非帧响应23199字节，另两份帧响应56492/56493字节，各含 backend_cardinfo_request 一次；四份均未发现 UTF8“立即玩”。两次 setting tag=false、atmosphere=0、is_ad=[0,1]。V3整体真机成功，但不能仅凭此证明JS单独有效。V4精简验证版移除V1/V2三个配置开关及Rewrite，保留V3 JS原样及图标、订阅地址、单个默认开启开关。源码 development/tests/douyin-v4.plugin，提交 9a4f64f29c672e3c02833d9f33ed4ef75df8e3c8，部署 dpl_52Mnq8M2Yr38tiRotQnTNatX6avZ，READY，线上两文件一致=true。V3成功回滚点 dpl_FazPefhvGQURsqEKRFhV6VS1geFn。待V4真机确认，失败可恢复V3；频道隐藏仍未解决。

- 2026-12-13 晚：用户反馈V4期间直播游戏推广重新出现，确认MitM及插件均开启；此前抓包播放错误在关闭MitM后消失，精确故障域名未定位，UDP443并非唯一因素。按用户明确要求将独立测试订阅回滚至原V3部署 dpl_FazPefhvGQURsqEKRFhV6VS1geFn；线上 plugin/JS HTTP200且与历史GitHub源码完全一致。V3四个默认开关、原图标及JS均恢复，V4保留备份 dpl_52Mnq8M2Yr38tiRotQnTNatX6avZ。待用户同一直播间重新测试；此前V3成功不代表稳定去除。未更改其他插件或全局MitM设置。

- 2026-12-13 晚补充：用户确认同一直播间恢复V3后仍有推广；Wi-Fi及5G普通请求记录均搜不到 enter/enter_backend；关闭插件时推广也曾不显示。此前V3界面消失仅是观察结果，不能认定规则造成，撤回稳定成功判定。需在广告实际出现时做开关对照并检查JS命中/删除日志及响应，区分动态下发、缓存与解密问题。当前不修改部署。
