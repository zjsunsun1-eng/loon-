# 虎扑0.2.2正式转正

## 2026-12-24 15:57 北京｜虎扑净化 0.2.2 正式转正
用户14:59确认圣诞大战开关恢复；15:46反馈偶尔轻微闪白，15:57明确批准测试版转正。直接采用14:54的0.2.2-warm-test（1283d4d…，blob 4d37ae010207771fa068c431017be85a0cb93d7b），只改名称、版本、日期、简介，所有功能配置逐行一致；原42开关、湿乎乎保护、两JS、三MitM保留，新增默认开启 splash_envelope_test，总43开关/51 Rewrite/2 Script/3 MitM。仅精确HTTPS POST getOther/v3 唯一pid=999换用既有备用空响应；关闭新增开关恢复0.2.0行为，其他广告位保持。继承13实包966请求、15680断言及57导航回归，不重复测试。此前4份新HAR对照（13:27–13:40，详见专项案例），偶尔极短闪白不能证实原生视图归因，不宣称完全消除；不继续试错。
正式订阅 https://loon-sunsun.vercel.app/hupu.plugin 不变；dpl_8wPt8pbMosj6VaSZLpD93C7Dohic READY，35/35线上HTTP200、34非目标资源逐字节一致（包括菜鸟V6/脚本/图标）。源码 c93cd8b40920d74c9b1ecafcecc6733344ee6c33，blob 50eb1abcb97074f65c07e399a46aff3a1994c085，SHA256 f3560c905ac51001eceaa1b662bc4d1afa15127a17410598ada6774edab48861。旧版单文件回滚 development/snapshots/2026-12-24/hupu-promote-1557/before/hupu.plugin；历史测试仍保存，设备关闭/移除独立测试，刷新原正式订阅，避免叠加。发布提交Actions 0次，未触发工作流；无需新HAR。完整证据 development/snapshots/2026-12-24/hupu-promote-1557/deployment.json。
