# 独立测试插件（原创、HTTP 合成数据）

不安装任何第三方脚本，不改正式订阅。插件默认关闭，无 MitM、无真实接口、无运行时外部 HTTP 请求、无存储/通知/配置动作。地址 `192.0.2.10` 是实验占位，不指向真实服务。

## Linux / Node 可复现

要求 Node（本轮为 24.24.0），不安装第三方包。进入本目录运行：

```sh
node --check compat-probe.js
node capture-fixture.mjs
node --test test-compat.mjs test-patterns.mjs
```

生成器用临时端口在 loopback 创建自己的 HTTP 服务，实际采集四个合成响应（JSON、二进制、gzip、503）；保存时移除动态头与时间，改成保留测试地址。离线 replay 只经 Node VM 运行自写的 fixture 脚本。另有纯函数的开关合并、引用完整性、事件流边界和小型测试 wire 协议。它们不是 Loon 模拟器，不解析或验证整个客户端语法。

## iPhone 验收待办（不装第三方）

在同一自有网络用 `node capture-fixture.mjs --serve <自有测试机私网 IPv4>`，不对外网开放。复制本目录实验配置和 JS 到独立测试副本，**仅在副本中**把 192.0.2.10 替换为同一实际私网地址：插件 URL 正则和 JS 精确守卫的点均须保留正则转义。加载本地资源；如当前 Loon 安装方式不解析相对路径，按官方本地插件资源能力明确加载这份同名本地 JS，不改为第三方 URL。只访问该自有 HTTP 端点。未证明 Wi‑Fi 直连/loopback 会经过 Loon，相应的路由命中结果单独记录，不调整 MitM 或证书。
 
| 路径 | 开关关闭时（对照） | 开关打开时（待真机验证） |
|---|---|---|
| /loon-lab/headers | 服务返回 received=false | 仅这个 GET 路由返回 received=true |
| /loon-lab/mock | 服务返回 404 | 仅这个路由得到自有 fixture JSON/200 |
| /loon-lab/feed | 三个正常项加一个 fixture 推广项 | 保留 1、3、4 和其它字段，核对回包长度 |
| /loon-lab/bytes | 0..255，按序 256 字节 | 字节与对照完全一致；单独确认回写 |
| /loon-lab/feed（自有 gzip 或 503 fixture） | 原样 | 503 原样；gzip 先核 Loon 实际交付表示，再对照内容/头 |
 
记录 iOS 版本、Loon 版本和 Build、安装渠道、每条状态、命中规则次数、是否截断、脱敏长度与开关重载行为。仅确认配置后再测试；不关任何信任保护。然后停新配置，检查请求回到对照。如需比较旧版，加载单独旧语法样例并显式打开其唯一一条规则；旧样例不包含 v2 mock/Rewrite 的等价保证。关闭实验后即回滚，不覆盖正式版本。
