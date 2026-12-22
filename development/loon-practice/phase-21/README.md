# 第二十一阶段｜多帧响应、分片与增量数据安全处理

完成 [START](START.md) 的离线实验，不是真实流式代理部署。所有修改对象均为自造显示协议，无账号、购买、会员、私有会话或真实生产流。没有可核验的真实流式抓包/业务 schema，实际 HAR 回放 0、iPhone 真机 0，旧真机待办保留。

## 组件

- [stream-framer.js](stream-framer.js)：增量接收 SSE/NDJSON 整体诊断输入，逐块扫描边界、UTF-8、JSON 和预算；保存切片/目标记录范围，不在 EOF 前输出修改。调用方必须独立持有完整原始 Uint8Array；finish 逐字节核对所有编号块与原体，丢失、重放、乱序、变更、截断或取消即原样放行。块编号由自有实验提供，不宣称真实代理给出可靠编号。SSE 支持 LF/CR/CRLF，保留 id/retry/comment/多行 data/未知/结束标记；NDJSON 按 UTF-8 行，保留数字原字面、空行与顺序。仅精确合成 demo.promo + synthetic-display 的孤立显示记录可删除，额外字段、重复键及控制信息不删除。上限 256 KiB、行 16 KiB、帧 32 KiB、2048 块；拒绝未知且不输出部分结果。不能把有限事务解析当无限连接的安全修改。
- [frame-stream.cjs](frame-stream.cjs)：真实 Node Readable 或可信有限 AsyncIterable 的只读诊断收集。严格 HTTP/1.1 Chunked 子集（只支持无扩展、无 trailers 的帧）和未压缩 gRPC 5 字节应用帧。输入前要求明确 expectedBytes 及容量；逐次拉取，有限累计长度/帧/数量；超时默认5秒、最多30秒，逻辑结束、尽力关闭迭代器。成功只输出完整解析帧，不改传输；在预算内且完整持有的畸形输入返回原始块。超预算、丢失源、非合作超时只能报告 unavailable，绝不可插在生产流上并声称能还原已消费数据。必须由上层独立保留全量原始输入或根本不接管；不能强制取消不配合的宿主操作。HWM 仅模拟源的反压观察。
- [mixed-frames.cjs](mixed-frames.cjs)：有限完整原始 Base64 字段 → 显式编码层反向解码 → SSE/NDJSON/gRPC 明确合成 schema → 原子修改 → 依原编码层顺序重包。gRPC 仅未压缩明确合成 Protobuf 帧，保留未修改的消息字节，不改真实 grpc-status/trailers；任一后帧不明即全体原样。直接复用 P19 binary-text、wire-proto、compression-pipeline，以及 P20 生命周期；综合夹具另验 P20 单飞缓存。缓存测试使用与固定合成样本一致的身份，不引入真实内容索引。
- 所有组件只在实验目录。真实协议语义和终止边界不能从结构猜测；完整体不等于真正流式拦截，详见 [COMPATIBILITY.md](COMPATIBILITY.md)。

## 统计

| 类型 | 结果 |
|---|---|
| SSE/NDJSON 合成开发夹具，在真实 Node/V8 | 31/31 |
| 同样夹具，在真实 Linux JavaScriptCoreGTK | 31/31，输出一致，不是新增31种不同样本 |
| Node Readable / gRPC / Chunked / async iterator 合成开发测试 | 13/13 |
| P19/P20 混合组合开发测试 | 14/14 |
| 独立盲测 | 文本 8/8、二进制帧 10/10、新超时 4/4（7底层场景）、多层混合 12/12，共34组 |
| P19/P20 固定旧夹具回归 | 116/116（wire30、文本31、压缩17、生命周期26、缓存12） |
| 真实本机性能 | 155702 个 25秒合成流事务，另 4658 个大文本完整体；0 校验失败 |
| 真实 HAR / iPhone | 0 / 0 |

初轮文本盲测 7/8：用例错误要求乱序造成的无效 JSON 片段必须先被接收，而候选正确提前拒绝；只修验收夹具并新增合法记录交换顺序，核对原样和拒绝修改，复验8/8。新增超时测试确认逻辑放弃而非声称物理终止。详细 [失败与回滚](FAILURES.md)、[性能证据](PERFORMANCE.md)。

## 复跑

```sh
node ../phase-18/node-run.cjs stream-framer.js stream-framer.fixture.js stream-result.js
python3 ../phase-18/jsc-run.py stream-framer.js stream-framer.fixture.js stream-result.js
node --test frame-stream.test.cjs mixed-frames.test.cjs
node stream-framer.blind.cjs "$PWD/stream-framer.js"
node frame-stream.blind.cjs "$PWD/frame-stream.cjs"
node --unhandled-rejections=strict frame-timeout.blind.cjs "$PWD/frame-stream.cjs"
node mixed-integration-blind.cjs "$PWD/mixed-frames.cjs"
node frame-stream-bench.cjs
node large-framer-bench.cjs
```

旧组件回归测试入口见 [P19](../phase-19/README.md) / [P20](../phase-20/README.md)，本轮不覆盖旧源码。真实历史抓包证据说明与独立真机待办见矩阵。第二阶段邻接报告已查证并补充[历史索引](PHASE-2-ARCHIVE.md)，不重新训练/伪造数据。

下一阶段：[协议结构变动检测与故障差分定位](../phase-22/START.md)。正式插件、MitM、部署、用户设置不动，现有每日版本跟踪仍启用。
