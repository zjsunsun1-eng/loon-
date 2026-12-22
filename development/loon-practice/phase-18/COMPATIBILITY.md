# 第十八阶段版本与运行时证据

## 官方来源（2026-12-22）

- [Plugin / Argument](https://nsloon.app/docs/Plugin/): Build 733 起声明控件；switch 是 Boolean，input/select 默认 String；number 必须显式声明；select 第一项默认。面板控件的存在不等于历史每个 Build 的参数传递行为已验证。
- [旧版 Script](https://nsloon.app/docs/Script/): 支持显式字符串 argument；[新版 Script 的迁移示例](https://nsloon.app/docs/Script/script_v2/)还展示旧插件的 `argument={region,level}`。不能将全部旧语法概括成只支持字符串。本实验只验证版本化的 JSON 文本通道，未验证旧插件对象的桥接。
- 新版 Script 自 3.5.1(983) 开始。插件作用域对象参数只列本插件已声明名字。缺值可能为 null；字符串本身不会自动变成 JSON；动态选项 enable 等有自己的缺值回退。v2 新建/编辑保存输出新版语法，向下兼容不要覆盖旧文件。
- [Script API](https://nsloon.app/docs/Script/script_api/): 本地脚本存储是字符串和布尔写入结果，不能据此宣称提供 Node 文件系统、进程锁、CAS 或事务。脚本应一次完成；禁用相关权限时尊重配置，不补全全局权限。
- [App Store](https://apps.apple.com/us/app/loon/id1373567447) 显示正式 3.5.4，未公开 Build。项目 3.5.4(1028) 基线不变。[官方频道](https://t.me/s/LoonNews)可查 1028 公告与 [3.5.5(1033) 测试版](https://t.me/LoonNews/2104)。1033 公告所述部分 HTTP/2 Request Script 大响应问题并不能证明参数存储发生变化；不据版本号推测能力。

| 对象 | 验证方式 | 状态 |
|---|---|---|
| Build 733+ Argument | 官方文档 | 静态支持；历史 Build 未实测 |
| 3.5.1(983)+ Script v2 | 官方文档 | 静态支持；桥接和脚本执行未真机 |
| 正式基线 3.5.4(1028) | 官方文档、项目基线 | 待独立设备验收 |
| iOS TestFlight 3.5.5(1033) | 官方公告 | 待独立设备验收 |
| Node 24.24.0 / V8 13.6.233.17-node.66 | 真实 Linux 进程，合成参数输入 | 不是 Loon |
| JavaScriptCoreGTK 4.1, lib.so.0.11.10 | 真实 Linux C API context，合成参数输入 | 不是 iOS JavaScriptCore 或 Loon |
| iPhone / Loon | 本轮没有可用独立设备 | 0 项，待验 |
| HAR 回放 | 设置问题不涉及网络请求；本轮未回放 | 0 项 |

JavaScript 适配器使用 ES5 语法，但运行时需要 WeakSet 及标准对象 API；不把“ES5 语法”当作 ES5 全环境兼容承诺。跨 realm 对象必须通过明确序列化边界，可信插件桥接使用同 realm，外部文本使用严格 JSON。JSON.parse 先受引擎标准数值舍入限制，不保存源数值字面量。禁止在日志记录真实配置或凭证。

## 真机待办清单

1. 仅在独立测试机安装 [P17 默认关闭且无联网的 Generic 实验](../phase-17/settings-lab.plugin)，配套脚本同目录。现有正式插件、主配置与 MitM 保持不动。记录 App 版本、Build、iOS、渠道及实验权限；不要把普通 Windows 浏览器当 iPhone。
2. 每个可用版本分别确认安装、路径/语法解析、显式 false、数字 select 的 number 与 string 区别、缺值与 null、字符串参数解析，分别核对展示值及脚本收到的类型。原生旧对象参数用独立旧配置单独验，不从当前文档推测旧设备行为。
3. 保存选项后重载、关闭再开、整机重启，逐次手动 Generic 预览并比对。任何权限测试仅使用独立副本且获得许可。配置迁移前保留旧文件；新旧文件不要叠装；出现异常停用实验并恢复原文件。
4. 实机报告须记录具体步骤、预期、观察结果、Build/截图或脱敏日志。无法实测的条目保留，不标通过。本阶段未改用户设置。
