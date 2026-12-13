# Loon 当前开发交接索引

每次新聊天接手或继续一轮开发，先读本文件，再通过 GitHub API 直接读取下列对应记录。每轮更新后维护这里的路径、当前版本、待处理项和状态，不以搜索索引代替直接读取。

| 项目 | 当前版本 | 交接记录 | 下一步 |
|---|---|---|---|
| 跨聊天即时交接测试（仅模拟） | 第一版 | [tests/handoff-sync.md](tests/handoff-sync.md) | 读取原始校验码与模拟反馈，继承第一版制作第二版候选源码；仅回复，不写入第二版、不部署 |

正式插件的状态见 [PROGRESS.md](PROGRESS.md)，不得把模拟测试当作正式开发。未来新增未完成任务时加入独立行，并链接实际源码、JS、测试反馈与部署记录。结束后更新状态及历史链接。

### 2026-12-12 · [GPT 翻译会话 0.33](plugins/gpt-session/README.md)

独立本地辅助模块，模拟验证通过，待 iPhone 加密读写及刷新恢复测试。未更改正式订阅。

### 2026-12-12 19:26 北京时间 · [GPT 翻译会话](plugins/gpt-session/README.md)

0.34 沿用 0.33 本地辅助模块。真机面板显示加密读写通过、本机登录已恢复及模型列表。尚未验证令牌到期后的自动续期和双路提速。仅记录反馈，部署不变。

### 2026-12-13 · [抖音净化](plugins/douyin.md)
首轮 HAR 1231 缺频道/游戏推广业务响应；待补首页冷启动与进直播间前开始的两份抓包。未制作或部署测试版，保留所有现有项目。

### 抖音第二轮抓包
1232/1233 实际读取，仍缺业务接口；待核对抓包记录范围、MITM、QUIC设置。详见 [douyin.md](plugins/douyin.md)。未部署。

### 抖音1236突破
UDP443禁用后用户反馈抓包及播放恢复；306请求；已解压 homepage/combine POST Zstandard 请求，取得真实频道ID；webcast/setting 已取得游戏入口过滤规则，语义仍待确认。详见 [douyin.md](plugins/douyin.md)。未发布测试版。

- 抖音独立测试V1：关闭 gamecp_explain_card_tag_status_enable (true→false) 与 gamecp_promote_card_ui_style_config.atmosphere_view_enable (1→0)，两个默认开启的独立开关，仅匹配 webcast.amemv.com/webcast/setting/；保留其余字段，未验证真机或整个卡片隐藏，不修改频道请求。订阅 https://douyin-clean-test.vercel.app/douyin.plugin，部署 dpl_AijVLbNMjFpedVYndQJh2QhrkVKg，READY/HTTP200；源码 development/tests/douyin-v1.plugin，提交 0344a64657e465a2c90100097d145dcb4a51c9f9。待用户重启抖音观察卡片及直播播放。其他正式插件未动。

- 抖音 V1 图标更新：引用 Apple CDN 官方抖音 APP 图标，规则/开关不变，订阅地址不变。源码 development/tests/douyin-v1-icon.plugin，提交 74d4d7242a677f7530d3c127ca037057a7b5a5d8，部署 dpl_CKCoRvdECptRtvMcR1pkv7FeMMgL，核验 undefined/HTTP 200，源码一致=true。真机测试仍待反馈。

- 抖音 V1 真机反馈：卡片仍在。重新读取 HAR1237 共580请求，两次 setting HTTP200，tag=false、atmosphere=0、feature=0，入口过滤配置仍原样。V1仅证实字段改写，未实现卡片隐藏。V2 独立实验：保留V1两个开关和图标，增加默认开启入口过滤开关；仅当原 is_ad.rule_value=[1] 且 forbid rules=[["not_douyin_game"],["is_ad"]] 时改为 [0,1]，其他字段不变。假设布尔型广告标记0/1均可匹配禁止条件，实际逻辑与范围未知；观察正常游戏入口是否受影响，异常关闭新增开关。不修改直播流、频道或正式插件。源码 development/tests/douyin-v2.plugin，提交 bf1b823cb82b778d901510ee3ca92be7e5a40c1f，部署 dpl_CY44HjiuReZfAYiKafZhhY5YoS6e，READY/HTTP200，在线一致=true。待真机验证。
