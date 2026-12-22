# 腾讯体育 · Rewrite-only 案例

证据：用户提供的「腾讯体育.txt」原件，文件版本 0、1,037 字节，完整 20 行；文件信用署名 CG-Bai、声明 3.5.1(983)，指向 [作者主页](https://github.com/CG-Bai/Loon-Plugins)。本轮未在该作者仓库树找到同名可固定文件，因此不把用户样本误标成已核对的上游提交。原 TXT 不在公开仓库复制。

- **接线**：两个布尔开关各控制一条条件式 Response Rewrite；选择精确 URL 路由，允许查询串，返回 HTTP 200 空文本，同时标为 proto 型媒体类型。没有调用 Request Script 或 Response Script，没有 JS、存储、日志，也没有实现 protobuf 解码或压缩。原样本声明 HTTPS 范围，本轮不使用、不复刻、不扩大。
- **风险**：空文本加媒体类型并不等于已验证符合接收方 schema。整个远程配置归空可能一起带走普通功能、初始页数据和默认值；状态 200 也不表示原服务成功。样本开关默认开，测试版不得沿用该默认。
- **可复用**：在自有、无敏感状态的 HTTP fixture 用窄谓词和单独开关；声明式 mock 只负责明确 fixture，不和同一响应的 body 脚本叠用。见 [隔离测试](../../../loon-compatibility/lab/README.md) 和 [官方 Rewrite v2](https://nsloon.app/docs/Rewrite/rewrite_v2/)。
- **状态**：原样本静态分析，未安装、未回放腾讯真实流量、未做 iOS 验收。实验中的 JSON mock 是独立原创内容，不是该样本的实现或通过证明。
