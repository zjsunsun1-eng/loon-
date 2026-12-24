# 菜鸟原生禁止展示实验V3


## 2026-12-24 11:23 菜鸟热启动原生禁止展示 V3（正式可关闭实验，未真机验收）
- 11:18:49用户上传关闭插件实包 `1421_1798081972021.har`，244请求，11:12:53–11:14:52，SHA256 `cefa7f1a61bf23d25caef2bcdec8346ab009f98c072c5d98ca40c43075f1a1bc`。主开屏11:14:43原生缓存控制行与字符串false禁止标记分开；旧规则虽会改为true却删掉缓存控制行。11:14:51六个FlyAd候选无禁止标记，旧规则输出空列表。2351双开屏热、冷及总开关本已字符串false，realtimeRequestTimeout=1500，不改配置或超时。请求携带9/10缓存广告ID及1缓存素材ID，原生失效列表为空；无可靠失效ID类型验证，不自行填充或清除缓存。
- V3 复用 cainiao_warm_start_fast 默认开关：仅精确show.cn/1.0成功响应pit553，保留原生invalid_preloaded_ads、cachedControlDtoList、invalidCachedAdIds字段及内容，已有forbidSplashAdInfo只改字符串true，明确广告去掉；纯已识别开屏候选响应缺标志时按实包原生禁止控制结构合成一条无素材无追踪的禁止记录，动态使用本次时间戳，未知混合结构不添加，天然空响应保留。旧开屏规则互斥作为关闭开关路径；V2请求Script彻底移除，原请求正文、Content-Type、MitM及其他净化规则不变。15开关、21 Rewrite（互斥增加1）、0 Script、3 MitM。
- 两份旧+新共631请求范围回放，18条精确开屏响应、153断言通过：六广告变一禁止记录、原缓存行+禁止行两条保留，空响应不动，2351及未知业务/类型、所有原非热启动规则与默认值一致。未验证Loon客户端是否实际接受合成标记或消除白屏；不将离线通过等同真机修复。
- 正式 `dpl_4GwHRFJNcn23ey4H69Dr17ZPaykA` READY、稳定订阅原址HTTP200，35资源百分百SHA1/长度回读匹配，其余34个线上字节未改（内部源树额外src前缀但公开URL均正常）。旧V2部署 dpl_AyuGL7xKkVq4UYjQYdKvV8UP6m1Z、旧22:03版本 dpl_2AaEUbGwbE723nH5LhEkUboJGy1w、上一插件独立备份及请求JS历史均保留。关闭「热启动防闪白」即可恢复原开屏净化，不必关整个插件；若仍闪白，先停止实验，按真机对照确定是否App原生过渡。无GitHub Actions触发。证据、工具、回滚文件：`development/snapshots/2026-12-24/cainiao-native-r3/`。

复现：python3 test.py <11:18原始HAR> <09:36 HAR> <09:57 HAR>。原始HAR不进入公开仓库；证据仅保留计数、哈希和结构摘要。
