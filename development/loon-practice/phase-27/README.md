# 第二十七阶段｜完整 HTTP 链路与信封安全、性能对照

固定 [START](START.md) a1f6fe86c554daa634fe7b47ff2527dc54291043。本阶段所有 HTTP 仅自有 127.0.0.1 临时监听、合成展示内容；没有访问实际 App/账号/私聊/购买接口，无未审第三方 jq/JS/正则执行。正式插件/MitM/Vercel/用户设置完全不变。

## 新组件
- `envelope.cjs` 接收完整、明确 entity-coded（host 已解传输 framing，尚未解内容编码）的原始 header pair/实体，严格限定可信单写者、GET 200、精确实验 URL、完整 JSON/UTF-8。无可靠 CL 或已完整 dechunk 的 TE:chunked（须观察空 trailers）、冲突/重复字段、头有控制字符、未知内容编码/重复字段、条件/Range、私有或签名摘要、no-transform、其他状态/方法/路由均保留原信封引用。明确的 gzip/deflate/br 有界至三层，按原编码顺序重新编码并独立解回，核对新实体；不得再解已解压体。
- 已知完整体匹配且实际变更时，移除 TE/旧 ETag/Last-Modified/Age/Expires/Warning/Accept-Ranges/连接专用字段，重新计量**编码后的** Content-Length，设置 no-store，保留类型、编码、Vary。CDN/surrogate 独立缓存指令、真实/声明 trailer 或完整性摘要不改。不是原生代理规约实现；不能用合成 200 代替真实断流。Node HTTP/1.1 host 只返回已完整 entity-coded，HTTP2/3另列未测。
- `wire-loopback.cjs` 真 localhost 原点和 client，保留 rawHeader/actual trailer/completeness，输入过大、截断/中断或超时记录不可观察，不伪造原样或成功。在源实际收到完整体后才传给 envelope。
- `gateway.cjs` 真双跳 origin→局部网关→独立 client；成功编辑返回真实新头和实体，未命中保留可观察原实体和端到端 headers，连接 framing 属新 HTTP hop；源断流无完整实体，以明确 502/空体/禁止缓存报告实验故障，不称原请求原样。固定仅 loopback 合成路径，绝不跟随重定向外域或转发登录数据。
- `transaction-validator.cjs`、`system-lab-optimized.cjs`：原 P26 guard 与独立 P13 证明仍在。优化独立扫描原始一次，验证精确不变的外部片段、保留值的原始 token 和数组 delimiter grammar；不使用 JSON stringify 伪造精度。非交叉目标追踪偏移，重叠目标落回完整原独立扫描；不删必要保护。基线/优化各自固定本机文件 manifest（非密码学作者签名或手机加载），互换拒绝；`fixtureConfig({engine:'optimized'})` 显式试验，默认 baseline。

## 验收结果与明确界线
| 验证层 | 结果 |
|---|---|
| 独立盲测 | 21 个独立组：信封原9（两引擎各9）、新增引擎3、事务验证5、实际本地 wire4；v2 origin再跑4为旧夹具回归，不重复计独立 |
| 实际 Node/V8 事务校验器 | 1,360 合成 parity；完整 P26 vs 优化 1,387 个合成输入逐字节和结果一致（开关/畸形/精度/保护/identity/gzip） |
| 实际本地 HTTP 原点捕获／信封校验 | 5个初版 capture-only + v2 integrated 8/8（其中原5复跑）；最终 v3 source 独立重跑8/8 |
| 实际原点 capture+处理压力 | 8,014 次 (并发8)，4,018 变换，1,142 预期不可观察传输失败，零 oracle 错配；资源 drain 后0 socket |
| 真实双跳 origin→gateway→client | baseline/optimized 各21个完整观察事务，7变换/13正常保留/1源不可观察，7个正例返回编码实体逐字节一致；并发8各128请求零校验失配，关闭后双端0 socket |
| 相同负载性能对照 | 640 次完整大型体 Node 测量，8个新进程，AB/BA、相同样本、同并发1，零正确性失败 |
| 新真实 HAR／iPhone Loon／HTTP2/3 实机 | 0／0／0；历史只读取已有授权的报告证据，未重读私人原始抓包 |

