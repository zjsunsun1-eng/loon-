# Maoyan.js · Maoyan

- [作者原始链接](https://raw.githubusercontent.com/xingjiu29/Maoyan/refs/heads/main/Maoyan.js) · [固定版本源码](https://github.com/xingjiu29/Maoyan/blob/13b848ca91e10de02ce7ae21fcd74efff2772226/Maoyan.js)
- 完整读取：原始 URL 与固定提交逐字节一致，25,888 字节，2 物理行，末尾有 LF。Git blob `0e15cc174656a12a41e6b52f4a7eb46571e269bd`，SHA-256 `495e66ffd9d9a8ebb4edf66899581100f220ffe44769bd70bd734316b5e87fce`。
- 证据：静态源码与配置接线。未执行上游 JS，未回放第三方真实抓包，未做真机。分析中的禁区与保留项见下方。

## 模块地图
- 两物理行的打包正文：开头是跨环境运行/完成/日志适配，随后参数规范化；入口分派启动/UI 配置、首页楼层与瀑布、搜索、电影详情、资讯、演出聚合给小处理器。配置声明同时使用 Rewrite、Rule 与 Response 脚本，未见 JS 驱动的 Request 设置面板。
## 参数、数据与失败
- 共 17 项配置默认值，两项首页业务卡默认关闭。支持对象、JSON 或键值参数及布尔规范化，忽略未展开值；环境适配不是业务持久化，没有这类写入证据。文本 JSON 的缺 body/坏形状退回；局部数组筛选比用人工 envelope 替换稳定，后者可能丢分页、错误信息。日志/耗时适配存在，不推出每个业务路有无敏感回显。
- Tunnel 是和业务 JSON 分开的二进制配置面，不是通用 Proto 解码；Shark 配置分单体与聚合。涉及改变传输保护的能力不复现、不移植；普通业务 JSON 未见脚本内解压。
## 复用与边界
- 类型/控制面/业务面隔离；只验证受控的 JSON 输入、标签/分页/错误保留与字节透传。禁止把样本的协议常量、真实业务接口或传输操作复制进项目。
