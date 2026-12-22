# 第二十五阶段｜规则解析、匹配范围与语义回归（独立离线验收）

冻结基线 `99e90362d5b67292839f92bb777ee7a785c3f196` [START](START.md)。开发范围仅 development。没有研究绕过账号、权限、购买，未执行第三方 JS、实际插件正则或 jq，未扩大 MitM，未部署或改用户设置。

## 独立组件与运行
- [词法语法解析](PARSER.md)：`loon-rule-parser.js`，按 dialect 解析受支持的 Rewrite、Script、Argument，严格类型、运算优先级、捕获支配关系、原词法边界。未知原文连同错误码保留。不是 Loon 编译器。
- [有限 URL 证明](URL-RULE-PROOF.md)：`url-rule-proof.cjs` 对严格、大小写固定、锚定 HTTPS 路径与规定查询字符语言做有限并集抽象，支持精确范围、合并、生成、反例，不运行输入正则。仅该定义域内证明，不是任意正则等价。
- `domain-rule.cjs`：官方 DOMAIN、DOMAIN-SUFFIX 的规范化 ASCII DNS 小子集；输出策略与单规则反例，非 DNS/路由执行。IP、非 ASCII、大小写、末尾点、通配、混合策略/逻辑规则暂 unknown；不存在合法长度反例也不冒充证明。默认 DIRECT 只针对插件规则。
- `rule-trace.cjs`：受支持 AST 与固定合成请求上下文的有序动作计划。严格 typed 参数，默认/显式 false 分开；同阶段 Rewrite 顺序、正文抑制 Script、Request 终止、各阶段 Script 首选。仅返回符号计划，JS/JSON 动作未实际执行，不模拟改 URL/状态/headers 后再匹配；缺字段、复杂 regex、捕获、mock、动态头及未知动作拒绝。保持 tag 等 option；不能证明运行结果相同。
- `formal-audit.cjs` 静态词法提示（不是 ReDoS 检测的完备证明）。输入为读取冻结 Git blob 的自有配置（path,sha,source 数组），只扫描，不编译正则，不执行 jq/JS。报告含行号、解析结果和风险类别，不复制额外原始流量。原始十文件来源及官方/第三方差异见 [FORMAL-SURVEY](FORMAL-SURVEY.md)。

## 实际离线结果
| 层 | 结果 | 证据 |
|---|---|---|
| 真实 Linux Node/V8 与 JavaScriptCoreGTK 引擎、同一合成词法 fixture | 各 32/32，输出完全相同 | parser-node.log, parser-jsc.log |
| Node 有限 URL 自测 | 7/7 | url-dev.log |
| 独立盲测（预先冻结，未参与开发）| 27/27 组：解析8、URL6、轨迹6、域名原4及新3 | 四套盲测及 fresh 域名日志 |
| 跨阶段实际组件协作 | 8/8：P18 参数、P22结构差分、P23因果、P24证据、规则轨迹、安全回退 | combined-rule.test.cjs / log |
| 生成开发压力（非盲测） | 66,550 次有限域比较零 oracle 错配；另 3,600 个轨迹上下文零错判 | url-rule-proof-results.json、combined-rule.log |
| 真实源码静态审计 | 10 个：216 Argument、228 Rewrite、8 Script、5 Rule。共457条，454 结构识别、3明确保留未知 | formal-rule-lines.json / formal-parse-results.json / native-domain-inventory.json |
| 新真实 HAR 回放／iPhone/Loon 原生执行 | 0 / 0 | 历史证据不计入本阶段；完整用户约80插件配置缺失 |

URL 比较的压力 p50/p95/p99=0.137/0.244/0.420 ms、节点进程 RSS 峰值 60,952 KiB；实际测试日志中的轨迹 p50/p95/p99 成本仅 Linux/Node，非手机。仅在预定义模型和已标注样本中零错配，不推导总体广告命中率。语法“识别”并非原生合法，有限 URL 子语言覆盖实际 235 个被解析 regex 的 0 个，因此不对正式规则声称全域等价。234 个非全锚提示、20 个复杂量词提示、5 个特殊组提示、1 个通配提示（可重叠）；不是漏洞或失败证明。

三条未知：虎扑 L75/76 response mock、IT之家 L23 旧式 reject-200。全部保留；不对正式规则改写。五条 DOMAIN 在离线模型精确目标成立、邻近子域不命中。直播吧 92 参数导致初版 130 额外 E_LIMIT，扩至有限 256 后复测；见 [失败](FAILURES.md)。

## 使用与重跑
在仓库根目录执行：
```sh
cd development/loon-practice/phase-25
printf 'JSON.stringify(structuredRuleFixture)\n' > /tmp/p25-result.js
node ../phase-18/node-run.cjs loon-rule-parser.js loon-rule-parser.fixture.js /tmp/p25-result.js
python3 ../phase-18/jsc-run.py loon-rule-parser.js loon-rule-parser.fixture.js /tmp/p25-result.js
node --test url-rule-proof.test.cjs
node url-proof.blind.cjs ./url-rule-proof.cjs
node parser.blind.cjs ./loon-rule-parser.js
node rule-trace.blind.cjs ./rule-trace.cjs ./loon-rule-parser.js
node domain-rule.blind.cjs ./domain-rule.cjs
node domain-fresh.blind.cjs ./domain-rule.cjs
node combined-rule.test.cjs
```
不得对任意未审正则用 RegExp.test 试探回溯。正式规则不满足语言子集时保留现状，收集业务证据后再制作候选。旧版/实验隔离；禁止把组件当可直接替换的生产代码。

## 回退和后续
仅新增研究文件和索引；原始正式 Git blob 保留。独立实验无需安装，删除本阶段实验副本即可回退；不要停用用户原插件或清除配置。真机未通过项目继续保留（虎扑白屏/点击、直播吧等），24阶段的4个缺 v 地址及微博个人页预期源码缺证同样保持待办。[阶段26](../phase-26/START.md)针对真实 jq/JSON 变换的语义和内容保护综合训练，不用本阶段有限 proof 替代响应数据验证。
