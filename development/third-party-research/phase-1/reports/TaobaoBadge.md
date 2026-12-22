# TaobaoBadge.js · TaobaoBadge

- [作者原始链接](https://raw.githubusercontent.com/xingjiu29/Taobao/refs/heads/main/TaobaoBadge.js) · [固定版本源码](https://github.com/xingjiu29/Taobao/blob/e8b131df74eb1a75244f9781a3d934f89b84bce8/TaobaoBadge.js)
- 完整读取：原始 URL 与固定提交逐字节一致，2,756 字节，95 物理行，末尾有 LF。Git blob `e51f5602b5de7a8c7efbf92c61e0e20029de18e4`，SHA-256 `3bb4ff960a785a90879eaf8eb04c4ce3824611e9de954922c82be6ecb7e27268`。
- 证据：静态源码与配置接线。未执行上游 JS，未回放第三方真实抓包，未做真机。分析中的禁区与保留项见下方。

## 模块地图
- L1–48 字符/类字节输入适配、至多三层 Base64；L49–67 解析；L68–86 把特定视觉角标字段置成结构允许的空值；L88–95 对称重新包装。声明 Response-only、读 body、非 binary 模式；没有独立 Request、脚本参数或持久化。
## 参数、数据与失败
- Base64 包装不等于二进制协议或压缩。脚本不是通用 ArrayBuffer 消费者。错误路径先完成再抛出，不宜重复；某些顶层空对象未挡全。直接以低 8 位打包会损坏非 ASCII；可合法解析的输入也可能在无改变时被重写。没有独立诊断。
## 复用与边界
- 空值与删键有不同 UI 缓存语义，只限自己证过的模型。用标准 UTF-8、严格包装判别、工作量上限和 changed-guard；验证正常角标、Emoji、0–3 层、第 4 层、非法 Base64 时都不会顺手清空或改坏数据。
