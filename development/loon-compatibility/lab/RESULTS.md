# 第一阶段独立实验结果

- 日期 2026-12-22；Dot Cloud Linux x86_64，Node v24.24.0。三份入口语法检查通过（`node --check`）；原始第三方 JS 不执行。
- 28/28：19 项基本与输入形状/设置/字节/压缩检查，1 项合成抓包回放（覆盖正常 JSON、256 字节全值字节体、gzip、503 四条），8 项高级模式单元测试。接受测试只证明实验脚本、mock 数据和有界纯函数，不证明 Loon 的运行顺序、权限及版本。
- 第一轮不通过：回放把 Node Buffer 与 Uint8Array 作为不同对象类型断言，它们的字节一致；修复适配层以 Uint8Array 模拟 Loon，完整回跑后 28/28。未放宽字节比较。
- 真实第三方抓包回放：未运行。Loon iOS 真机：0 次。所连接环境不含 iOS/Loon 实机。新版/旧版实际解析、Script 资源加载、持久化拒绝、HTTP/2 大体积、控制台/设备日志待查。
 
## 测试资产 SHA-256

```text
28bfe970e9e49ef486e4b8eac20a6f9e6defe2e0011aa5047953497dc1852e19  Compat-Lab-1028.plugin
c5ed9ca7802ad4a06652ca5afbd42e3d2cbd7c85cc91084aa70e1c37b7daa222  Compat-Lab-Legacy.plugin
ce521400ceb9a85738c596271b92f7ace5bafe0f8bd01a7d06673e4b61f713aa  compat-probe.js
9aef692645bd889f9730643c2caa1913c0b147ae976fb20b72435372b2d39907  capture-fixture.mjs
dc42b15771b503456b006de96484c685faa3cd361934477999ab6ed650765cc8  pattern-probes.mjs
ee182b24ebb7f585dee8a135b626d17582c82a99581923cd19753a4286ddc4b8  test-compat.mjs
ff964d1e673cc1f98756bab3045556a28445c7c69b2526ff8f6cda06dcd6429b  test-patterns.mjs
68ffb7b99ea77e411f345eb3412e51d9b782fdc3e7d8a46871325c779b21db54  synthetic.har
```
