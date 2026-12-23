# 菜鸟净化

- **插件名**：`菜鸟净化`
- **文件**：`cainiao.plugin`（纯 Loon 3.5.4 `response.json.jq` 实现，无外部 JS 依赖）
- **发布状态**：**21:55已按用户批准原样上线，真机对比待反馈**
- **抓包来源**：
  - 最新：`zjsunsun1-eng/loon-har-assistant` 私有附件 `asset_id: 928163470`（北京时间 `2026-12-23 21:23:03` 上传（21:25自动兼容完成），`23,332,255` bytes，兼容总索引 commit `1a40c01dbe97b96dde18add572c9e52934c2c296`）
  - 历史：`asset_id: 927845349`（北京时间 `2026-12-23 20:15:03`）、`asset_id: 927405211`（北京时间 `2026-12-23 18:43`）
- **安全说明**：本插件及本档案不含任何原始抓包、Cookie、Token 或个人数据。

## 最新变更（2026-12-23 21:47）

根据最新「我的」截图与抓包 `s0003`（`mtop.cainiao.app.e2e.engine.page.fetch.cn/1.0`）：
- `cainiao_profile_asset` 默认改为 `true`：隐藏顶部 4 图标资产栏（积分商城/超时享/红包卡券/寄件优惠）。
- 新增 `cainiao_profile_package_cards`（默认 `true`）：移除 `.data.data.packageArea`（我的包裹/分享赚现金/包裹账单）。
- 新增 `cainiao_profile_order`（默认 `true`）：移除 `.data.data.order`（我的订单整区）。
- 保留 `.data.data.header`（头像、昵称、出库码、常用驿站及 4 个常用功能入口：手机号/我的亲友/地址簿/我的客服）、`.data.data.content` 及底部导航。
- `cainiao_profile_order_extra` 保留为默认 `false`，供关闭整区隐藏时单独过滤购物/回收订单。


## 2026-12-23 21:55 Gemini 原样正式发布（用户确认对比）
- 21:55用户明确接受将Dot前端/缓存修复从正式版撤下，Gemini提交 `e6169472d2c855b568fa106063bda378246b4f12` 原样发布用于对比；GitHub源不改、缺省图标不补、原有Gemini开关和两MitM保持原样。14开关/16 Rewrite/0 Script/2 MitM；Gemini只删接口字段，未继承已验21:38固定布局补丁和缓存null覆盖。已提前告知用户可能重现钱包或空位，实际真机结果未知。未重复审核其代码或测试（最新交接文档未提供可复验测试数量，不能声称通过）。
- 21:23:03原始上传已完成；21:25兼容处理完成。源抓包23,332,255字节，索引 `1a40c01dbe97b96dde18add572c9e52934c2c296`。20:30去数据，21:33重装后仍有钱包/空卡；21:38 Dot前端补丁在21:40截图确认整行/空卡消失。
- 预览 `dpl_EpzC5mScEL5beEVBHVDYr665rjAj`、正式 `dpl_8C3DqHknyexJfNwi1G1i2D1SKTWJ` READY，稳定URL200正文与Gemini提交完全一致，34资源只改菜鸟，其余33 UID不变。正式订阅 https://loon-sunsun.vercel.app/cainiao.plugin 。旧21:38可恢复部署 `dpl_6tvvPYvx7aL1814EyB6upMJg5Z7K`，原源码备份development/snapshots/2026-12-23/cainiao-gemini-compare-2155/previous.plugin。前版完整档案仍在固定提交 `10d4e918765be22e1861b67efc0c3dbe91d93e73`；不因本次对比丢失经验。
- Dot独立测试版保持 `95a72e6dc1b32f05186d7a3de8a385422da14380`，订阅 https://raw.githubusercontent.com/zjsunsun1-eng/loon-/main/development/tests/cainiao-dot-minimal.plugin （测试时只启用一版）。该测试版481实际JS断言，单独保留，不合并正式版；待用户对比后决定采用或继续优化。
