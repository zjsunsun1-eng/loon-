# 虎扑净化优化兼容版 0.2.0-test｜独立订阅验收

**本次仅交付自研完整测试版，正式版及正式订阅保持不变。真实 iPhone 及实际约80插件组合验收仍待完成，不允许据此直接转正。**

## 基线、边界、完整功能
- 唯一功能基线：main [虎扑正式版](https://github.com/zjsunsun1-eng/loon-/blob/853736d8261fb2179127bc22224e97879616cff0/hupu.plugin)，blob e94a7a2bd41d3ed70baab1d504448f4b702e1688，SHA256 824a86e493e453609bddcc0d5607daf89541988c23d3044651faff53435d7cc3。先读取历史虎扑档案、开发规范、[阶段1对比](https://github.com/zjsunsun1-eng/loon-/blob/853736d8261fb2179127bc22224e97879616cff0/development/third-party-research/hupu-cloinhc-2026-12-22/README.md)、[阶段2研究](https://github.com/zjsunsun1-eng/loon-/blob/9e67415b4bba03e500900d698bb0fff51f8bd7b6/development/third-party-research/hupu-cloinhc-stage2-2026-12-22/README.md)、[阶段3 r3](https://github.com/zjsunsun1-eng/loon-/blob/57c2dfd0bd816082caffb9538ad88fca5d6263bb/development/third-party-research/hupu-recommend-stage3-2026-12-22/README.md)。Cloinhc 仅为技术参考，不复制、不叠加、不加入比分/比赛默认标签/激励弹窗三项。
- 逐行逐字节比较：**40/40 旧开关、默认及相对顺序，49/49 原 Rewrite 整段字节和顺序，1原导航Request规则（仅资源域名移到测试项目、版本参数不变）、3/3 MitM 全部保留**。图标同字节复制。第41开关 recommend_lab_r3 默认 true，关闭后返回原值。详见 FEATURE-MATRIX.md，原每一规则/开关不改即原语义保留的静态证据；不等于用户实际 UI 40项真机全部通过。独立新订阅可能不会继承用户在旧订阅下自行更改的值，不能声称自动迁移；默认相同。
- 使用原生 Loon Script v2 [官方文档](https://nsloon.app/docs/Script/script_v2/) 与 [Script API](https://nsloon.app/docs/Script/script_api/)，项目基准3.5.4(1028)，旧参数声明原样，新增仅已批准 r3。回写 body 后 Loon 负责报头编码/长度，此次模拟的是 HAR decoded JSON，不等于真机原生；不盲目解压，不改头、条件请求/完整性签名/未知形状/重复位置均放行。比分下推广、比赛默认标签、激励弹窗完全不进入新候选。
- 测试项目仅 hupu-compat-sunsun，id prj_80FCND1mVoi9C1WwIfSl1GCucE3x，团队 team_JxrM5hd8wzmK9JkexWwxy230，域名 https://hupu-compat-sunsun.vercel.app （项目域名已确认分配）。现有正式 Vercel project prj_pQoMe6XSPcF2fnhrTvNmziqyR77P、部署 dpl_CrWdpnCW4y5Z89DyCX9UZGRh29iS 不作为任何修改目标。独立测试订阅路径 /hupu-compat-test.plugin；其引用和图标全部测试域，不需要另放 JS。
- 版本标记0.2.0-test，旧 nav 脚本 v=202612120844 原文件 122 bytes，新增 r3 `?v=202612221537` 源码与阶段3完全一致（10,295 bytes）。SHA256SUMS.txt 锁定所有网站静态文件；不向测试主机上传任何 HAR、日志、用户会话和私密数据。

## 离线回归和独立验收（静态/合成）
- 集成核对脚本 integration.test.cjs：40旧参数声明严格、41总参数、49响应Rewrite/原顺序完全一致，旧请求脚本同字节、两个新旧脚本不同阶段/路由；三组代表开关（推荐 × AI工坊 × 湿乎乎）8/8所有组合。未枚举2^40组合，也不把静态相等冒充所有 App 功能实测。
- r3 Node 核心14/14，Loon 回调模拟3/3，Linux JavaScriptCoreGTK 14/14，阶段3独立反例14/14再回归；新增完整集成独立验收7/7，含2资产字节一致、原50个守卫/新旧脚本方向和相邻功能负例、正常帖子/大数字词位、异常、缓存/条件、压缩、OFF、非新增三项不匹配、导航 topNavVersion 回归。报告 integration-root.log、compat-independent-root.log、developer-r3.log、jsc-r3.log、independent-r3.log。
- 最初读 nav 脚本写本地文件时多了末尾换行，Git blob 校验发现不一致（673174... vs 原714858...），已使用原始确切字节修复：122 bytes，SHA256 f1a490cc80d87a87a5825bec2a334f49d5f1c7169e1489c85442d8f9ad75f645；再跑集成/独立、部署前后均核此哈希。候选本身 21,850 bytes / SHA256 51c132147a9dfadaa1961956a45848380bbc35a34d5c16e821be5ec0603216d3。r3 JS SHA256 5d2e3d847c7f6e72e41e4d0f8e2be8bc7405768f4d5ffedac339cfabc7bfc160；icon 1,588 bytes、256×256 PNG，正式线上 GET 与仓库备份 SHA256 88874431c479bef1f17df9c4e1dd6dfdb17fdb56b8c307efdafb4c8953c522d7 一致，测试只镜像用户自有既有图标。

## 真实 HAR（解码后离线回放）
本次重新实际读取历史1306（12-14 17:07:13 北京）、1308（12-14 17:15:10）、1322（12-15 13:09:13）三份私有原件，579请求/447虎扑。5目标（1+1+3），全部HTTP2 GET200 application/json，HAR headers标记gzip/无Content-Length，HAR body实际上已经解码为 JSON。使用整合插件实际新增 URL 条件、实际输入真实历史正文和头元数据、离线 VM 执行原样 r3。ON 五份变换35个明确广告位置（位置不是实际展示广告条数），50条正常帖子及其它外层字节不变，6份湿乎乎全部原样；关5、幂等5、异常15、386次调用恰好一次（含计时重复）。非实际 Loon 匹配/实时请求。没有新 iPhone 抓包、没有 UI 断言。之前候选研究的真机待办继续保留。
- Node 冷执行模拟150次开启/关闭匹配，实际输入不变：p50/p95/p99 开8.63/12.60/25.85ms，关0.73/1.50/2.47ms；CPU总计1995.664/229.936ms，峰值RSS含完整HAR读取约345MiB，不是Loon内存。阶段3同字节热执行独立进程250/250次 p95 7.62ms /0.0018ms、p99 9.57ms，RSS差20.3MiB，符合当轮预设热门槛但手机 CPU、内存及响应延时未验证。

## 规则冲突与真机边界
使用 P14 现有静态工具按候选**替换**旧虎扑，与另外8个自研根正式插件组成9个配置核查（36对，非用户真实80个）：53已知相交、19093未知/条件风险，严格 exit2；有旧规则重叠/复杂表达式覆盖限制，不能宣布无冲突。原49条不重排不合并，原40开关默认不动。实际5个推荐URL与正式旧50守卫零命中（阶段3实包离线证据），且集成独立测试实际 synthetic 正反例通过。明确风险：Cloinhc HupuClean.lpx L27 相同接口正文 Rewrite 根据官方执行规则可能压制本 Response Script；不能叠加两套。外部约80个实时启用、加载顺序及设置未知，保留原样待真机。附件 conflict-replacement-summary.json 只静态匿名风险，不是故障率。原话题区白屏/帖子点击/图片布局待办未宣称解决。
 
## 订阅、真机和回滚
部署后须确认独立 stable URL 与两个版本参数 JS、图标匿名 HTTPS200/内容与上述哈希一致，Vercel测试项目 READY，正式 stable alias 仍指原部署且正式插件及nav读回哈希一致；另存部署回读凭证，不用认证临时分享链接冒充可安装。当前报告先锁定源码和离线验收，不在部署完成前声称线上可用。
用户真机无需手动放JS：在 Loon 添加独立 Vercel 测试订阅，暂停原正式虎扑（不要删除），其余插件正常保持，若此前个别40项自定义与默认不同，可把旧开关值作为比对，但无需手动安装JS。先记录 Loon Build、虎扑App版本，首页推荐下拉/分页，观察广告是否真实消失、空槽、正常内容；同一轮验证湿乎乎、帖子点击、图片、评论、频道与个人中心，记录 Loon 实际日志 `[recommend-lab-r3] changed=...` 和必要真实HAR；关闭新增开关验证原行为，出现异常立即暂停测试、恢复原订阅。APP实际广告投放有差异，没广告不能当初始命中；不清缓存/不重装。实际 CPU/内存如设备无法取得，记未知。
真机 Loon 原生规则匹配0、实际iPhone0、完整80插件组合0；本轮不把离线模拟或公开资产HTTP读回当真机/线上App功能。只有真实体验和全部转正门槛通过后再经用户批准合并；本轮不做正式更新。


## 2026-12-22 15:45 北京：独立部署及匿名HTTP回读通过
独立测试项目 hupu-compat-sunsun / prj_80FCND1mVoi9C1WwIfSl1GCucE3x，部署 dpl_GCwW7EgcXt7FGS3goTk1ukt51U8V READY，验证 stable URL、两个带版本参数 JS、图标及 index 共5/5 HTTPS200、完整字节/SHA-256一致，响应类型和缓存头符合配置，未使用临时认证共享URL。普通测试项目的 production alias 仅分配独立域名，非正式虎扑项目。订阅 https://hupu-compat-sunsun.vercel.app/hupu-compat-test.plugin 。正式 alias 前后仍指 dpl_CrWdpnCW4y5Z89DyCX9UZGRh29iS READY，正式插件/nav实际下载字节保持不变，不改正式部署及其它正式插件。凭证 [DEPLOYMENT-READBACK.json](DEPLOYMENT-READBACK.json)。用户真机验收入口 [DEVICE-ACCEPTANCE.md](DEVICE-ACCEPTANCE.md)。线上资源加载可用不代表 Loon 手机已安装或实际匹配。
