# TaobaoGlobal.js · TaobaoGlobal

- [作者原始链接](https://raw.githubusercontent.com/xingjiu29/Taobao/refs/heads/main/TaobaoGlobal.js) · [固定版本源码](https://github.com/xingjiu29/Taobao/blob/e8b131df74eb1a75244f9781a3d934f89b84bce8/TaobaoGlobal.js)
- 完整读取：原始 URL 与固定提交逐字节一致，9,162 字节，295 物理行，末尾有 LF。Git blob `a6ae9b61447d8b531b798d729afd5408cf326203`，SHA-256 `1f796e004bd5e39eb1bfa5ef08649bdbbb50b10cdcbd71ef48acefcc05560420`。
- 证据：静态源码与配置接线。未执行上游 JS，未回放第三方真实抓包，未做真机。分析中的禁区与保留项见下方。

## 模块地图
- L1–47 与 L255–295 处理文本输入、至多三层 Base64、JSON 和回包装；L56–94 标题/素材信号和限制深度遍历；L95–210 区分地区布局与搜索/导航；L211–254 对个人页组件引用做一致修改。声明 2 条 Response，要求 body、无 binary flag；不处理 Request，不从 Badge 继承开关。
## 参数、数据与失败
- 没有自有参数/存储。解析错误一般退回原样；诊断有删除计数与 URL 片段，推荐自己的实现只输出无身份的编号/计数。宽松 Base64 解码、重新编码兜底的低 8 位、先序列化大对象再判断字符量，都不足以保证严格 UTF-8 或处理上限。无显式解压、并发顺序或性能的实证。
## 复用与边界
- 可复用按同一 UI 区域同时更新组件字典、排列和选中项；限制在声明场景，先做上限、保留未知字段、只在改变时输出。不要沿用他人的业务标记、控制范围或把布局提示当授权。
