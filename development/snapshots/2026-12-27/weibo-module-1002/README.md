# 微博净化｜模块变体优化 2026-12-27 10:02 北京

09:33:06 上传 HAR 1480（169 请求，SHA-256 3de0c0c5449efa8c043ae4217f2ec1285ea6e0afeb1c455a34f086199d2fcaa6）结合 IPA 16.12.3 的已验证 mine/card5 结构。原始13项中6张活动卡：旧独立活动判据命中4张，新补「无点击标题」真实变体1张（年度推荐），同一 body Wbox 链接在两个不同 Wbox 底按钮之一重复，仍须原有 card5/grid/组件/活动图联合特征，改名也可识别；任务中心不同 browser/Wbox 组合不扩大，旧独立开关保持。原始仅活动开关五张命中，8项留存；此前已改写响应三卡全部删除、账号头保留。开关关闭与09:37版逐字节等价，64组×3及额外保护共224断言；32开关、23 Rewrite、2 Script、1 MitM不动。IPA仅静态存在的 card5_1/card6/card6_1 保留放行，不猜测。正式 dpl_7SNCBxqYAJsLEsQyWvhMBvnEoYZw READY，60/60 HTTP200实际字节核验，58个原非目标资源SHA256完全不变；09:37旧脚本及单文件备份保留。真机待反馈，未改IPA/未新增拦截接口。回滚优先单插件 [旧版](development/snapshots/2026-12-27/weibo-module-1002/formal-before.plugin)，不整站回滚。

## 复现
在本地私下解码 HAR #141 原始与改写内容为 original-141.json / response-141.json，执行 node --check candidate.js 和 node test.cjs。真实原始响应年度推荐的 header scheme 为字符串 null，body 为一个 Wbox URL，footer 两个不同 Wbox URL，其中恰有一个同 body；所有活动资产及组件层级判据不变。未知结构与业务内容保留。原始 HAR/IPA/账号数据不得提交。
