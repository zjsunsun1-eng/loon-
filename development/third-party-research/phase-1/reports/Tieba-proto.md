# proto.js · Tieba-proto

- [作者原始链接](https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/proto.js) · [固定版本源码](https://github.com/nekosayax/TiebaLite/blob/81a359f742882bddc91e10fc711e1a58ff5ff4df/scripts/loon/proto.js)
- 完整读取：原始 URL 与固定提交逐字节一致，78,980 字节，174 物理行，末尾有 LF。Git blob `712dad27df0007fa4f4d58c61d683712a646cebe`，SHA-256 `1cb06ffdd6533d4635660fd35edf29660a041ee2ef9a1f593aa7edba057a89a9`。
- 证据：静态源码与配置接线。未执行上游 JS，未回放第三方真实抓包，未做真机。分析中的禁区与保留项见下方。

## 模块地图
- L1–3 生成的 protobuf-ts wire 适配/局部消息 schema；L5–11 与 settings 共享存档，五个响应侧参数为后备；L12–149 按业务响应种类选择数据形状和处理器；L150–174 公共过滤。配套声明 Response only、读取完整 body 并启用 binary 模式；不应把 JSON 处理器套到字节体上。
## 参数、数据与失败
- 非 200 原样，运行时通常保留未知字段，但样本有选择删除与文本启发式分支，不能称为无损；长整型涉及 bigint，不可绕经 JSON Number。部分形状检查与全局 decode/encode 兜底不足；无成熟生产诊断。没有显式压缩/编码层解压。
## 复用与边界
- 只用自有已知 schema 验证边界、未知字段、重复值、int64、截断、溢出和无变更回退；解析到一半不提交任何修改。这里不保存上游字段号或映射，也不研究保护协议。
