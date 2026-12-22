# P30 B｜陌生合成音频展品目录：版本、双层压缩与二进制保真

按 [冻结开题](https://github.com/zjsunsun1-eng/loon-/blob/0960453d7f06246bd131b0c89c74391b0a08078a/development/loon-practice/phase-30/START.md) 和独立出题方公开协议实现。Internet 保留域仅为归属标识，实际测试两个本地 HTTP/1.1 hop（固定 127.0.0.1）及独立 client；没有访问外部域、帐户、购买、私聊、音频内容或 iPhone。ARC 是本次自造 TLV，不是第三方协议，不应拿 Protobuf/gRPC 实现套用。

## 决策与边界

- 仅完全匹配协议给出的 synthetic GET、确切版本路径、状态 200、完整 octet-stream、显式编码与固定版本 manifest 时验证。不用 Query/缓存键/ETag 猜版本。v1 identity+ARC1；v2 的应用顺序 gzip, br、解包反向，ARC2。每次捕获无共用内容缓存；fixtureConfig 的 manifest digest 只是本地已知合成协议绑定（不是实际远程发布、签名、设备装载或功能证据）。调用侧必须提交可信的当前代及 expected generation，由动态 gate 另外负责；这里完全相等才能进入变换。没有在线资产加载或跨进程 CAS。
- 有界完整体解析：wire/decoded 各256 KiB、每帧64 KiB、至多1024帧含终止；字节标记和唯一终止必须精确，任何未知单体的有限原始 span 保留，任何已知 placement 的矛盾/malformed TLV、重复 tag、坏终止、越界、未知 version 都拒绝整个体。识别仅 type65 的四个单字节精确标记，任一不同值/额外 tag/保护或链接标记保持，不能把结构相似当推广。若所有原有 nonterminal 都是可删，保持完整非空目录。
- Span 输出按头、存活帧（含不可解释的未知帧）和原终止严格字节重组，无 stringify 或谈精度的理由。第二次遍历独立核对每个存活原 frame 的长度/顺序/字面字节，并重新验证产出无目标。对两层压缩新编码实体必须重新解包比对完全相同的验证后内容，保留合法编码应用顺序而不承诺改动后压缩字节相同。旧 [P19 pipeline](https://github.com/zjsunsun1-eng/loon-/blob/0960453d7f06246bd131b0c89c74391b0a08078a/development/loon-practice/phase-19/compression-pipeline.cjs) 提供受限解码与输入消费检查；未将其他阶段特定 schema、正则或业务字段移植进来。
- Envelope：no-op/故障还可访问时，返回精确输入体与头对象引用；链接/条件/Range、206、304/HEAD、未知 Scope、格式或摘要/签名/trailer/no-transform/授权风险不编辑。变换后保持 MIME/编码/Vary、重算 coded body 长度，去旧验证器和范围/framing 杂项、no-store，防旧 representation 复用。 [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html) 与 [RFC 9111](https://www.rfc-editor.org/rfc/rfc9111.html) 规定内容编码顺序、条件及缓存语义；[RFC 9112](https://www.rfc-editor.org/rfc/rfc9112.html) 传输分块不是编码层。套接字不提供完整原输入或代理未承诺 trailer 转发时报告明确合成502，无伪造成功；对全体完整保持结果不声称新 hop framing 字节一致。没有重定向跟随、没有下游业务请求、无共享原始数据日志。
- 技术选择：原生精确 URL guard/开关可做粗筛，但当前无法用通用 jq 或字节正则可靠识别有界二进制和依赖字段，也不假设 native Loon 提供 Node Buffer/zlib或逐帧回调。 [Loon Script API](https://nsloon.app/docs/Script/script_api/) 写体后宿主负责相关 framing 头；Node 宿主工具不代表 Loon。项目1028 基线、1033 TestFlight分别记录。未知/保护/未完整路径无生产启用。回滚仅停用本次自有本地 gateway/实验，历史稳定版本、Vercel、MitM、用户开关均不改变。

## 开发复现和证据等级

- 放置 archive-catalogue.cjs、archive-wire.cjs、测试及压力文件在 phase30 同目录，保留 phase19 已固定依赖。执行 **node --test archive-catalogue.test.cjs**，**node archive-pressure.cjs**。本轮在 Node v24.24.0 Linux 加载同样模块字节。10 个直接开发组加 1 个真实 localhost 双跳组（其中11个客户端观察：6编辑、4保留、1有意断流）：开发合计 11/11。初次双跳 HTTP400，由 Node 请求用了扁平 raw header 数组却未显式包含自有上游 Host，修正为固定 localhost 上游而非透传用户 Host；保留初始 10/11 日志。没有调低断言。
- 固定开发压力 512 个 localhost 请求，显式 schedule 并发上限8，实际仪表高点4，无超载覆盖。128 编辑、320 保持（含坏压缩体、条件、范围、无变换、接近路由）、64 预设源显式不可观察且准确 502；观测错配0，结束 live/upstreamRequests/inboundSockets 各0。p50/p95/p99=5.100/11.245/41.534 ms，进程 maxRSS=92036 KiB，短时单机。不能作为长期并发、同负载内存改进、真机或物理设备通过。独立未见盲测由验收方另报，不将此数当独立。
- 真 HAR 新回放、iPhone、H2/H3、外部资产部署、实际 App 识别：均未测。保留 P24–29 所有遗留。代码没有署名、内容或 API 签名的绕过。
