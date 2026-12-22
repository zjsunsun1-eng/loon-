# 协议边界与代理能力证据（2026-12-22）

| 格式 | 权威依据与含义 | 实验范围 |
|---|---|---|
| SSE | [WHATWG HTML §9.2](https://html.spec.whatwg.org/multipage/server-sent-events.html#parsing-an-event-stream)：UTF-8，LF/CRLF/CR，空行事件派发，多个 data 拼接及 id/retry 语义 | 有界完整输入、保留精确非目标原字节；EOF未派发内容保持原样而不删 |
| NDJSON | [NDJSON spec](https://github.com/ndjson/ndjson-spec#33-parsing) UTF-8 JSON 行，LF/CRLF；空行是否忽略须有规定 | 保留空行、未知键、原始数字字面；不把 JSON array 当 NDJSON |
| HTTP/1.1 | [RFC9112 §7.1](https://www.rfc-editor.org/rfc/rfc9112.html#section-7.1) chunked framing、终结及 trailers；不是应用消息 | 仅无扩展/无 trailer 严格子集，诊断读取，不写回 |
| HTTP/2 | [RFC9113 §6.1](https://www.rfc-editor.org/rfc/rfc9113.html#section-6.1) DATA、stream multiplexing，DATA 无应用消息对齐保证；非 HTTP/1.1 chunked | 未实现 H2 传输帧解码 |
| HTTP/3 | [RFC9114 §7.2.1](https://www.rfc-editor.org/rfc/rfc9114.html#section-7.2.1) QUIC stream 上的 DATA，与 gRPC/SSE 边界不同 | 未实现 QUIC/H3 传输或代理抓取 |
| WebSocket | [RFC6455 §5.4](https://www.rfc-editor.org/rfc/rfc6455.html#section-5.4) fragmentation、消息与控制帧 | 未实现 WebSocket 帧拦截或修改 |
| gRPC | [gRPC HTTP2 protocol](https://github.com/grpc/grpc/blob/master/doc/PROTOCOL-HTTP2.md) 1 byte compression + 4 byte length 应用 envelope，DATA 边界不保证消息对齐，status/trailers 有独立语义 | 只读未压缩 5 字节合成帧，模拟展示修改保留其边界。不处理真实交易/状态/压缩 flag1 |

### 代理能力矩阵

- [Loon Script v2](https://nsloon.app/docs/Script/script_v2/) 与 [Script API](https://nsloon.app/docs/Script/script_api/)：requires_body 等待完整 HTTP body、binary_body_mode 只是表示，文档提供整体 body 与 H2 trailers 字段，未确认真正逐块回调/传输帧修改/反压 API。新语法从 983；项目正式 3.5.4(1028)，App Store [3.5.4](https://apps.apple.com/us/app/loon/id1373567447) 无 Build；[3.5.5(1033)公告](https://t.me/LoonNews/2104) 是特定 HTTP/2 大 Request Script 返回截断修复，不构成流式 API。
- [Surge HTTP Response Script](https://manual.nssurge.com/scripting/http-response.html)：requires-body 明确整体解压 body 缓冲、max-size 保护；header阶段不能返回 body。其 trailer API 不证明支持 chunk callback，H1 body 重写由宿主 reframe。
- [Quantumult X 官方 sample.conf](https://github.com/crossutility/Quantumult-X/blob/master/sample.conf) 公开正文/头改写字段，未取得逐帧拦截证据；不把 Surge、QX API 移植成 Loon 能力。
- Node 24.24.0/V8 13.6.233.17-node.66 的 Readable、异步迭代器、native zlib/Brotli、定时器仅 Linux 实验实际运行。Linux JavaScriptCoreGTK 4.1 shared lib 0.11.10 只验证纯 JS 文本分帧；没有宿主接口。不是 iPhone/真实代理验证。

真实流量中的 frame 边界和顺序需要已授权场景的明确定义；没有可靠序号时不能自动猜测丢失/乱序，实验通过已知完整原始输入核对检测。无限流不可等完整 EOF 后才改写正常业务；在 Loon 未确认流式 API 的情况下不接管该类流。

### 历史证据

一期[淘宝档案](../../third-party-research/phase-1/reports/Taobao.md)（[上游固定来源](https://github.com/xingjiu29/Taobao/blob/e8b131df74eb1a75244f9781a3d934f89b84bce8/Taobao.js)）只观察有限单 data 行 SSE、LF/CRLF 与 UTF-8 计长，非流式/reconnect 验证。旧抖音档案有两条私有 length+LF+Protobuf 形态记录，不具备本轮相匹配可用的展示 schema、分片时间和安全边界；不读取原始私有流量、不复用为本轮回放。本阶段真实 HAR 0。没有真机时保持未知。

### 真机验证线路（待办）

只在独立测试机/已授权自有本地模拟端点、确认具体 Build 后，先核对完整体触发/读取长度，分别观察 H1/H2/H3 与 SSE/gRPC 结束行为（WebSocket 仅确认宿主支持的实际入口），不引入新真实目标、不扩大正式 MitM。长流未知时只读或原样放行；验收必须区分传输终止和业务帧。不能把完整体/抓包/Node Readable 当 Loon 能实时拦截的证据。
