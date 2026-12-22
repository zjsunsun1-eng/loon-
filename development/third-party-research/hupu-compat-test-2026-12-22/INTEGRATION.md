# 虎扑完整测试订阅 0.2.0-test：集成校验

测试与正式分开。正式基线 `853736d8261fb2179127bc22224e97879616cff0`。新增脚本与规则源自已验证但尚未经 iPhone 原生验证的独立 r3，固定 `57c2dfd0bd816082caffb9538ad88fca5d6263bb`。集成文件 Git blob `0e610c9f616e6c3b6979d2c888f3ac3b631a6695`，SHA-256 `51c132147a9dfadaa1961956a45848380bbc35a34d5c16e821be5ec0603216d3`。

- 原 40 个 Argument 声明及各自默认值逐行一致；新增第 41 项 `recommend_lab_r3=true` 只作用于完整测试订阅。
- 原 49 条 Rewrite 整段逐字节一致、顺序不变；原三个 MitM 主机整段一致。
- 原 Request Script 规则只换资产域名为独立测试域，版本参数原样，资产本身 SHA-256 `f1a490cc80d87a87a5825bec2a334f49d5f1c7169e1489c85442d8f9ad75f645`。
- 新 Response Script 与阶段 r3 同逻辑，只换为固定测试域资产路径和版本参数。资产 SHA-256 `5d2e3d847c7f6e72e41e4d0f8e2be8bc7405768f4d5ffedac339cfabc7bfc160`。图标引用亦指独立测试域，静态校验不代表图标已挂载。
- 原请求脚本和新响应脚本针对不同 URL/不同阶段。本轮代表性 URL 匹配：推荐命中新增响应、导航仅命中旧请求、湿乎乎两者都不命中。三开关组合 8/8；Node 核心 14/14 + 宿主回调 3/3，Linux JavaScriptCore 14/14。无新的原始 HAR 读取；通过先前 r3 报告可追溯历史回放，不冒充本轮真机。
- 不加入比分下方、默认比赛标签或激励弹窗三项。不提供其他插件协同的普遍保证。

运行 `node integration.test.cjs FORMAL_PLUGIN TEST_PLUGIN ORIGINAL_NAV TEST_NAV PINNED_R3 TEST_R3`。独立测试域线上内容、访问权限、引用依赖、iOS 真机实际加载，以及首次改写后 HTTP Content-Encoding/页面复核均由部署者另外验证。真机验证前不作为正式订阅；不要与正式版同时启用。回滚只停用或移除完整测试订阅、重新启用原正式订阅。
