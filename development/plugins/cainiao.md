# 菜鸟净化

- **插件名**：`菜鸟净化`
- **文件**：`cainiao.plugin`（纯 Loon 3.5.4 `response.json.jq` 实现，无外部 JS 依赖）
- **发布状态**：**正式已上线；真机待使用反馈**：[安装](https://loon-sunsun.vercel.app/cainiao.plugin)
- **抓包来源**：`zjsunsun1-eng/loon-har-assistant` 私有附件 `asset_id: 927405211`（北京时间 `2026-12-23 18:43` 上传，`26,527,149` bytes，兼容总索引 commit `48f541fba014ee783f0118126ab2a3362fb4973d`）
- **安全说明**：本插件及本档案不含任何原始抓包、Cookie、Token 或个人数据。

## 开关与证据映射

| 开关 | 默认 | 目标接口 | 精确匹配结构 | 说明 |
| --- | --- | --- | --- | --- |
| `cainiao_home_icons` | `true` | `GET e2e-mtop.cainiao.com/gw/mtop.cainiao.app.e2e.engine.page.fetch/1.0` (`s0031`) | `.data.data` 数组中 `.key == "app"` 且 `.config.type == "icons_2025"` | 移除截图红圈金刚区快捷入口行（取包裹/寄包裹/裹酱/笔笔返/同城闪送等） |
| `cainiao_home_banner` | `true` | `GET e2e-mtop.cainiao.com/gw/mtop.cainiao.app.e2e.engine.page.fetch/1.0` (`s0031`) | `.data.data` 数组中 `.key == "todo"` 且 `.config.type == "banner_area_2025"`，过滤 `pitId == "2489"` / `type == "banner"` / `linkUrl` 含 `running-man` 的条目，清空后移除空模块 | 移除截图红圈跑腿推广横幅（`点击立得20元券 免费叫跑腿`） |
| `cainiao_feed_ads` | `true` | `POST netflow-mtop.cainiao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.index.cn/1.0` (`s0010`/`s0011`) | `.data.result[]` 中 `FlyAd` / `feeds_sdk_server_bidding_ad` / `adSourceDesc == "广告"` | 移除首页信息流广告（实验） |
| `cainiao_red_packet_ad` | `true` | `POST netflow-mtop.cainiao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.batch.show.v2.cn/1.0` (`s0008`) | `.data["2114#0"][]` 中 `activityId == "feedsRedPacketActivity"` | 移除首页红包推广活动（实验） |
| `cainiao_taobao_auth_tip` | `false` | `ads.batch.show.v2.cn` (`s0008`) 与 `e2e.engine.page.fetch` (`s0030`) | `pitId == "1018"` (`authType == "2"` / `modalList`) | 可选隐藏未授权淘宝包裹提示卡（默认关闭） |

## 正常业务保护

- 保留 `e2e.engine.page.fetch` 中的 `header` (`search_2025`)、`switch` (`1223`) 及底部导航 `2240`~`2249`（`s0032`，因 `.data.data` 为对象而非数组，不会被首页数组规则命中）。
- 保留 `ads.batch.show.v2.cn` 中的 `1223#0` (`home_switch`) 与 `2459#0` (`Home202510`)。
- 不拦截、不修改 `caps-mtop.cainiao.com` 包裹管理接口（`querypackagedynlist.cn`、`config.query.cn`、`package.sync`）。

## 离线回归测试（`jq-1.6`）

- 9/9 项离线验证全部通过：`s0031` 金刚区与跑腿横幅精确移除、非跑腿 `todo` 保留、`s0032` 底部导航无损、`s0030` 弹窗默认无损及可选开关仅清 `1018`、`s0010`/`s0011` 仅移除 `FlyAd`、`s0008` 仅清 `2114#0` 红包并保留 `1223#0`/`2459#0`、`s0007` 空响应无损、`s0023` 包裹列表 URL 不被匹配。

## 发布与真机验收清单（交小菲菲 / Vercel）

1. 将 `cainiao.plugin` 发布到 `loon-sunsun` 项目（可选补充官方菜鸟 App Store `#!icon=`）。
2. 真机安装后核对：
   - 首页金刚区快捷入口行与「20元券 免费叫跑腿」横幅已消失且无空白占位；
   - 顶部搜索栏、`查包裹 / 寄退包裹·0` 标签栏、底部 5 个导航 tab 与正常包裹列表完整可用；
   - 若出现异常，可单独关闭对应实验开关快速定位。

## 首次正式发布记录
- 2026-12-23 20:07：菜鸟净化首次正式发布，Gemini 交付 commit 463cfaa77ab7849618638601bc7246c45259bffe；18:43上传原始 HAR 26,527,149字节、兼容索引48f541fba014ee783f0118126ab2a3362fb4973d。沿用其9/9 jq离线验收，不复跑；正式仅追加Apple CDN 512×512图标和19:57元数据，5开关/6 Rewrite/0 Script/2精确MitM不改。正式订阅 https://loon-sunsun.vercel.app/cainiao.plugin；预览 dpl_6WZnCpUs83FZGabdb7e7R7mfFS4G、正式 dpl_7CT5ANCCwZFeKwFh4YNTRvzCv5T2 均READY/HTTP200且全文一致，主域名指向正式，34资源仅新增cainiao.plugin，原33 UID完全不变。Git blob 7a3d0210d6eabff5d85a6d6531e5f91ec0154ac4、SHA-256 eb6a2d0ba5506cdb8cf6fa581aa306ab9f0179bd511489c4f0617d1af65d3574；首次发布，回滚优先用户停用菜鸟或单文件恢复（无旧菜鸟文件），旧生产 dpl_Ft4s1agyufxLJpJXryeBUk3vp1yK 备份；真机待使用反馈，不重复专项验证。证据 development/snapshots/2026-12-23/cainiao-release/evidence.json。
