# 联通净化 V1.0：独立 Loon 转换
2026-12-27 18:50 北京。来源：应用户提供的 [Tag36/Surge](https://github.com/Tag36/Surge) [unicom.sgmodule](https://github.com/Tag36/Surge/blob/main/unicom.sgmodule) 进行功能梳理。原仓库未提供明确再分发许可，故不搬运源码、嵌入图标或签到凭证逻辑；接口名称、数据类型为行为参考，独立实现本仓库脚本。原模块、净化脚本、签到脚本的参考 blob SHA 分别为 26b9a46fda3946c621915ca0208541b5458fe5fe / 48da571a107efb1294cf6a1b4551fe55247b4dc0 / 6cc6c60bf7eefcd13bb79a8a190769af81f0add5。

## 交付
- 自有订阅：https://raw.githubusercontent.com/zjsunsun1-eng/loon-/main/unicom.plugin
- 自有脚本：https://raw.githubusercontent.com/zjsunsun1-eng/loon-/main/unicom-clean.js
- 14 个开关；一条精确请求拒绝、一个广告专用域名、单一响应脚本、2 个 MitM 域名。
- 只读响应处理，无网络请求、Cookie/账号收集或持久化。失配/格式错误/非200/明确错误码默认放行。
- [Loon Script](https://nsloon.app/docs/Script/script_v2/) 及 [Rewrite](https://nsloon.app/docs/Rewrite/rewrite_v2/) V2，参照本仓库已上线插件语法。单入口避免响应 Rewrite 抢占脚本。
- 现有订阅其他内容不改。首版缺少用户实包与真机，必须真机检验充值、通话/流量、套餐、客服、订单、刷新、首页/服务/我的各模块；不保证视觉全部生效。关闭插件即可恢复基线，关闭对应开关测试，smartad 域名规则需禁用整个插件恢复。

## 对照原模块
| 原模块内容 | 本版 |
|---|---|
| smartad.10010.com | 原生域名拒绝 |
| img.client.10010.com/homepopup/index.html | 精确原生请求拒绝 |
| playback.newbuy.chinaunicom.cn | 不全域拒绝，避免阻断正常视频 |
| accountListData、getclientconfig | 独立重写已存在的开屏广告字段/DTO 广告字段；不改变抽奖、口令、日志设置 |
| queryIndexCfig | 开屏、黑条、附近标签仅精确删除、购物频道、首页设备卡片显示开关；不改 eSIM、签到、引导及缓存时长 |
| homefusion/fuInter | 仅清空明确背景与浮窗广告数组；底栏原业务保留 |
| homePopUpActivityNew | 仅清空成功/合法结构下现存 data；不伪造状态 |
| getDataFromService/topAdGet、searchScrollWord | 精确接口清空广告/建议数组，仅明确字段名 |
| query517Active、queryIndexExclusiveOffers、queryOMO、queryIndexWaterfall | 独立处理活动显示、专属优惠、门店营销、推荐流；保留返回状态、业务结构 |
| getServiceHomeMarketingBits | 清空上下营销位，保留其他字段 |
| getMyUnicomDate、precisionKeyAndActivity | 推广标签/商品数组 |
| myPoints | 推广商品和卡片显示开关，保留真实积分余额 |
| aggregateFloorConfig | 营销轮播/更多推广模块，保留订单、购物车、优惠券、浏览历史及业务红点 |
| myColorfulRingtone、myRecommend、copywritingAdvertisement | 推广卡片显示及数组 |
| myWallet | 只改变已存在的展示开关，默认关；不改余额/金融业务 |
| navHome、index/queryCfig、serviceReminder、querySmartServicekhd、newUserInfo、getDeviceInfo | 不改正常客服/签到/WiFi/服务提醒（包括流量）、流量信息、设备详情等业务接口 |
| activityRecharge2026/pop/queryPopInfo | 不伪造活动次数或限制状态；无实包时保留 |
| homejingxuan12/myinfo12 HTML、App内设置、Map Local 4图标 | 不转移第三方注入和图标；以 Loon 开关取代设置，首页推荐流走明确 JSON 接口。原本HTML独立隐藏块尚未迁移 |
| 每日签到、请求抓取凭证、签到账号管理/清除 | 未纳入，保持登录和签到官方流程，避免捕获账号/刷新凭证/自动领取奖励 |

## 验收
`node --check unicom-clean.js`；`node development/tests/unicom-v1.0/test.cjs ../../..`（从测试目录运行时），或在仓库根目录 `node development/tests/unicom-v1.0/test.cjs .`。
20 个模拟接口场景、180 条断言，包含正常结构、关闭开关、错误及异常放行、幂等、主机/路径边界、默认保留钱包、旧业务接口排除、无联网/凭证代码。无用户真实 HAR，未执行 Loon 真机。发布不依赖 Actions。


## V1.1 图标补齐（2026-12-27 18:58 北京）
- 根据用户反馈仅补充 `#!icon`、更新时间、版本号；已目视核查 Apple App Store CDN 512×512 原图为白底红色联通盘长结＋China unicom 字样，无活动或广告。原始来源：[App Store 图标](https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/e4/35/9c/e4359c01-dc63-4772-4134-443103cbdb21/AppIcon-0-0-1x_U007epad-0-11-0-85-220.png/512x512bb.jpg)，不生成、不修改图像。
- [Argument] 及之后的配置逐字节与 V1.0 一致，14开关、响应脚本与所有净化规则无变化，原订阅链接不变。


## V1.2（2026-12-27 19:11 北京）：内置设置与H5路由补全
用户真机反馈 V1.1 Loon开关无效果、原模块含“净化设置”。静态核实 V1.1 的参数默认覆盖错误（缺参数全部关闭）、缺少原模块两个精确H5入口，原模块 HTML/UI 层才是我的页面布局的必要环节之一。Loon 官方文档确认 Object 参数语法兼容、响应 status 为 Number、同方向 HTTP first-match；实际无真机抓包，不能断言每个失败原因已经验证。
本版独立实现：myinfo12/index.html 真实官方标题“我的页面”与 #app 守卫，公开前端 bundle 确认 .mypage、myPackage、new12-box、screenTypeDiv 及我的页面组件；新增非克隆按钮，优先插在“我的订单”旁，找不到则放在我的页面顶部；9项内置净化选项（总开关、首页4项、我的4项），保存/恢复；仅用精确同域虚拟请求路由和本机 Loon 布尔存储，保存前探测本地响应，关闭凭证/Referer，拒绝额外字段及错误来源，不处理账号、签到。面板保存优先于 Loon 初始开关，恢复默认恢复 Loon 参数；独立广告域名规则不受总开关管控，需关闭整个插件。钱包、含流量的服务提醒仍默认关闭隐藏（即保留）。
首页精选 homejingxuan12/index.html 真实官方标题“精选”及 #app 守卫独立 CSS，开关控制；不清理未知模块。原静态 popup 规则改由精确请求脚本控制，HTML 只对这两条路径要求重新取得，保持官方CSP，避免全局缓存清除；JSON 20旧场景保留，serviceReminder 默认放行。我的页面DOM仅精准推广标签及已知局部，不覆盖订单/客服/实际余额、真实流量/套餐等正常业务，不复制第三方图标/HTML源码或注入签到逻辑。
16个Loon开关、1条域名规则、0 Rewrite、3个脚本入口共用一个自有版本化JS、2个MitM保持。完整证据及复现：[V1.2测试](../tests/unicom-v1.2/README.md)。旧V1.1图标原样保留，旧JS原样保留，原V1.1订阅可从 [rollback](../snapshots/2026-12-27/unicom-v1.1/unicom.plugin) 恢复。正式订阅入口不变；不覆盖Vercel旧站。真实用户设备必须重启联通并验收，未知缓存/CSP/登录态页面渲染尚不能宣称成功。


## V1.3（2026-12-27 19:20 北京）：Duo设置按钮防裁切与静态兜底
用户19:16真机反馈 V1.2净化实际有效，但没有设置入口。V1.2入口依赖.mypage异步渲染且尝试插入同一行，Duo截图的五个原生/网页卡片已占满一行，可能导致第六个入口裁切（并非已证明根因）。V1.3只改入口：识别截图已知标签，设置另起一行，在五卡下方；未挂载、无法定位、元素被裁切或滚出视野时，独立红色净化设置按钮在已证实H5响应body中静态插入，并支持Vue重绘恢复、resize/scroll重新检测；固定日志提示可用于真机取证。不删除业务按钮，不增加MitM或API。本地保存及JSON过滤逐字与V1.2一致；钱包、服务提醒、图标和全部现有开关不变。用户真实H5是否被命中仍未知；若静态红色按钮也不出现，需抓“打开我的”这一段确认H5 URL/是否由原生界面渲染，再定向处理，不盲目跨域注入。
测试 [V1.3专项](../tests/unicom-v1.3/README.md)，256离线断言。旧 [V1.2订阅](../snapshots/2026-12-27/unicom-v1.2/unicom.plugin) 原样归档，原JS保留。
