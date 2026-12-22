# P26 跨执行环境矩阵

官方 [Rewrite v2 JSON](https://nsloon.app/docs/Rewrite/rewrite_v2/#json) 978+；[Script v2](https://nsloon.app/docs/Script/script_v2/) 983+；[Plugin](https://nsloon.app/docs/Plugin/) 733+ Argument 原生类型与默认值。JSON action 对有效 JSON 生效，点路径/数组下标，内联与资源文件分开，原生实际库版本、结果零/多值、数字/重复键和字节序列化仍待证。匹配响应 Body Rewrite 抑制对应 Script，不运行一套测试就认定其他代理同机制。
[jq 1.7 官方手册](https://jqlang.org/manual/v1.7/) 的 empty、select、map、// false/null、try/catch、数字算术与原 literal 保留要分开理解；本机实际 jq --version jq-1.7；不等于 Loon。Node/V8 与 Linux JSC 合成 guard 双引擎，Node compression/crypto/Buffer/文件/计时器是宿主能力，Loon 不能直接拿来用。完整体模型和 P21 framer 测试不代表流式 API。App Store 3.5.4未示Build，1028项目基线保留，官方3.5.5(1033)测试通道独立；本阶段未发现新原生 jq 实机证据。每日版本追踪已确认 active，下一次2026-12-23 08:30 北京，不重建。不改变权限、MitM/正式设置，无 Loon 真机。
