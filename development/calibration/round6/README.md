# Loon 第六轮综合校准 · Feed/Detail 离线候选

源任务：`5a29c3d68472753cc29269e8454b723dba734954:development/HANDOFF.md`。第五轮由交接助手另跑 16/16 通过；本轮的 14/14 是自己的离线测试，尚未独立验收，不等于真机或超过其他模型。

## 交付和复跑
[隔离插件样例](round6.plugin) · [候选处理器](candidate.js) · [故障样本](faulty.cjs) · [差分](candidate.diff) · [脱敏输入](fixtures.json) · [逐响应回放](replay.cjs) · [断言](verify.cjs) · [实跑日志](results.txt)。

用 Node 24.24.0 运行 `node development/calibration/round6/verify.cjs development/calibration/round6/candidate.js`。单跑诊断：`node development/calibration/round6/replay.cjs`。按[第四轮的固定源码](../round4/README.md)导出微博、直播吧、虎扑三个输入后，可运行 `bash development/calibration/round6/run.sh /tmp/weibo.plugin /tmp/zhibo8.plugin /tmp/hupu.plugin`，同时复跑历史（额外需要 Git、Python 3、jq 1.7）。所有 App 域名和当前轮次请求/响应都为虚构，不发网络请求。

## 实跑范围与结果
| 检查 | 结果 |
|---|---|
| 原故障与候选 | 同样 14 组自测：原故障 0/14，候选 14/14；旧轮 15+24+14+9 共 62 项全通过。 |
| Feed 全量、增量 | 只删除四重条件齐全的卡。全量及增量各自处理，空增量原样放行，游标、同步标记不换。正常推荐、meta 空/数组、tracking 空/非字符串均保留。 |
| Detail 开关 | 独立四组合、再次执行幂等；只把详情页 news 的 hero 改 compact。两个开关关时字节不变；不改非目标详情卡或旁支数组。 |
| 请求负例 | 错域名/协议/端口/路径/方法以及 304、非 200 放行。 |
| 数据安全 | 用结构位置和原始文本片段，不对整数调用 Number，不重新序列化整个正文。保留大整数、指数、负零、导航转义、分页，以及根部无关内容。重复键（含转义别名）拒绝判定并返回原样；128 层是本地保守解析限制，不是手机兼容上限。畸形或无目标数组不改。有改变的数组允许重排分隔空白，非目标条目原始 token 不改。 |
| 大响应 | 621,033 字节、10,000 卡，删掉 1,000 确认目标、9,000 个大数字 token 与游标保留；本环境三次约 41.1/36.5/36.1ms。此数据只说明这一次本地运行，不是手机性能、真机内存或并发保证。 |

## 三个多故障和补证
- `mixed-1`：域名不匹配、MITM 不匹配且关闭全部开关。先判请求不在授权目标内，不扩大 MITM。
- `mixed-2`：正文 Rewrite 确有标记、模拟 Script 被抑制，但版本未知。只报证据不足，先补实际加载版本和同交换日志；换成已证版本的对照，才报正文竞争。
- `mixed-3`：候选运行并删除目标，后置重建把目标带回。通过同一交换的三段内容验证；前置重建再执行候选后，目标未重现且 compact 仍正常。不是所有场景都能证明重建顺序。
- 另有已运行却缺输出、MITM 确实不匹配、双关和 304 对照；结果只绑定各自响应。未看到最终正文或 UI，不能宣布去广告成功。

## Loon 语义、取舍与回滚
优先评估了[原生 Rewrite](https://nsloon.app/docs/Rewrite/rewrite_v2/)（有 JSON jq，支持按规则编排）。本题还要求保留**原始**数字 token 与未动文本；当前没有 Loon 内置 jq 原样保留这些特性的真机证据，不把已实现的按位置拼回换成整段 JSON 重序列化。样例使用单个正文处理器合并两个开关，患同 URL 竞争时，先证明命中的正文 Rewrite 与来源，再在隔离配置协调，不假定脚本一定会跑。[官方 Script](https://nsloon.app/docs/Script/script_v2/)说明正文 Rewrite 可令同响应的 Response Script 不执行；[Script API](https://nsloon.app/docs/Script/script_api/)用于核对正文入口。Node VM 只模拟入口变量与 `$done`；没有运行 Loon 的插件解析、MITM、缓存、脚本加载或真实执行顺序。

样例地址是 `.invalid` 占位，不是可安装订阅。回滚：实验开关双关即原样输出；隔离配置撤下即可，不存在在线回滚操作。无部署、正式规则修改或退役项目恢复。待评审用未公开输入验证；不得把本轮替代实战。
