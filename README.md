# Loon 自用净化插件工程与多 AI 接管
开发入口见 [START-HERE.md](START-HERE.md)。本仓库同时保留正式/测试源码、历史版本、首轮校准、30阶段专业训练、第三方技术研究、失败记录和测试工具；订阅及版本从 [PLUGIN-REGISTRY.md](PLUGIN-REGISTRY.md) **按实际线上核对**，不直接用 GitHub root 文件替换线上。
该工程不含账号/原始抓包/密钥，不对第三方源码作额外授权。参考资料尊重原许可证，档案缺口必须显示。开发、验收、发布分别授权；本 V1.0 仅新增共享接管资料和工具。

## 2027-01-02 北京｜全自研净化插件强制原始HAR模块证据与发布门禁
继承并执行 [最新强制规范](development/MODULE-PURIFICATION-RELEASE-GATE.md)。所有开发者每次修复前先读最新 main、原始完整HAR及目标档案；整广告接口/模块优先，禁止猜字段标签和编号，字段级仅实包证实且说明无法模块化。必须实际执行 `development/release-gate/preflight.py`、`gate.py` 及正式发布唯一入口 `connector-publish.js` / `connector-source.js`。缺证、无真实回放、正常业务保护失败、未知适配器或候选/基线变化自动阻止正式发布。回放与真机分开；合格即原址直接更新。既有插件不做无意义全量重复审计；不得绕过门禁。本次仅工程规范与程序，不改任何正式订阅或规则。
