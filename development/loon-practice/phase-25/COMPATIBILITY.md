# P25：规则语言与代理运行时证据

2026-12-22 北京。正式 App Store 3.5.4 未公开 Build；项目冻结 1028，官方 iOS TestFlight 3.5.5(1033) 另列，不自动升级。原每日官方跟踪任务已核验 active，下一检查2026-12-23 08:30 北京，不重复建立。

- [Loon Rule](https://nsloon.app/docs/Rule/) 与 [域名](https://nsloon.app/docs/Rule/domain_rule/)：整体域名规则优先/DNS失败后的IP规则/其他顺序与来源，不直接用文档中的设备性能数字代替本次测量。DOMAIN-WILDCARD Build1008+，不假设能够转换为普通后缀。HTTP规则仅 HTTP(S)；逻辑规则3.1.7+，NOT不得假设同 Rewrite。插件策略白名单及省略默认 DIRECT 见 [Plugin](https://nsloon.app/docs/Plugin/)。
- [Rewrite v2](https://nsloon.app/en/docs/Rewrite/rewrite_v2/) 978+、[Script v2](https://nsloon.app/en/docs/Script/script_v2/) 983+，旧式 Script URL 默认不分大小写；转换保持旗标、数据类型、捕获范围、原执行顺序。Rewrite 同阶段全匹配；Script 同阶段首匹配，正文 Rewrite 抑制对应 Script。条件包括请求方法、URL、头部/状态和参数，不是正文解析器。
- [Surge Body Rewrite](https://manual.nssurge.com/http/body-rewrite.html) 明确先正文 Rewrite 后 Script、Script 读到改写后内容；不同于 Loon 已匹配正文 Rewrite 抑制对应 Script。不能盲目移植。 [Quantumult X 原作者配置](https://github.com/crossutility/Quantumult-X/blob/master/sample.conf) 仅静态理解配置格式。参数/脚本 API/拒绝/Mock/编码不自动转换；目标引擎、权限和客户端证据不充分时保留原文。
- Loon 1028/1033、旧设备、Surge/QX 真机均 0。真实 Node v24.24.0、Linux JavaScriptCoreGTK C API，仅执行原创合成夹具；没有真实 Loon 解析器或 UI 测试。正式权限未变更。
