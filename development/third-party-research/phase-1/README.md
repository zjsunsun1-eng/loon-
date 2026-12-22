# 第三方 Loon 源码研究 · 第一阶段

完成 8 个样本接线核查与 10 个指定 JS 完整读取。原始网址和固定提交的响应逐字节一致；保存的只是链接、摘要、Git blob 和校验值，没有镜像第三方源码。

| JS 报告 | UTF‑8 字节数 | 上游提交前缀 |
|---|---:|---|
| [Starbucks.js · Starbucks](reports/Starbucks.md) | 17,738 | `aea568caa4e7` |
| [Youku.js · Youku](reports/Youku.md) | 53,038 | `8ce7cce73a0b` |
| [Tmall.js · Tmall](reports/Tmall.md) | 27,540 | `4dc73f0c73de` |
| [Maoyan.js · Maoyan](reports/Maoyan.md) | 25,888 | `13b848ca91e1` |
| [settings.js · Tieba-settings](reports/Tieba-settings.md) | 15,453 | `81a359f74288` |
| [proto.js · Tieba-proto](reports/Tieba-proto.md) | 78,980 | `81a359f74288` |
| [Taobao.js · Taobao](reports/Taobao.md) | 53,674 | `e8b131df74eb` |
| [TaobaoBadge.js · TaobaoBadge](reports/TaobaoBadge.md) | 2,756 | `e8b131df74eb` |
| [TaobaoGlobal.js · TaobaoGlobal](reports/TaobaoGlobal.md) | 9,162 | `e8b131df74eb` |
| [Zhihu.js · Zhihu](reports/Zhihu.md) | 59,285 | `ca8fd27a2767` |

- [腾讯体育 Rewrite-only 报告](reports/TencentSports-rewrite.md)：第八个配置样本，不存在第 11 个 JS。
- [10 份源码证据清单](SOURCE_PROVENANCE.json)、[通用技术知识库](KNOWLEDGE_BASE.md)。
- [Loon 3.5.4(1028) 官方兼容矩阵](../../loon-compatibility/MATRIX.md)、[独立实验](../../loon-compatibility/lab/README.md)、[测试结果](../../loon-compatibility/lab/RESULTS.md)。

## 证据分层

1. **源码静态分析**：10/10 文件完整取得；报告中的功能结论明确限于允许研究的部分。
2. **模拟**：原创隔离测试 28/28，包含一个多记录回放用例。
3. **抓包回放**：只回放本机 HTTP 合成服务生成的四条记录，不是真实第三方流量。
4. **真机**：没有连接符合条件的 iOS Loon，未运行；需要设备实际 Build 才能验收。

本轮只提交公开仓库中的原创分析、独立实验文件和索引。正式规则、订阅、MitM、Vercel 全部未变。发现受保护载荷或传输/完整性保护相关的分支后停止该部分，不记可操作细节，不移植或复现。测试和源码阅读不是第三方版本的安全/兼容担保。
