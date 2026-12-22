# 版本、协议来源与真机证据边界（2026-12-22）

- [Loon Script v2](https://nsloon.app/docs/Script/script_v2/) Build 983 起：完整 body 等待与二进制表示选项相互独立，旧式使用连字符键。[Script API](https://nsloon.app/docs/Script/script_api/) 规定 Uint8Array；不会自动把 Base64/hex 文本变成二进制。Loon 负责修改后相关 HTTP 编码/长度处理。文档未承诺每个输入编码在脚本可见体上的确切边界、保持原压缩字节、通用 Brotli/deflate 工具或 Node Buffer/zlib/require。$utils.gzip Build 988 起，当前文档另有 ungzip；没有公开带解压输出限制的接口，早期 Build 范围未证实。不可直接用无界同步解压处理未知大包。
- [App Store](https://apps.apple.com/us/app/loon/id1373567447) 正式版本 3.5.4 不显示 Build，项目 3.5.4(1028) 不变。[官方公告 3.5.5(1033)](https://t.me/LoonNews/2104) 为 TestFlight，修复部分 HTTP/2 Request Script 返回大响应截断，不等于所有响应编码更新。
- [Protocol Buffers 官方编码](https://protobuf.dev/programming-guides/encoding/)：wire 类型不确定业务语义，LEN 可能是文本、packed、原始字节或消息。字段顺序变化和重复记录都有合法用途。未知字段原范围复制；仅明确 schema 才递归已知路径，拒绝无法安全判断的类型。
- HTTP [RFC9110 §8.4](https://www.rfc-editor.org/rfc/rfc9110.html#section-8.4) 定义编码应用顺序，解码逆序。gzip [RFC1952](https://www.rfc-editor.org/rfc/rfc1952)、zlib [RFC1950](https://www.rfc-editor.org/rfc/rfc1950)、DEFLATE [RFC1951](https://www.rfc-editor.org/rfc/rfc1951)、Brotli [RFC7932](https://www.rfc-editor.org/rfc/rfc7932) 分开。标准 HTTP deflate 为 zlib 包裹，裸流不猜。[RFC4648](https://www.rfc-editor.org/rfc/rfc4648) Base64 与 [RFC3629](https://www.rfc-editor.org/rfc/rfc3629) UTF-8 是字节/文本边界，不是压缩。

| 环境 | 证据 |
|---|---|
| Loon 1028 正式开发基线 | 文档，未真机 |
| Loon 1033 TestFlight | 公告，未真机 |
| Node 24.24.0 / V8 13.6.233.17-node.66 / zlib 1.4-02826db、Brotli 1.2.1 | Linux x64 真实引擎：纯 JS、原生编解码、混合层通过 |
| Linux JavaScriptCoreGTK 4.1 shared lib 0.11.10 | 真实 C API：纯 JS wire、字节转换通过；未运行 Node 编解码及混合层 |
| iPhone/Loon | 无独立设备，未测试 |

## 历史证据盘点

- P13 codec 和 P16 proto 是合成模型，本轮复跑原冻结源码测试，并不算真实 HAR。
- P9 印象笔记既往档案有 3 份真实 HAR、21 个二进制 body（84 个开关/体检查，6 个双开修改）；包含账户/笔记/同步语境，不适合本阶段显示隔离夹具，未读原始体。退役旧腾讯视频历史 4 份抓包、956 记录的既往回放，缺独立完整 schema 与合规的本轮业务范围；不复用。P16 直播吧真实历史是 JSON，不作为二进制样本。本轮没有与可独立验证业务 schema 同时匹配的安全二进制抓包。
- 第三方首轮报告与来源：[贴吧 nekosayax proto.js 固定版](https://github.com/nekosayax/TiebaLite/blob/81a359f742882bddc91e10fc711e1a58ff5ff4df/scripts/loon/proto.js) 一期分析 proto-ts wire/部分 schema；读取完整体不说明实际解压边界。[淘宝 xingjiu29 固定版](https://github.com/xingjiu29/Taobao/blob/e8b131df74eb1a75244f9781a3d934f89b84bce8/Taobao.js) 有限定 SSE/JSON 与字节计长思路，不能推断全 SSE。[天猫 xingjiu29 固定版](https://github.com/xingjiu29/Tmall/blob/4dc73f0c73de55163c9db17afdb04f7fe58664c6/Tmall.js) 明文 JSON 和 Base64 JSON 分离；编码协商配置不是实现解压证据。档案见 [一期来源](../../third-party-research/phase-1/SOURCE_PROVENANCE.json)。仅参考分离数据层、边界和原样恢复，不复制第三方源码。

## 真机待办

独立测试设备、仅使用自有模拟业务端点且额外明确允许后，分别验证 H1/H2 与 identity/gzip/zlib-deflate/Brotli/未知编码的线上字节、脚本体类型和长度、收到的头、实际客户端输出（只读与回写两组）、错误恢复及权限；数据不含账户，独立配置与原配置不叠装，不扩大正式 MitM。未获得此环境，不能认定 Loon 的具体解压行为。本阶段不新增真机通过项。
