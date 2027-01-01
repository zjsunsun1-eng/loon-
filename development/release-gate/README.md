# 强制发布门禁 V1
唯一策略见 [永久开发规范](../MODULE-PURIFICATION-RELEASE-GATE.md)。此目录程序不参与 Loon 客户端运行，不部署自身。
- preflight.py：收到用户需求后、改规则前运行，实际读完整 HAR 与最新仓库规范。
- gate.py：逐条验证当前候选、原始 HAR、实证类型字段、独立期望、业务保护、默认值、旧规则及顺序、全部候选规则差分；退出非零阻断，清除旧 PASS。
- connector-publish.js / connector-source.js：Dot MCP 唯一正式发布入口（默认 dry-run），在相同调用中再次实际跑门禁并核对主分支、正式部署与文件清单，再允许上传/生产或 GitHub Raw CAS。不能用伪造 plan 或先上传后补证。
- guarded-source.py：本地 GitHub Raw 发布前验证；实际 CAS 使用 connector-source.js 或同等受控入口，禁止直接推正式插件。
- manifest.sample.json 只是格式示例，mode 为无效样例，不能发布。
- test_gate.py / test-connector.cjs：合成机制的正负例验证，不是业务真机验收。

Dot 连接工具使用方法：从已核对最新 main 实际读取 connector-publish.js / connector-source.js，写入私有工作目录，执行其中定义的 guardedPublish / guardedSource，参数 gate、manifest、root、plan 为私有工作区实际路径；Vercel 传经实际核对的 project、team、name（原正式项目）。execute 默认 false；只有所有门禁通过且实际准备发布时设 true。V8 执行可将已验证的函数源码以 eval('('+source+')') 转为函数，然后调用 `await fn(tools, args)`。不得把私有 HAR、期望响应或用户账号资料上传 GitHub/Vercel。

规则适配边界：V1 对现有常见单开关 response.json.jq 执行真实候选表达式；不认识的 JS/复杂规则/二进制一律 BLOCK，必须先补可执行适配器，完整验证其真实入口再启用。此门禁覆盖所有插件的发布资格，**不是所有语法都已支持**。回放与真机独立记录。没有更改 GitHub/Vercel 管理员权限，所以禁止手工绕过是流程强制，非服务器访问控制保证。

纯广告单数组响应（无同响应业务数据）：支持严格 scope_controls 适配器，要求全部匹配真实响应回放、每个模块都删除、同主机两个不同正常路径确证不匹配；混合/部分数组与漏测自动拒绝。详见永久规范第5节。
