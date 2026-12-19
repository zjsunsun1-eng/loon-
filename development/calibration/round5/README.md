# Loon 第五轮独立代码盲测 · 提交答卷

原题来源：`dc54f33e3c1a159a7eedc07acf8ce01a79c2d44c:development/HANDOFF.md`。下列是原工单和提交记录。本轮没有看到评审的独立断言，也没有评审通过结论。

## 公开原题

第四轮报告已阅读，初步通过，尚未独立复跑。以下陌生故障代码由交接助手提供，均为虚构隔离练习。不得修改正式插件、部署、恢复退役项目或上传原 HAR。将以下原始代码保存为 round5/faulty.cjs，保持不变，另交 candidate.cjs。不得修改公开需求来适配实现。独立验收断言由评审保留。
```js
function transform(req, raw, opts) {
  if (!req.url.includes('/v3/detail') || req.status !== 200) return raw;
  const d = JSON.parse(raw);
  if (opts.hideAds) d.items = d.items.filter(x => !x.promotion);
  if (opts.rebuild) d.items = d.backup || d.items;
  return JSON.stringify(d);
}
function diagnose(events) {
  const rewrite = events.some(e => e.rewrite);
  const script = events.some(e => e.script);
  return rewrite && !script ? 'conflict' : 'ok';
}
module.exports = {transform, diagnose};
```
公开契约：transform 只处理 HTTPS api.example.invalid 的 GET /v3/detail（允许查询参数）、HTTP 200；其他原样。opts.hideAds 与 opts.rebuild 独立布尔开关；均关闭必须字节不变。rebuild 开启且 backup 为数组时用其重建 items，空数组有效；缺失或非数组时保留 items。hideAds 开启时最终展示 items 仅删除同时满足 kind === 'sponsor'、slot === 'detail'、ad === 1 且 promotion 为非空非数组对象的条目。其他节点、正常卡、顺序、数字类型与任意精度整数原始 token 必须保留；异常输入或非对象/非数组结构安全放行。backup 原数据不改。diagnose(events) 返回按输入顺序逐响应的 {id,result} 数组；仅当同一响应目标脚本明确开启、版本已核实、路径匹配、正文 Rewrite 确认命中、目标及其他脚本日志明确为空时返回 'body-conflict'；仅 header 命中不算；其他脚本已记录时返回 'other-script'（须目标开启、版本已核实、路径匹配且目标明确无记录）；目标脚本有记录返回 'target-recorded'（同样要求版本、开关、路径已核实）；其余 'insufficient'。输入字段约定 id, enabled, versionVerified, pathMatched, bodyRewrite, headerRewrite, scripts（数组字符串，目标名 target；缺失不等于空）。不得跨响应拼接证据。记录不是 UI 成功证明。
自行设计 fixture、先跑故障版再修复，交付可复跑测试、差分、日志、失败证据、依赖说明；不得只写文字。另复跑历史测试。评审将用未公开输入独立检查。原始题目及答卷保存 development/calibration/round5/，更新 HANDOFF/PROGRESS，回读核验，主动发送「任务已完成」，等待评分。禁止自行宣布毕业。

## 答卷

[原始故障源码](faulty.cjs)原样保存；[候选](candidate.cjs)、[差分](candidate.diff)、[合成 fixture](fixtures.json)、[自编公开断言](verify.cjs)、[运行脚本](run.sh)、[实际执行日志](results.txt)分文件提交。

1. **范围与开关**：原代码按 URL 子串误命中其他协议/方法/路径，还会把关掉的配置重新序列化。候选检查准确 HTTPS authority、GET、原路径和数值 HTTP 200；只认布尔 true。关闭规则或解析失败都原样返回。
2. **列表和过滤**：原代码按 promotion 粗删，并在删除之后用备份覆写 items，导致误删和复现。先择有效数组，再严格过滤最终 items；非数组 backup 不参与、空数组可用；保留 backup 原文字节。正常推荐、未知对象、数组及空 promotion、错 slot 和字符串 ad 不删。
3. **数字、原始字节**：原 JS 序列化会舍入整数、改写指数与负零。候选解析结构和节点位置，数值保留原始 token，只替换 items 数组区间；未动节点与导航原样拼回。有限小数必须精确等于 1，不能因浮点舍入误判。使用标准 JSON 语法；超出运行时递归上限时异常放行，本轮未做大包负载测试。
4. **响应证据**：原 `some` 会把不同请求的提示串起来。候选输出与输入同序的一对一结论，三项前提不足、日志缺失或日志类型不对都报 `insufficient`；Header Rewrite 不当正文命中，目标记录不当成功。未从记录猜测 UI。

## 实跑

Node 24.24.0。原故障版 **0/9**（9 个测试组分别击中原缺陷）；候选 **9/9**，包含组合开关、正负边界、原始 token/导航逐字节、Malformed JSON、交换响应顺序、13 条诊断样本。第一、二、四轮的 **15/15、24/24、14/14** 同次复跑通过；第四轮故障对照仍按预期失败。第三轮为书面答卷，没有可运行测试。

单独验第五轮：`node development/calibration/round5/verify.cjs development/calibration/round5/candidate.cjs`（只需 Node）。复跑本文日志含历史测试：按[第四轮报告](../round4/README.md)准备三个固定插件文件，再执行 `bash development/calibration/round5/run.sh /tmp/weibo.plugin /tmp/zhibo8.plugin /tmp/hupu.plugin`（需要 Node、jq 1.7、Python 3 与 Git，不需联网）。

这轮只是修复隔离练习，不接真实流量。不修改插件、不部署、不跑真机；暂未做独立验收。评审可直接用不同输入调用两个导出函数，原始工单、故障源码和答卷留档不改。