无新增业务端实际广告精确率。实际合成测试以所有被批准目标、保护行、明确头信封和返回字节作为 oracle；观察场景零误删/漏删/头体不一致，不推断全部真实 App 或非支持范围。传输错误不是回退成功返回原体，必须区分。

## 大响应性能，质量门槛（不虚报内存优化）
197514 字节相同解码体、原 P26 600+600行、每次153个目标、80轮/格、10 warmup。
| CPU p50 ms（两个顺序块） | baseline | optimized |
|---|---:|---:|
| identity | 18.847–18.919 | 12.266–13.157 |
| gzip (7197B wire) | 19.955–20.083 | 12.523–17.773 |
| 峰值 RSS KiB identity | 133344–135688 | 135736–141412 |
| 峰值 RSS KiB gzip | 150620–151700 | 149832–151720 |

CPU p95 identity old38.616–62.162 vs27.314–27.835，gzip30.184–33.890 vs23.113–28.191；p99离群、见原始八组JSON。wall p50/p95/p99 与 CPU、RSS 全部在 transaction-optimize-bench.json；进程生命周期高水位并非对象精确内存或 Loon 脚本实际占用。优化确实降低 CPU 中位耗时，但 identity 最坏 RSS +约6.1%，gzip 接近，**未通过内存改善门槛**。保留 baseline 为默认、优化版研究隔离；不删除安全扫描或失去精度。28阶段继续查字符串/对象/Buffer/GC峰值、资源预算并以真实同负载衡量。
实际 local wire integrated 压力 p50/p95/p99=4.575/30.238/31.158ms，CPU user/system=5125.822/815.432ms，process maxRSS 202308KiB，含预期注入故障30ms。双跳 baseline/opt 样本均通过，日志包含时延和累计峰RSS；同一进程先后运行不能作为独立进程 memory 对照；以隔离进程结果为准。

## 重跑（原仓库相邻依赖，不执行正式代码）
```sh
cd development/loon-practice/phase-27
node --test wire-loopback.test.cjs wire-envelope.test.cjs
node gateway.test.cjs
node transaction-validator.test.cjs
node transaction-validator.blind.cjs ./transaction-validator.cjs ../phase-13/data/data-policy.cjs ../phase-26/guarded-display.js
node engine-blind-wrapper.cjs envelope.blind.cjs envelope.cjs baseline
node engine-blind-wrapper.cjs envelope.blind.cjs envelope.cjs optimized
node engine-fresh.blind.cjs ./envelope.cjs
node wire-loopback.blind.cjs ./wire-loopback.cjs
node transaction-optimize-bench.cjs parity
node transaction-optimize-bench.cjs baseline identity 80
node transaction-optimize-bench.cjs optimized identity 80
node transaction-optimize-bench.cjs optimized gzip 80
node transaction-optimize-bench.cjs baseline gzip 80
```
真实环境 Node24.24.0 Linux x86_64；官方规则证据 [HTTP政策](FORMAL-HTTP-POLICY.md) 与 [loopback实现](WIRE-LOOPBACK.md)。未重复执行旧 jq 或全部跨引擎旧单测；P26相关真实引擎结果单列，不当本轮通过。

## 回退与下一阶段
正式 39 个资产保持字节不变。实验不用导入手机；取消实验并维持基线即可回退，不重装、不清配置。P24四个无v JS及微博个人页源版本证据、P25三未知语法/复杂regex缺口、P26内存与历史所有真机待办仍未解决。每日Loon官方追踪已核验 active。下一阶段[并发资源与内存门槛综合实战](../phase-28/START.md)继续以实测而非阶段数为目标。
