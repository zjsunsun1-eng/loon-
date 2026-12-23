# 菜鸟净化

- **插件名**：`菜鸟净化`
- **文件**：`cainiao.plugin`（纯 Loon 3.5.4 `response.json.jq` 实现，无外部 JS 依赖）
- **发布状态**：**待小菲菲通过 Vercel (`loon-sunsun`) 发布上线并完成真机验收**
- **抓包来源**：
  - 最新：`zjsunsun1-eng/loon-har-assistant` 私有附件 `asset_id: 928163470`（北京时间 `2026-12-23 21:25:23` 上传，`23,332,255` bytes，兼容总索引 commit `1a40c01dbe97b96dde18add572c9e52934c2c296`）
  - 历史：`asset_id: 927845349`（北京时间 `2026-12-23 20:15:03`）、`asset_id: 927405211`（北京时间 `2026-12-23 18:43`）
- **安全说明**：本插件及本档案不含任何原始抓包、Cookie、Token 或个人数据。

## 最新变更（2026-12-23 21:47）

根据最新「我的」截图与抓包 `s0003`（`mtop.cainiao.app.e2e.engine.page.fetch.cn/1.0`）：
- `cainiao_profile_asset` 默认改为 `true`：隐藏顶部 4 图标资产栏（积分商城/超时享/红包卡券/寄件优惠）。
- 新增 `cainiao_profile_package_cards`（默认 `true`）：移除 `.data.data.packageArea`（我的包裹/分享赚现金/包裹账单）。
- 新增 `cainiao_profile_order`（默认 `true`）：移除 `.data.data.order`（我的订单整区）。
- 保留 `.data.data.header`（头像、昵称、出库码、常用驿站及 4 个常用功能入口：手机号/我的亲友/地址簿/我的客服）、`.data.data.content` 及底部导航。
- `cainiao_profile_order_extra` 保留为默认 `false`，供关闭整区隐藏时单独过滤购物/回收订单。
