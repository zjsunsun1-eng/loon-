# 第六轮补训：响应诊断与所选接口一致

原始工单与评审反馈：`6eaf2f147d461c9239d066ce7ac5ca0127e54682:development/HANDOFF.md`。原第六轮答卷和隔离插件保持不变。本目录的 [候选](candidate.js)、[差分](candidate.diff)、[断言](verify.cjs)、[复跑脚本](run.sh)和[日志](results.txt)只针对诊断器。正文改写函数没有变。

- **错误一**：旧诊断把“任一全局开关开”当作当前响应一定有脚本。Feed 仅开 compact 时，隔离配置不存在任何可命中目标规则。现在该请求报 `disabled`，即使同一响应记有正文 Rewrite 也不报冲突。Detail 仅开 compact 仍有目标配置。两接口分别四组组合都用隔离 .plugin 的原始文本检验门槛（仅对三条固定语法做静态读取，不声称 Loon 实际执行）。
- **开关缺证**：状态必须为布尔且证据足够才能判竞争；已确定 feed 的 hideAds=false 时，不管 detail-only compact 是否有值，都没有该接口的目标功能。其它会改变命中判定的未知开关报 `insufficient`，不靠默认值猜当前快照。
- **错误二**：旧诊断先解构 `null` 直接抛异常。现在 null、非对象或数组等异常记录各自返回 `{id:null,result:"insufficient",...}`，不打断后来有效记录、不丢次序。缺 URL/方法单列缺证，不当作明确的近似接口不命中。半截记录和另一个响应的日志不能互相补证。

### 实跑与复现
Node v24.24.0。旧答卷在 13 个新增回归组只过 8 组，复现评审两个失败；补训候选 **13/13**。分别注入「feed 禁用判定回退」「空记录防护移除」「取消未知开关检查」，对应组均失败（3/2/1 组）。新候选通过原第六轮 **14/14**；前轮 **62 项**回归全通过。补训结果是自测，独立复验仍待进行。

从仓库根目录运行 `node development/calibration/round6/remediation/verify.cjs development/calibration/round6/remediation/candidate.js development/calibration/round6/round6.plugin`。完整复跑含历史：按[第四轮说明](../../round4/README.md)准备同三份固定插件文件，再运行 `bash development/calibration/round6/remediation/run.sh /tmp/weibo.plugin /tmp/zhibo8.plugin /tmp/hupu.plugin`。脚本只生成临时故障副本，退出清理。原插件、原答卷、正式订阅与部署完全不动。这不是 Loon 真机录制或执行证据。
