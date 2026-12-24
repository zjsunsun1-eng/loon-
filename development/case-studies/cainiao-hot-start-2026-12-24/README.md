# 菜鸟热启动闪白：六轮真实排查与即时响应技术案例（2026-12-24）
## 当前结论 / 停止条件
V6真机初测成功，长期稳定性待确认。13:10用户明确要求保持版不变、停止优化；本归档不改插件、不部署、不触发Actions。正式源码提交 `5e4a370f1a3132ee7f53507f81dd062fb1f3b693`，Git blob `a2170845dcd8f9c73f560b6c3504c1598a0260f8`，V6生产 `dpl_HfvRmKvi5h21G27sEkBQpjstsaKy`。稳定订阅 https://loon-sunsun.vercel.app/cainiao.plugin 。真机结果支持网络等待相关的解释，但不是对客户端内部白屏容器生命周期的严格因果证明。勿把单个案例变成跨APP无条件Mock规则。

## V1–V6完整决策链
|版本|实际动因 / 改动|证据与结果|历史源码 / 测试及回滚|
|---|---|---|---|
|V1 09:45|09:36抓包247条，二次开屏mode2空响应耗时857/818ms；用请求JS解析完整表单及mode，返回真实空广告|547断言仅2命中，真机2次本地200 30/83ms；仍闪白。09:57抓包140条，4个mode1实际415，Content-Type缺失且被标记修改请求。内部丢头机制未确定，不将415泛化为客户端根因。撤回V1。|[V1 ](../../snapshots/2026-12-24/cainiao-warm-start/README.md)、[415失败实证](../../snapshots/2026-12-24/cainiao-warm-start/warm-start-device-failure.json)，源码提交6542e8f65cc76c49f3aef95e1f8ff6574a323486，旧部署dpl_2AaEUbGwbE723nH5LhEkUboJGy1w|
|V2 10:04|请求头/体积仅预筛，正文核验mode2；主mode1直接放行，未知保留原头/体|387真实请求41断言、4候选、8主模式不入脚本；真机仍闪白。长度不代表语义，体积变体易漏。|[V2](../../snapshots/2026-12-24/cainiao-warm-r2/README.md)，源码b1cb7ebbfab37421bee383eb2efa347af5ec670d，部署dpl_AyuGL7xKkVq4UYjQYdKvV8UP6m1Z|
|V3 11:23|关闭插件取得原始1421：244请求，6条FlyAd与主开屏2条原生cache+forbid=false；改为响应层，保留原生缓存，forbid=true，纯广告可合成一条无素材禁止记录；移除请求JS|631请求/153断言；仍闪白。1422实包72请求，三个553 POST 335/936/345ms，无415，三次原生/合成禁止，素材清空仍等待。|[V3](../../snapshots/2026-12-24/cainiao-native-r3/README.md)，源码2e8429fc085350183a45681cc82727ff9dfbd9a1，部署dpl_4GwHRFJNcn23ey4H69Dr17ZPaykA|
|V4 12:14|参考虎扑控制层思路：仅mshow 1827→553已知ExtPidRule，设NEVER及SDK/竞价参数false|703请求/795断言，11配置55规则变更；12:43真机仍闪白。1423确认2次配置各6组NEVER/false；SDK非充分原因。|[V4](../../snapshots/2026-12-24/cainiao-sdk-r4/README.md)，源码905870fa988ae740eb2aaeb6c6547a271add22d3，部署dpl_GaGuzbmJnux9aFwXMThmmd8JPQNW|
|V5 12:45|只取消合成禁止行，原生禁止/缓存控制保持；原1421的6候选从V4的1行变成0|703请求/167断言；12:53真机仍闪白。1423（91请求）553 POST 144/268/515ms，结果0/2/2，素材已消除、SDK配置已关闭。排除继续凭同一字段猜测。|[V5](../../snapshots/2026-12-24/cainiao-no-marker-r5/README.md)，源码74bd43059aadf5d209946f15c6325ef40983b0f5，部署dpl_FRe9qMWrCi4ioaxt836HqysJCHiW|
|V6 12:56|单独取消上游等待；原生response.body.mock精准匹配URL、POST与553 header，返回1423 index47真实空响应，不触碰请求正文/Content-Type|794请求/835断言，20精确匹配、其他广告位不命中；13:08真机初测闪白消失，1424实际120请求、3个553 POST 41/15/33ms，全部200且完全匹配空响应，415=0。|[V6](../../snapshots/2026-12-24/cainiao-instant-r6/README.md)，[真机证据](device-1424.json)，源码5e4a370f1a3132ee7f53507f81dd062fb1f3b693，正式dpl_HfvRmKvi5h21G27sEkBQpjstsaKy|

