# settings.js · Tieba-settings

- [作者原始链接](https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js) · [固定版本源码](https://github.com/nekosayax/TiebaLite/blob/81a359f742882bddc91e10fc711e1a58ff5ff4df/scripts/loon/settings.js)
- 完整读取：原始 URL 与固定提交逐字节一致，15,453 字节，184 物理行，末尾有 LF。Git blob `037e0ed3d97a8ae3fd34cb266e7f3cd31fe7edac`，SHA-256 `b34406bc95203600be109030ca73783fec500efcb401c1ef8c97cdbba1a54a65`。
- 证据：静态源码与配置接线。未执行上游 JS，未回放第三方真实抓包，未做真机。分析中的禁区与保留项见下方。

## 模块地图
- L1–25 声明 23 个本地开关与标签，覆盖首页、搜索、吧页、个人及侧栏；L26–36 已保存配置、运行参数和默认值合并；L35–83 Request 合成 HTML/JSON 设置面板及本地状态操作；L84–184 Response 阶段按 JSON 业务结构修剪模块。配套文本用条件式接线到不同阶段，另将真正二进制响应分给 proto.js。
## 参数、数据与失败
- 保存按白名单转换 0/1，拒绝空写入，重置二次确认；DOM 文本和嵌入初始 JSON 做了有限防混淆处理。现有方案路径识别偏宽、局部保存可覆盖整份状态、对写入返回值和失败日志不足，需严格判断方法、命名空间和写入回执。
- 输入为文本/字节转 UTF-8 后的 JSON；没有显式压缩或 wire 协议。对侧栏、工具及搜索形状不可一律用相同空对象；解析失败要保持原体。
## 复用与边界
- 可学插件配置、运行参数和设置持久化三层职责分离。只在自有 origin 的测试桥接使用，需检查 GET 只读、白名单 POST 部分更新、坏值、持久化拒绝、第二个脚本读到同一版本。
