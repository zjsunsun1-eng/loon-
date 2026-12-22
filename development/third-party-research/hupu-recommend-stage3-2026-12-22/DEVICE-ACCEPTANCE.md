# 虎扑首页推荐流｜真机独立验收（尚未执行）

范围：只验证独立候选，不叠加整套 Cloinhc，不改正式插件、规则、用户原设置、MitM、Vercel。工具当前未发现可控 iPhone Loon；jq、Node 宿主与 Builder 不作为原生结果。

1. 记录 iPhone / Loon 版本与 Build、虎扑版本、候选文件版本，候选默认 OFF，现有环境与约80个插件原样。若有重复同一路径 Body Rewrite/Response Script，先只读取证；不调整正式项作为查因捷径。
2. 如授权只添加独立候选，iOS「文件」把候选插件保存至 iCloud Drive → Loon → Plugins，独立 JS 放到 Loon 实际目录中的 Scripts；不覆盖同名文件。用 Loon 订阅插件入口填完整带扩展名的候选文件名；界面名及 Scripts 目录以当前设备实际可见为准。导入后如发现候选默认非 OFF、找不到本地候选或要求加 MitM、手改主配置，停止。
3. OFF 基线：虎扑首页推荐下拉一次、下滑加载下一页一次；记录本次是否真发出目标请求、是否可见确定的广告槽、正常卡片及排序/可点击。可用时捕捉请求详情时间、状态、候选标识、处理时长，不分享身份、Cookie 或查询串；无目标时本步不具广告因果证据。
4. ON 验证：只开候选，同同类动作重复一次。对照正常文字/图片/导航、刷新、滚动分页、普通卡片点进再返回；检查推广位消失后是否还残留空白或滚动断层。优先证据是同一键控规则命中与实际界面；推荐列表动态变化，不能把不同刷新读到不同条目视作删除证据。
5. OFF 回滚：关候选再刷新+下一页，确认候选不再改写且体验恢复。广告不是每次投放，不因 OFF 当次没广告判定回滚失败；以新请求、实际开关和命中证据判断。不需要重装、清缓存或改正式设置。出现空白、点不进、分页卡死/慢、同路 Script 缺席、配置加载取消，立即关候选；必要时移除候选订阅，测试文件可单独移出。
6. 报告分开：语法加载、目标请求命中、App 界面、分页/恢复、约80个插件的现有组合抽样。没有诊断日志不伪造规则匹配；组合取样不宣称完整配置或稳定性通过。这个计划不读取任何私有 HAR。

官方依据：[正式版本本地插件公告](https://t.me/s/loonnews/1436)、[本地脚本与插件公告](https://t.me/s/LoonNews?before=1427)、[Plugin加载与参数](https://nsloon.app/docs/Plugin/)、[Rewrite v2](https://nsloon.app/docs/Rewrite/rewrite_v2/)、[Script v2](https://nsloon.app/docs/Script/script_v2/)、[规则及请求记录](https://nsloon.app/docs/Rule/)。Loon 文档指出 Response Body Rewrite 可阻止同响应的 Response Script；若发现重叠，对“只测候选且不动正式”的要求与同一路径并行可能不兼容，直接保留阻塞。


## r3 特别注意
- 仅本地两个r3文件。首次候选开关必须 OFF；官方文档说明 Script 响应修改后宿主负责传输头。测试时核查实际 Loon script 日志 `[recommend-lab-r3] changed=true/false inputBytes=... outputBytes=... elapsedMs=...`，以及目标实际 response Content-Encoding/Length 与 App UI，不输出/分享私人请求头或原始账号信息。真机未命中、未出现广告或脚本格式无法确认时保持待验；不要重装或改正式配置。
- 观察相同一轮下拉刷新与下一页的端到端请求耗时；若 iOS 无可用 Loon CPU/峰值工具，记未知，不将 Node 日志视为真机资源测量。可在用户允许时从现有 HAR 助手私密提交本轮抓包，保留原件不对外公开。

