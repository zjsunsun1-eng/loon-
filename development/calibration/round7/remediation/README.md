# 第七轮补训 · 配置覆盖与证据绑定

评审原单：`0be29c1ba92767cca691e6962244b0edac69071a:development/HANDOFF.md`。原来的 [只读审计器](../audit.cjs)、配置清单、真实插件和旧答卷保持不变。

| 评审失败或补测 | 修正 |
|---|---|
| 未知 profile 或没给 profiles 被误报「无候选」 | 分开报告 missing、partial、explicit-empty、complete。未知启用项、无效项或固定版本不匹配是配置覆盖不足；已知规则未命中不能抵消未知配置。明确给空集合且交换资料齐全，只能说提交的清单无静态候选，不代表设备没有规则。 |
| 缺少交换 ID 时，两个 undefined 比较相同，错误接受重复键摘要 | 要求交换 ID 是非空字符串、日志与正文结构各自携带严格相同的 ID。不合格则要求补 ID；不会从另一交换的重复键/目标状态下结论。 |
| 禁用规则、缺请求字段、版本不符、日志矛盾 | 明确禁用的 profile 不进入候选集，即使规则语法未知；缺方法、有效 URL 或状态不下「无候选」结论；未知版本先补证。版本确定且声称命中被禁用或已确定失配的规则时，报告日志矛盾，不信其中一边就下根因。 |

## 可复跑的证据
[候选](audit.cjs) · [差分](candidate.diff) · [断言](verify.cjs) · [运行脚本](run.sh) · [实跑日志](results.txt)。按[上一轮 pins](../pins.json)准备四份只读源码。仅补训组可执行：

```sh
node development/calibration/round7/remediation/verify.cjs development/calibration/round7/remediation/audit.cjs /tmp/pinned
bash development/calibration/round7/remediation/run.sh /tmp/pinned
```

Node 24.24.0。原版在新增 10 组中过 2 组，三条独立评审失败均复现；补训 **10/10**。故意拿掉有效 ID、绕过配置覆盖、让禁用的未知规则变成待判，三个变体分别失败 1、5、1 组。第七轮原 12 组对新审计器复跑通过，此前 89 项也全过，合计 **101 项旧回归**。完整脚本需要原历史测试的 jq、Git、Python 3 与固定插件文件；不发送网络请求，不执行任何从插件读到的脚本。

下一步等独立评审复验。本轮只修离线诊断，不改插件、不发布、不要求抓包，也不冒充真机验证。