## 原生精准匹配与协议
[Loon 官方 Rewrite V2 文档](https://nsloon.app/docs/Rewrite/rewrite_v2/)说明response.body.mock在上游请求前生成响应，不能引用响应阶段才存在的status/header变量，原生request条件也不读取Body。正式源码原样摘录如下（不改动）：
```ini
response if ${cainiao_splash_ads} == true && ${cainiao_warm_start_fast} == true && ${cainiao_splash_instant_mock} == true && ${request.method} == "POST" && ${request.header['nbnetflow-pit']} == "553" && ${url} ~= /^https:\/\/netflow-mtop\.cainiao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.show\.cn\/1\.0(?:\?|$)/ then response.body.mock("json", `{"api":"mtop.cainiao.guoguo.nbnetflow.ads.show.cn","data":{"result":[]},"ret":["SUCCESS::调用成功"],"v":"1.0"}`, 200) | response.header.set("Cache-Control", "no-cache")
```
- 条件必须组合精确scheme/主机/路径/版本边界、POST、请求头广告位553和三个布尔开关；其他GET1028、2117、mshow、任务/包裹/搜索/API等不命中。响应使用真实HTTP200及api/data.result/ret/v完整结构，Cache-Control no-cache。禁止跨域照搬、粗暴断网、伪造成功业务响应、以大小猜模式。
- 1423实包index47已观察到与Mock一致的完整空响应，原来的响应jq对它无操作且不会补入禁止记录。1424独立实际回读：index43/51/107的空响应完全一致、时延41/15/33ms；非目标GET1028仍70/86ms，未被本规则截断。不同抓包时间、样本不配对；描述性比较仅用于证据，不能直接证明所有场景因果或固定收益。
- 2351疲劳控制单位/语义缺证，未修改。V1真实415说明离线脚本通过不等于Loon运行时完整成功；请求头及表单保护是优先级。

## 缓存风险、回滚与观察
V6的本地静态空结果不携带实时上游缓存失效控制；V6旧五份实包中5个命中含动态cache行。**不宣称清空本地缓存或保留上游动态控制**。只在已确认开屏广告位使用。关注长时间使用、冷/热启动、切换网络、App升级、已缓存素材、正常业务及415/超时。未取得新强证据不得调频控或再次发布。关闭 `cainiao_splash_instant_mock` 即恢复V5其他全部功能；若需恢复正式历史版本，V5部署 `dpl_FRe9qMWrCi4ioaxt836HqysJCHiW`及固定源码74bd43059aadf5d209946f15c6325ef40983b0f5，V6快照previous.plugin。V5、V4、V3实验开关按各自独立边界退回，不要同时多变量调参。正式V6保持原样；无自动优化或额外部署。

## 跨AI接管检查表
1. 先读本案例与当前插件登记、固定提交、实际HAR；保留已验证正常功能。
2. 先定位网络和UI时序，A/B真实关闭插件、原始未改包及启用后响应，严格区分服务器原生和代理改写，不把插件后抓包中合成行当服务器内容。
3. 从请求状态/耗时/响应结构逐级排除素材、预加载、原生缓存、等待。变量独立；真实空成功封装优先，范围精确，动态缓存风险单独评估；如果证据显示原生UI或无网络关联即停止。
4. 用真实HAR覆盖命中和非命中、未知结构、失败状态、开关反转、协议边界、所有其他资源不变；读回线上源码，再真机验证。初测与长期确认分开。
5. 仅存脱敏结构摘要、计数、时间、哈希、测试脚本、回滚，原始抓包和凭据留私有。此案例只作技术复用，不能代替后续独立抓包。V1–V6原始测试及版本源码全部复用原目录，不重复训练。

[真机1424脱敏证据](device-1424.json)｜[V6源码/验证 ](../../snapshots/2026-12-24/cainiao-instant-r6/README.md)｜[复用入口](../../../KNOWLEDGE-INDEX.md)。
