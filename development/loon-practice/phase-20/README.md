# 第二十阶段 · 异步脚本生命周期与请求响应协作

按 [START](START.md) 完成独立离线验收。没有外部业务请求、HAR 回放、代理配置修改或 iPhone 真机。全部输入为自造显示数据，未操作账号、权限、会员、支付、私人会话。

## 组件

- [async-lifecycle.js](async-lifecycle.js)：注入时钟、调度器、配置代与模拟 transport；绝对逻辑截止时间、只接受当前尝试首个回调、错误有界重试、过期/失效原样放行；每个已返回清理函数每次尝试恰一次且终态先发布再调用外部清理。失败原因可诊断但不携带原敏感内容。完成观察者抛错不会重开；物理取消、硬超时、host.done 的实际提交受宿主能力限制，不是 JS 能强制保证。
- [async-cache.cjs](async-cache.cjs)：Node 有界异步缓存，same key / same generation single flight、TTL 精确边界、LRU、显式换代、超时和关闭无旧回填，限制真实未完工作（含 noncooperative draining）。超时不能强行停非合作 loader，未结算仍占并发额度；因占满而 safe busy 优于无限重试。scope 由调用方决定，禁止不同业务或用户状态混用。只承诺字符串小值，Node AbortSignal 模拟而非 Loon 取消 API；重试由生命周期层统一决定，缓存本身不暗中重试。
- [correlation.js](correlation.js)：仅显式人工合成 id、scope、generation；一次性读取、TTL、tombstone、容量、重开/时钟倒退/异常存储防护。存的是 0–100 的演示显示值而非正文、请求头、账号。没有稳定关联 id 或原子存储证据时不使用。此实现是单写者同步模型，不能在不同 Loon Script 进程间宣称 CAS；遇写失败不返回业务值。禁止使用 URL/时间戳/列表位置猜测同一请求，禁止额外添加业务头。优先使用 Response Script 已公开的 request context。
- [mock-host-bridge.js](mock-host-bridge.js)：三个代理 API 形状的注入模拟（Loon/Surge $httpClient 回调，Quantumult X $task.fetch Promise）；超时单位分开，2xx 整数状态及短文本检查，异常返回空改动对象而不是空 body。只绑定保留的 .invalid 演示 URL 和提供的 mock，无真实网络或 Loon host 安装；QX 完成映射只是模拟，版本证据见矩阵。Loon 无可靠 timer cancel 文档承诺；逻辑取消/幂等守卫与宿主资源释放区别对待。

## 测试口径

| 类别 | 最终结果 |
|---|---|
| 合成虚拟时钟/存储 · Node 真实引擎 | 36/36（生命周期26、关联10） |
| 同样夹具 · Linux JavaScriptCore 真实引擎 | 36/36，结果一致，不重复算不同样本 |
| Node 专用合成缓存 / host 桥接真实定时器 | 12/12、9/9 |
| 独立测试 | 生命周期原10/10（初版7/10）、新5/5（V2首轮4/5）；缓存9/9；关联23/23。合计47组，修复后原夹具回归不伪装成未知样本 |
| 综合回归 | 5/5：直接复用固定的 P18 参数适配与 P19 二进制/编码，含 false、无效参数/编码、未知协议、过期代及原样放行 |
| 真实 Linux Node 生命周期压力 | 20.034 秒，83,232 次模拟任务、恰 83,232 次清理、0 失败，结束无计时器残留 |
| 真实 Linux Node 缓存 burst 与 soak | 847,872 + 808,192 次逻辑调用、实际加载并发峰 16；0 结果错配/重复/遗留，含有意 busy/timeout |
| HAR/ iPhone | 0/0 |

性能数值及分布见 [PERFORMANCE](PERFORMANCE.md)，错误与回滚见 [FAILURES](FAILURES.md)。这些是实际引擎、定时器、本地存储模型上的合成工作负载，不是实际网络、Loon或iOS性能；无设备不标真机通过。

## 复跑

```sh
node ../phase-18/node-run.cjs async-lifecycle.js async-lifecycle.fixture.js lifecycle-result.js
python3 ../phase-18/jsc-run.py async-lifecycle.js async-lifecycle.fixture.js lifecycle-result.js
node ../phase-18/node-run.cjs correlation.js correlation.fixture.js
python3 ../phase-18/jsc-run.py correlation.js correlation.fixture.js
node --test async-cache.test.cjs mock-host-bridge.test.cjs combined-regression.test.cjs
node async-lifecycle.blind.cjs "$PWD/async-lifecycle.js"
node async-lifecycle-fresh.blind.cjs "$PWD/async-lifecycle.js"
node async-cache.blind.cjs "$PWD/async-cache.cjs"
node correlation-blind.cjs "$PWD/correlation.js"
node lifecycle-stress.cjs
node async-cache-bench.cjs
```

真实代理差异见 [COMPATIBILITY](COMPATIBILITY.md)。保留此前虎扑直播吧等全部真机待办。正式代码、用户开关、MitM、Vercel 不改；现有每日版本任务继续启用。

[前二十阶段能力覆盖盘点](COVERAGE.md)及[第二十一阶段计划](../phase-21/START.md)已建立。
