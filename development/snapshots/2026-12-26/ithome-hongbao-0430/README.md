# IT之家红包横幅修复（2026-12-26 04:30 北京时间）

## 真实证据（不包含抓包原文）
- Google Drive 12月26日 04:27:13 上传，HAR 75 个请求，IT之家 appver 955。具体原始私有文件由授权用户保留；本目录不提供原始抓包、请求头、认证数据、个人标识、业务正文或私有下载链接。
- GET `napi.ithome.com/api/topmenu/getfeeds` 200 JSON 的 `data.list` 共 21 条，包含 17 条正常新闻和 3 个其他模块，另 1 条为 `feedType=10004` / `feedContent.itemType=1`，指向支付宝活动资源 `https://img.ithome.com/zuihuimai/static/s11/2026-zfb/banner.html?t=20261226`。独立 HTML 请求 200，标题“支付宝天天领红包”，页面标注“广告”，加载同目录 banner1.png，与用户截图一致。
- 现版只识别红包类型 10023 + templateName=hongbao；购物广告规则以 smallTags 广告标记为依据。新横幅没有这两类标记，因此未拦截。

## 最小变更
扩充正式 `removeHongbao` 原生 jq：在相同响应中，只删除 10004 + itemType 1 + 指向已证实的年度支付宝红包 banner 路径的整条数据项，不靠广告文案，不新增 CDN 拒绝、脚本、开关或 MitM。不影响其余规则及未知模块。原有 10023 红包规则保留。开关关闭时保持旧行为。

## 验证
- 真实 HAR 单个目标响应：jq CLI 实际执行所有 16 个首页开关组合，启用红包开关时 21→20，非目标 20 条深度一致；关闭时全部 21 条与原响应一致；16 次重复变换幂等。其他四项规则表达式保持不变。
- 另用人工合成边界样本检查 12 种模块/URL差异和旧红包兼容，4 种无列表/异常列表；全部通过。
- `fixture.json` 为人造新闻和其他模块 + 最小已证实广告形状；无真实新闻正文或用户请求数据。运行此目录下：
  `python3 test.py /path/to/ithome.plugin`
  可复验候选实际表达式 16 个首页开关组合、16 次重复及 16 个边界，共48检查。实际原始 HAR 回放无法从公开 fixture 重新生成，不将人造 fixture 声称为真实回放。
- jq CLI 通过不等于 Loon/iPhone 实际通过；需用户刷新频道验证真实横幅整行消失及布局补齐。

## 回滚
基线 Git blob b32aaf7204a600d8205b87dd8d3b56a00f0bac7c（GitHub main 原 `ithome.plugin`），部署前 Vercel 原内容一致（原末尾换行差异）。可临时关闭“去除首页红包推广”（旧红包同时恢复），永久回滚则恢复该 blob 的原规则与日期并重新部署原正式订阅。无需改变 MitM、规则顺序或其他净化功能。没有发布原始抓包或启动 Actions。

## 正式回读
Vercel 生产 dpl_J6mj5ZnoDJkaHZgNkqK5nvZwSMQm READY，https://loon-sunsun.vercel.app/ithome.plugin HTTP200/2427 bytes，SHA256 与候选一致。58项生产资源 SHA1 全部匹配，57非目标UID和正文不变。实际部署基线 dpl_4oZ8XJXy335cHzdFfYim5EBpRncL。仅目标更新，真机尚待确认。
