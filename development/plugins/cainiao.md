# 菜鸟净化

- **插件名**：`菜鸟净化`
- **文件**：`cainiao.plugin`（纯 Loon 3.5.4 `response.json.jq` 实现，无外部 JS 依赖）
- **发布状态**：**正式已上线，真机待使用验证**：[一键添加到 Loon](https://www.nsloon.com/openloon/import?plugin=https://loon-sunsun.vercel.app/cainiao.plugin)
- **抓包来源**：
  - 最新：`zjsunsun1-eng/loon-har-assistant` 私有附件 `asset_id: 927845349`（北京时间 `2026-12-23 20:15:03` 上传，`18,911,627` bytes，兼容总索引 commit `668b160209c994a658953886e1ed9a0a780ce32f`）
  - 基线：`zjsunsun1-eng/loon-har-assistant` 私有附件 `asset_id: 927405211`（北京时间 `2026-12-23 18:43` 上传，`26,527,149` bytes，兼容总索引 commit `48f541fba014ee783f0118126ab2a3362fb4973d`）
- **安全说明**：本插件及本档案不含任何原始抓包、Cookie、Token 或个人数据。

## 开关与证据映射

| 开关 | 默认 | 目标接口 | 精确匹配结构 | 说明 |
| --- | --- | --- | --- | --- |
| `cainiao_splash_ads` | `true` | `GET netflow-mtop.cainiao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.show.cn/1.0` (`s0050`/`s0051`) | `pitId == "553"` 下移除 `FlyAd` / `splashAdCategory` / `splash` / `preload_cn_` / `invalid_preloaded_ads`，并将 `forbidSplashAdInfo.forbid` 设为 `"true"` | 屏蔽开屏广告与预加载广告（保留 `pitId == "1287"` 灰度配置） |
| `cainiao_home_icons` | `true` | `GET e2e-mtop.cainiao.com/gw/mtop.cainiao.app.e2e.engine.page.fetch/1.0` (`s0031`) | `.data.data` 数组中 `.key == "app"` 且 `.config.type == "icons_2025"` | 移除首页金刚区快捷入口行（取包裹/寄包裹/裹酱/笔笔返/同城闪送等） |
| `cainiao_home_banner` | `true` | `GET e2e-mtop.cainiao.com/gw/mtop.cainiao.app.e2e.engine.page.fetch/1.0` (`s0031`) | `.data.data` 数组中 `.key == "todo"` 且 `.config.type == "banner_area_2025"`，过滤 `pitId == "2489"` / `type == "banner"` / `linkUrl` 含 `running-man` 的条目，清空后移除空模块 | 移除首页跑腿推广横幅（`点击立得20元券 免费叫跑腿`） |
| `cainiao_feed_ads` | `true` | `POST netflow-mtop.cainiao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.index.cn/1.0` (`s0010`/`s0011` 旧基线) | `.data.result[]` 中 `FlyAd` / `feeds_sdk_server_bidding_ad` / `adSourceDesc == "广告"` | 移除首页信息流广告（实验） |
| `cainiao_red_packet_ad` | `true` | `ads.batch.show.v2.cn/1.0` (`2114#0`) 与 `ads.show.cn/1.0` (`s0010` `pitId == "2117"`) | `activityId == "feedsRedPacketActivity"` | 移除首页红包推广与浮层活动（实验） |
| `cainiao_profile_vip` | `true` | `GET e2e-mtop.cainiao.com/gw/mtop.cainiao.app.e2e.engine.page.fetch.cn/1.0` (`s0026`) | `del(.data.data.vip, .data.data.banner)` | 隐藏「我的」`V2 萌新会员` 横条与底部推广横幅（如 `已为您申请包裹超时补贴`） |
| `cainiao_profile_share_earn` | `true` | `GET e2e-mtop.cainiao.com/gw/mtop.cainiao.app.e2e.engine.page.fetch.cn/1.0` (`s0026`) | `del(.data.data.packageArea.data["packageArea-share"])` | 隐藏「我的」常用功能中的 `分享赚现金`（严格保留 `packageArea-report` 包裹账单） |
| `cainiao_profile_wallet` | `true` | `GET e2e-mtop.cainiao.com/gw/mtop.cainiao.app.e2e.engine.page.fetch.cn/1.0` (`s0026`) | `del(.data.data.wallet)` | 隐藏「我的」`我的钱包 | 绿色回收` 推广横条 |
| `cainiao_profile_activity` | `true` | `GET e2e-mtop.cainiao.com/gw/mtop.cainiao.app.e2e.engine.page.fetch.cn/1.0` (`s0026`) | `del(.data.data.activity)` | 隐藏「我的」`热门活动` 整区（红包乐园、欢乐赢红包、地图寻宝、双11万人团） |
| `cainiao_profile_asset` | `false` | `GET e2e-mtop.cainiao.com/gw/mtop.cainiao.app.e2e.engine.page.fetch.cn/1.0` (`s0026`) | `del(.data.data.asset)` | 可选隐藏「我的」顶部 4 图标资产栏（积分商城/超时享/红包卡券/寄件优惠，默认关闭） |
| `cainiao_profile_order_extra` | `false` | `GET e2e-mtop.cainiao.com/gw/mtop.cainiao.app.e2e.engine.page.fetch.cn/1.0` (`s0026`) | 过滤 `order` 内 `type == "gouwu"` 与 `type == "huishou"` | 可选隐藏「我的订单」中的购物订单与回收订单（默认关闭，保留 `jijian` 物流订单） |
| `cainiao_taobao_auth_tip` | `false` | `ads.batch.show.v2.cn` 与 `e2e.engine.page.fetch` | `pitId == "1018"` (`authType == "2"` / `modalList`) | 可选隐藏未授权淘宝包裹提示卡（默认关闭） |

## 正常业务保护

- **「我的」页面**：保留 `header`（头像、昵称、出库码、设置、常用驿站）、常用功能核心入口（手机号、我的亲友、地址簿、我的客服、我的包裹、`packageArea-report` 包裹账单）、`order` 下的 `jijian` 物流订单，以及默认保留 `asset` 资产栏。
- **首页与底层**：保留 `header` (`search_2025`)、`switch` (`1223`)、底部导航 `2240`~`2249`、`1223#0` (`home_switch`)、`2459#0` (`Home202510`)、`ads.show.cn` 的 `pitId == "1287"` 灰度配置及 `v1.1` 接口。
- **包裹接口**：不拦截、不修改 `caps-mtop.cainiao.com` 包裹管理接口（`querypackagedynlist.cn`、`config.query.cn`、`package.sync`）。

## 离线回归测试（`jq-1.6`）

- 14/14 项离线回归测试全部通过：覆盖 `s0050` 开屏广告与预加载 SDK 广告、`s0051` 无效预加载清理与 `forbidSplashAdInfo.forbid = "true"`、`s0010` 红包浮层、`s0011` 灰度保留、`s0025` v1.1 无损、`s0026`「我的」默认与可选开关全组合、既有首页金刚区/跑腿/底部导航/信息流/红包/授权提示规则，以及 `caps-mtop` 包裹接口不命中。

## 发布与真机验收清单（交小菲菲 / Vercel）

1. 将更新后的 `cainiao.plugin` 发布到 `loon-sunsun` 项目（`[Mitm]` 主机名无新增，仍为 `e2e-mtop.cainiao.com, netflow-mtop.cainiao.com`）。
2. 真机安装后建议先杀进程冷启动验证：
   - 开屏广告是否消失（若客户端有本地缓存开屏图，需清一次缓存或等待下一次请求刷新）；
   - 「我的」页面会员横条、分享赚现金、绿色回收、热门活动整区与底部补贴推广卡已消失，且头像/出库码/常用驿站/包裹账单/物流订单正常；
   - 首页金刚区快捷入口与跑腿横幅保持隐藏，顶部搜索栏与底部导航正常。

## 正式发布记录

- 2026-12-23 20:45：菜鸟净化正式更新（插件20:30），Gemini 交接 `35ab06f4d85b8427ca6db586b0e0af5b9d651286`，使用其20:15上传抓包（18,911,627字节，兼容索引 `668b160209c994a658953886e1ed9a0a780ce32f`），沿用14/14 jq离线验收，不重复；恢复原图标，净化规则原样。12开关/14 Rewrite/0 Script/2精确MitM；开屏及我的页面推广默认净化。正式订阅 https://loon-sunsun.vercel.app/cainiao.plugin；预览 `dpl_GqQsXe8wAmY49M2v81W2Y9tGQuhm`、正式 `dpl_9A9XVzgAJ4zcqiw7hRuSzRXZKsmV` 均READY/HTTP200且全文一致，稳定域名指向正式，34资源中仅菜鸟UID变化。回滚旧20:07正式部署 `dpl_7CT5ANCCwZFeKwFh4YNTRvzCv5T2` 或单文件恢复 `5c3d7dbdee37b7039fc955486ad4466485bb5887`。真机冷启动与我的页待用户使用验证。


## 2026-12-23 21:23 新抓包诊断（只读，未改变正式规则）
- 21:23:03 上传完成，23,332,255 字节，292 个原始请求；自动兼容索引提交 `1a40c01dbe97b96dde18add572c9e52934c2c296`，该私有仓库保留原始数据。首次新版自动触发工作流成功，单次 Linux job 132 秒（按整分钟向上取整约3分钟，非账单）。
- 对照同接口 `e2e-mtop.cainiao.com/gw/mtop.cainiao.app.e2e.engine.page.fetch.cn/1.0`：20:15 样本 s0026 存在 `wallet`、`activity`、`banner`、`vip` 和 `packageArea-share`；21:23 样本 s0003（HTTP 200，JSON，原始条目31，兼容页1–3）没有这些字段，保留 `header`、`asset`、`content`、`order`、`packageArea-report`；物流、购物、回收订单仍保持默认可见。观察结果与20:30规则预期一致。
- 用户之前的截图显示时间20:18，早于20:45正式发布。不得用旧截图认定20:30版本失效。现有证据只证明最新捕获接口结构符合净化预期，不证明UI实时显示，也不单独证明过滤动作因果。等待用户确认当前界面，若残留再定位缓存、页面来源、接口变体或本地控件；不盲目改规则。当前正式订阅、源码、MitM、部署均未变化。


## 2026-12-23 21:32 菜鸟个人页缓存修复
- 用户21:27真机截图确认会员、钱包、热门活动仍在，分享推广文字消失但固定空卡残留。之前21:23真实接口字段消失不能等同UI消失；重新定位公开页面代码 0.0.43，所载 home chunk SHA-256 `5d6369159470b748427bd3b68279a0498b57470e4b35cecac40ebb68b85554da`。页面从 localStorage 和 _root_html 恢复旧状态，再将新响应浅合并至旧状态；删掉键不能覆盖旧缓存。会员、活动、底部横幅有空值渲染保护；钱包容器和分享卡片在前端固定渲染，单靠删除字段不可能保证移除整块。不得将会员等级伪造为其他等级。
- 复用4个既有开关，会员/底部横幅、钱包、活动的目标属性明确写 null，用新值覆盖缓存；分享数据原规则继续。保留全部12开关、14 Rewrite、0 Script、2 MitM，其他逻辑不变。两次抓包的代表性结构回放261断言通过、独立合成261断言通过（16种开关组合、旧缓存合并、幂等、正常业务保护、未知响应安全回退）。真机验证仍待反馈，固定钱包空壳、分享空位需精确前端改写，额外MitM尚待用户批准，不擅自扩大。
- 正式订阅不变，21:32部署 `dpl_8YhzjAZLrze765ztA63Kqj72iEC9`，预览 `dpl_46Ft9LYd9Dx4CGwSc7tTjLNcsBsK`；READY/稳定域名200正文一致，34资源仅菜鸟修改、33非目标UID完全不变。原生产 `dpl_9A9XVzgAJ4zcqiw7hRuSzRXZKsmV`（20:30）保持可回滚，原插件快照见 development/snapshots/2026-12-23/cainiao-cache-2132/previous.plugin。


## 2026-12-23 21:38 菜鸟固定页面布局修复
- 21:33重装后用户真机截图确认会员、热门活动、底部横幅和钱包回收推广均已消失，钱包固定整行及分享空卡仍在；用户明确表示未更新21:32版，因此该截图验证的是清空缓存后的20:30规则，不冒充21:32真机验收。21:35–36用户明确同意仅新增 `g.alicdn.com` MitM，同一正式更新合并21:32缓存修复。
- 原有12开关不变，追加3条精确Rewrite（17总计、0 Script、3 MitM），仅匹配已审公开菜鸟个人页0.0.43的 `p_home-index-d5201a23c41a940da123.js`，其他CDN文件不匹配。钱包组件在完成原有hooks后，仅当数据为空时返回null；分享卡在有真实跳转时才渲染，双布局均避免空格；报告、我的包裹、物流和其他卡不动。复用原独立开关，精确请求删除缓存验证头、响应no-store；无新采集、无外部传输。静态资源若已被WebView/service worker缓存，尚须真实刷新；新文件版本规则不会猜测命中，保持原数据处理回退。
- 公开CDN源文件SHA-256 `5d6369159470b748427bd3b68279a0498b57470e4b35cecac40ebb68b85554da`（只读验证，不重新分发），四种开关组合均通过Node语法检查，共71断言包括精确命中次数、重放不重复修改、正常包裹卡、不同URL/非200不触及、空值渲染。Loon引擎/iPhone实际前端未验，用户反馈为准。
- 21:38正式 `dpl_BT5fo5vdanxkrvgjjyf9nvvofnVf`，预览 `dpl_DaD2CcPEQ4bghJNji3JigWMbt8R2`，稳定域名200正文一致，34资源仅菜鸟改动，33其他UID不变；回滚 `dpl_8YhzjAZLrze765ztA63Kqj72iEC9`（21:32单文件备份development/snapshots/2026-12-23/cainiao-fixed-ui-2138/previous.plugin），保留旧20:30快照。


- **21:40真机截图验收**：相较21:33截图，原固定的「我的钱包」整行消失，分享空卡消失，两个正常包裹卡自动等宽填满；会员、热门活动和底部推广仍无，常用功能、物流/购物/回收订单及顶部资产栏仍可见（后两组原默认保留）。截图视觉确认21:38版目标效果，未执行点击业务测试。Gemini接口定位正确，新增前端补丁解决本地固定渲染；无需继续扩域。截图不公开归档。
