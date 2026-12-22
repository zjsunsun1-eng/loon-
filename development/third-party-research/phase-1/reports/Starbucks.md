# Starbucks.js · Starbucks

- [作者原始链接](https://raw.githubusercontent.com/xingjiu29/Starbucks/refs/heads/main/Starbucks.js) · [固定版本源码](https://github.com/xingjiu29/Starbucks/blob/aea568caa4e75d09662bfd8d9541ced9590e8928/Starbucks.js)
- 完整读取：原始 URL 与固定提交逐字节一致，17,738 字节，593 物理行，末尾有 LF。Git blob `319fe92c3fe24ce1e366bd1d79f9a8005e6929b9`，SHA-256 `04a9a534131d548c5181a572d227805c77efb7b90acc03f23a9bffc2d0c17dda`。
- 证据：静态源码与配置接线。未执行上游 JS，未回放第三方真实抓包，未做真机。分析中的禁区与保留项见下方。

## 模块地图
- 在可分离的未受保护层：L327 左右启动配置；L352 活动派发；L383 首页；L416 个人页；L441 文本事件流菜单；L482 较小场景；L515 之后共用入口和响应分派。配套是多个读取 body 的 Response 脚本，不见独立 Request 设置面板。
## 参数、数据与失败
- 按业务分离小处理器并以 modified 标志决定是否回写，非字符串/空值/异常退回；外层记录错误后保留原体。未见该未受保护层可配置开关面板、业务配置持久化或脚本内 gzip/br解压。文本事件流处理针对常见单行 data，不应推广到任意多行、重连、分块。
## 复用与边界
- 借鉴 scoped handler、两层护栏、无改动不重写，fixture 只使用本地普通 JSON 和文本事件。发现样本有独立的受保护载荷处理后停止该段技术分析；不记录实现、常量、步骤，也无受保护路径运行或测试。
