# 运行时 API 证据矩阵（2026-12-22）

| 运行时 | 官方可确认 | 未确认/限制 |
|---|---|---|
| [Loon Script API](https://nsloon.app/docs/Script/script_api/), [Script v2](https://nsloon.app/docs/Script/script_v2/) | $httpClient callback(error,response,data)，status；单次 HTTP timeout 毫秒、默认5000，与 HTTP Script timeout 20秒/其他300秒独立。HTTP 保持原始请求/响应用 $done({})，非 HTTP 另按文档完成；$persistentStore 字符串读写、返回布尔；auto-cookie 仅同次执行。 | 未承诺 timer clear 可靠、回调必到、物理网络取消、CAS/跨脚本共享原子性、稳定请求对 ID；不得假设这些能力。权限可单独关闭。|
| [Surge](https://manual.nssurge.com/scripting/api.html) | callback 形状近似；HTTP timeout 秒默认5；HTTP 空输出不修改，显式 abort 方终止。 | 不由 Surge 对重复 done 的处理推断 Loon；不假设两者存储实现及取消一致。|
| [Quantumult X 官方 sample.conf](https://github.com/crossutility/Quantumult-X/blob/master/sample.conf) / [sample-task.js](https://github.com/crossutility/Quantumult-X/blob/master/sample-task.js) | $task.fetch Promise，statusCode；同一 HTTP 对的 request/response sessionIndex 一致，区别 TCP 记录序号；$prefs 按键访问。| sessionIndex 仅证实其文档范围，无跨重启/全局唯一承诺；不猜参数类型或 Loon 同名字段。Mock QX 完成调用不等于原生验证。|
| Linux Node 24.24.0/V8 13.6.233.17-node.66 | 实际 JS、定时器、Promise、AbortSignal（合成输入） | 非 Loon |
| Linux JavaScriptCoreGTK 4.1 lib.so.0.11.10 | 实际 C API：纯 JS 36 项 | 没有宿主计时/HTTP，不是 iOS JSC |
| iOS Loon 3.5.4(1028) / TestFlight 3.5.5(1033) | [App Store](https://apps.apple.com/us/app/loon/id1373567447) 公开 3.5.4不显示 Build；[官方1033](https://t.me/LoonNews/2104) 是部分 HTTP/2 大响应修复，基线保持1028 | 真机未测 |

Loon v2 每侧最多选一个 HTTP Script；请求或响应在该侧匹配正文 Rewrite 可抑制同侧 Script，提前终止响应可能抑制后续执行；Header Rewrite 不必抑制 Request Script。按官方规则，不凭配置接线推定真实执行或进程共享。

## 现有资料

一期源码研究：淘宝 [xingjiu29 固定稿](https://github.com/xingjiu29/Taobao/blob/e8b131df74eb1a75244f9781a3d934f89b84bce8/Taobao.js) 有 1 Request/4 Response 加分离路由；天猫 [固定稿](https://github.com/xingjiu29/Tmall/blob/4dc73f0c73de55163c9db17afdb04f7fe58664c6/Tmall.js) 1 Request/2 Response 与协商 Rewrite；知乎 [固定稿](https://github.com/xingjiu29/Zhihu/blob/ca8fd27a2767c0d12a276eb09ce8999de461d317/Zhihu.js) 3 Request/5 Response，配置与上下文缓存分责；星巴克 [固定稿](https://github.com/xingjiu29/Starbucks/blob/aea568caa4e75d09662bfd8d9541ced9590e8928/Starbucks.js) 多入口分派。读原一期档案而非运行第三方。官方 Loon 的 Response Script 能读取 $request.url/method/headers/body 等，但未提供同一请求的稳定 exchange id 承诺。P3/P14/P16 真实案例亦未证明跨脚本存储原子关联。故本阶段不从旧 HAR 猜识别符，不发真实请求，不新造出站头。

## 真机待办

独立测试环境才逐项观察：不同 Build、HTTP 及 Generic/Cron 完成、脚本层/HTTP 层超时、回调丢失或重复、响应先后以及权限拒绝，确认执行顺序和原数据。仅无账号的本地自造业务；不得扩大正式 MitM、改用户权限或安装未经确认实验。没有独立设备时，保留待验而非模拟通过。
