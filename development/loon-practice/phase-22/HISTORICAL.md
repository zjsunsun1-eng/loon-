# 历史已知案例：证据与推断分离

本轮先回读归档，且复跑可取得的**原冻结历史合成回归**，没有使用新原始私人 HAR。当前私有原件收件箱仅列到较新的 HAR 资产，无法从可核实的历史捕获标识定位同一旧原件及安全的配对展示体验；历史报告里的旧真实 A/B 和计数不重算本轮。没有真实展示正/负配对时不重构假装成真实流量。

| 案例 | 已有真实证据（既往档案） | 仍待证 / 本轮 |
|---|---|---|
| [微博图片广告 V4](https://github.com/zjsunsun1-eng/loon-/blob/main/development/plugins/weibo-detail-ad.md) | 12-19 09:12 历史抓包77交换，5原始/改写配对：3视频目标已删除，2图片仍在，旧视频分支条件漏图片。V4 10体变体（5+5非10独立交换），独立30合成负例 | 本轮按冻结[原测试/规则](https://github.com/zjsunsun1-eng/loon-/tree/3f17157a21a66c6b84430d6caaa9c5d6fa833f2c/test/weibo-detail-ad-v4) Python/jq 合成回归30/30；不是新HAR。旧HAR1358 3路由 metadata 有 Rewrite、脚本列表空，不证明当时真实安装版本。|
| [微博 P3/P4](../phase-3/README.md) / [P4](../phase-4/README.md) | P3 3历史HAR/10原始响应×64语义640；P4 4HAR/7原始+5捕获×16=192非回归，未取得真实候选正例 | 不以历史等价证明广告语义或字节精确性 |
| [虎扑 P5](../phase-5/README.md)，[P14](../phase-14/README.md) | HAR1322 12-15 13:09:13 上传，363交换/3湿区HTTP200原始目标；旁路保留3项，旧清空方案与白屏相关，历史旁路有帮助。正常请求发出时可以看见响应 | 未观察不发请求的点击，不具备同帖/同配置/同设备冷启动 A/B，不断言单一根因。历史导航歧义回归为自造畸形参数，不是实际白屏复现。|
| [直播吧 P5](../phase-5/README.md)，[P16](../phase-16/README.md) | 旧 HAR1350 3原始+1捕获，对照12；HAR1263 单捕获标签；P16 HAR1349 独立2 distinct 原始，v0.1球迷群候选误删一条争议项，v0.2只保留AI目标移除，19 distinct 原始行保留 | 前贴广告与当前设备未证；本轮 P5 36、P16 7合成回归通过。不把历史已知故障叫作陌生盲测。|

### 精确历史回归

- 微博固定 V4 commit 3f17157a21a66c6b84430d6caaa9c5d6fa833f2c，目录 test/weibo-detail-ad-v4；运行 test-v4.py 配套 plugin。
- P5 测试固定 7618dd5f6343fbc47745da0f8ec04a6914a57cb7；依其固定源 eafefa5fc4374f902c86357521b169c3976a948c 的 hupu.plugin、hupu_nav_request.js、zhibo8.plugin、zhibo8_compact.js，已核对测试内 4 个 SHA-256（hupu nav 无末尾换行，保持原字节），不执行真实请求。
- P16 固定 dee4fb4e6af716d3b53622a025dec3107f4452b2 的 live-display.js / candidate.test.cjs。
- 本轮日志 [微博](historic-weibo.log)、[虎扑/直播吧](historic-hupu-zhibo8.log)、[直播吧候选](historic-zhibo8.log)。73/73 历史合成回归，真实历史数据仅作先验证据。正常用户功能、全80插件安装配置及 iPhone 状态仍需真机证据，未使用真实账户数据。

官方 [Script v2](https://nsloon.app/docs/Script/script_v2/) 只支持对必要 URL guard、阶段和响应头顺序推断理论命中。版本 [App Store](https://apps.apple.com/us/app/loon/id1373567447) 3.5.4无 Build，项目3.5.4(1028)；[官方测试版1033](https://t.me/LoonNews/2104) 仍分别记录，不用公告推断当时启用的具体插件。
