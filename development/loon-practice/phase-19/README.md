# 第十九阶段：复杂二进制与混合响应跨运行时

## 结论与交付

完成 [START](START.md) 的独立离线训练。范围是显示类合成协议，不操作账号、会员、购买、权限、真实应用响应或正式配置。没有可独立确认的真实本阶段样本，因此真实 HAR 回放 **0**，iPhone 真机 **0**。不把历史回放或 Linux JavaScriptCore 当作本轮真机证据。见 [证据与版本矩阵](COMPATIBILITY.md)。

### 可复用实验

- [wire-proto.js](wire-proto.js)：有限 wire 解析，输出半开字段/负载区间；合法的 varint、fixed32、fixed64、LEN 可扫描，uint64 不经 Number 完整数值转换，未知 LEN 不自动递归。只在**显式合成 schema**选择根重复字段 4、内部唯一字段 1 的规范单字节枚举值 1，切掉该整条显示卡片；保留值 2、未知值及正常卡片的所有原始完整范围和顺序，不重新序列化幸存记录。重复判定字段、错误 wire、组、无效 varint/长度、预算超额全部原样返回，无部分结果。它不是通用 app 广告识别器。默认 wire 256 KiB、字段 2048、单卡 64 KiB，支持更低限制。
- [binary-text.js](binary-text.js)：有界 UTF-8、Base64、Uint8Array/ArrayBuffer，严格拒绝不规范 padding、错误 UTF-8、孤立 surrogate 和共享缓冲区；保留 BOM 与实际 view 子范围。标准 Base64（不接受 URL-safe 或省略 padding）。1 MiB 原始字节上限。直接转换 API 抛错，由调用方决定保留原输入；不要将异常转为空数据。纯 JS 不依赖 Node Buffer、浏览器 API。
- [compression-pipeline.cjs](compression-pipeline.cjs)：Node 宿主实验，明确 wire 表示和编码列表才尝试 gzip、zlib-wrapped deflate、Brotli，按反序解码；输出限制关卡、完整消耗验证和错误原样放行，任何中间层失败不输出部分数据。默认 256 KiB 输入/1 MiB 单层/2 MiB累计/最多3层；不是 Loon 解压 API，gzip 多个合法成员支持不意味着所有实现相同。不可把任意响应 header 当作脚本收到线上字节的依据。
- [mixed-demo.cjs](mixed-demo.cjs)：合成应用 Base64 字段 → 显式压缩层 → 已确认显示协议 → 精准移除 → 同编码顺序重包。无修改或任一异常返回完全相同的原字符串；成功时内层未编辑字段原字节不变，但压缩后的字节不要求相同。仅 Node；不修改 HTTP 头、不联机、不部署。不得把合成协议或固定字段号拿去处理真实应用。

### 统计（不重复计算）

| 测试 | 结果 |
|---|---|
| 合成 wire、UTF8/Base64 / Node/V8 真实引擎 | 61/61（30+31） |
| 相同合成夹具 / Linux JavaScriptCoreGTK 真实引擎 | 61/61，结果一致 |
| Node 原生压缩、混合编码开发测试 | 17/17、9/9 |
| 独立合成盲测（Node） | wire 7/7、编码 8/8、压缩 8/8（内部 151 检查）、混合 28/28；共 51 组，不把内部检查重复加总 |
| 既有合成回归 | P13 codec 9/9，P16 proto 8/8（含内部 200 截断检查） |
| 合成性能 | 压缩独立进程 1200 次 0 失败；portable Node 480 次 0 失败 |
| 真实 HAR / iPhone | 0 / 0 |

独立盲测输入由不同任务预先设计；最终优化后编码盲测和混合盲测均用完全相同冻结夹具重跑。没有第三方完整源码复制。

### 性能、失败及回滚

[性能报告](PERFORMANCE.md)、[失败记录与回滚](FAILURES.md)。在有界合成 153005 B wire 上最终 Node p95 0.397 ms；1,048,000 B Base64 编/解 p95 22.084 ms，旧实现 133.745 ms（一次同机前后测量，不是稳定性保证）。不依据 Linux RSS 推测 iOS 内存。任何插件实用前需明确业务 schema、权限和保护清单，以及 iPhone 版本实测；无法验证则原样放行。

## 复跑

在本目录（需 Node 24、Python 3、Linux JSC GTK 库）：

```sh
node ../phase-18/node-run.cjs wire-proto.js wire-proto.fixture.js wire-result.js
python3 ../phase-18/jsc-run.py wire-proto.js wire-proto.fixture.js wire-result.js
node ../phase-18/node-run.cjs binary-text.js binary-text.fixture.js
python3 ../phase-18/jsc-run.py binary-text.js binary-text.fixture.js
node --test compression-pipeline.test.cjs mixed-demo.test.cjs
node wire-proto.blind.cjs "$PWD/wire-proto.js"
node binary-text.blind.cjs "$PWD/binary-text.js"
node compression-pipeline.blind.cjs "$PWD/compression-pipeline.cjs"
node mixed-blind.cjs "$PWD/mixed-demo.cjs"
node portable-bench.cjs
node compression-bench.cjs
(cd ../phase-13/codec && python3 -m unittest test_safe_codecs -v)
node --test ../phase-16/protobuf/synthetic-proto.test.cjs
```

报告、代码、夹具、测试及运行输出均归档。正式插件、MitM、Vercel、用户设置不变；原有虎扑、直播吧及所有真机待办保留。每日官方版本任务保持启用且未重复创建。下一阶段：[异步脚本与多运行时请求响应协作](../phase-20/START.md)。
