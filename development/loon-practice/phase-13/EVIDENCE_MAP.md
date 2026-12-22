# 三层证据索引
来源锁定在仓库 `80ac61e97730f570c605dc05d379d3c1b6b1131b` 和各报告的上游快照。官方文档说明契约，不是运行结果；配置静态、合成、真实回放、历史设备反馈与本轮 iPhone 逐层分开。

## 第一层：官方
[矩阵](../../loon-compatibility/MATRIX.md)、[每次开发前核对](../../loon-compatibility/PREFLIGHT.md)、[每日追踪](../../loon-compatibility/WATCH.md)。3.5.4(1028) 稳定基线不变，App Store 公共版号不等于设备 Build。iOS [1033 测试版](https://t.me/LoonNews/2104)属于特定 HTTP/2 Request Script 大响应场景，不外推到一切响应。
- [Plugin/Argument](https://nsloon.app/docs/Plugin/)：基础 Build 733，严格区别关闭和缺省，配置持久化/重载不由程序猜。
- [Rewrite v2](https://nsloon.app/docs/Rewrite/rewrite_v2/) Build 978 与 [Script v2](https://nsloon.app/docs/Script/script_v2/) Build 983：原生处理优先，正文同阶段抑制与第一个完整命中的 Script、终止、原始响应状态和请求阶段分开。
- [Script API](https://nsloon.app/docs/Script/script_api/)：完整体/二进制位不等价；gzip Build 988、ungzip 首次 Build 未核实。退出单次、失败透传，不能自己凭推测改传输头。MitM 保持原权限与作用域，组件不启用。

## 第二层：八份配置十份 JS
[原始目录](../../third-party-research/first-batch-plugin-catalog.md)和[逐文件分析与出处](../../third-party-research/phase-1/README.md)已核。继承八份配置、十份 JS（腾讯体育只有 Rewrite，不算第十一份 JS）。本轮重读固定报告，不重开受保护路径，也不复制第三方代码。

|样本 / 报告|提炼至本库的原则|
|---|---|
|星巴克 / Starbucks|启动、首页、个人页单独分派；确认变更后才回写普通展示。|
|优酷 / Youku|schema 定义独立开关，先检查显式值和类型；错误不写。|
|天猫 / Tmall|场景分派，数据引用与选择保持一致；交易、权限及签名不迁移。|
|猫眼 / Maoyan|普通 JSON 与独立载体分离，不从协议名字推测内容可读；不迁移保护逻辑。|
|贴吧 / Tieba-settings + Tieba-proto|设置状态与运行时参数分开；标准数据做有界检查，未知/畸形原样。|
|淘宝 / Taobao + TaobaoBadge + TaobaoGlobal|按路由保留导航的计数与选择；缺字段和空值分开；字节严格解码；保留有引用关系组件。|
|知乎 / Zhihu|响应逻辑有明确的处理器与一次结束；有界参数，不读写无关状态。|
|腾讯体育 / TencentSports Rewrite|整包 mock 是否合适须独立验证，响应 200 不等于业务成功；只用单正文 writer。|

## 第三层：十二阶段与十个正式项目
早期 [P1 本地 28 检查](../../third-party-research/phase-1/README.md)，含合成 HTTP；[P2 展示模型](../../loon-compatibility/lab/surface-filter/README.md)34 个本地用例，皆非当前 Loon 实机。正式分母按[清单](../phase-5/PROJECTS.json)与[十项覆盖](../phase-12/COVERAGE.md)。

|项目|复用证据及不外推事项|
|---|---|
|[微博](../phase-3/README.md) / [评论](../phase-4/README.md)|规则顺序和批量开关对照；字符串 0 必须分辨。640 个推荐对照；评论 192 旧实包组合无已观测回归，不是原问题真机。|
|[虎扑](../phase-5/README.md)|导航范围和合法请求元数据；不能从 HTTP 推断 UI 点击；白屏/点击尚待真机。|
|[直播吧](../phase-5/README.md)|保存其他行原始片段、同一范围多个 writer；历史测试及真实对照不验证当前播放前贴。|
|[小黑盒](../phase-6/README.md)|内嵌串只确认变更后重写，分页不动；64 实包对照，店铺和信息流广告实包仍缺。|
|[游民星空](../phase-7/README.md)|同源路由、状态及前置守卫，正文和评论另分；1,416 真实组合对照，原生前贴及真机未证。|
|[IT之家](../phase-8/README.md)|标签精确且结构匹配，置顶和轮播不等广告；320 个有条件真实组合，不同于全开默认。|
|[印象笔记](../phase-9/README.md)|已知显示二进制、未知保留；21 采集体×4 组合，未运行同步。|
|[向日葵](../phase-10/README.md)|免碰正常、安全、到期、混合提醒；只静态和合成。|
|[倒数日](../phase-11/README.md)|20 个真实空/false 对照不能替代广告阳性；保留正常日期提醒，未读点无因果实证。|
|[哔哩哔哩漫画](../phase-12/README.md)|展示锚点和同一位置 writer；14 个合成测试，Duo/真实推广未证，不分析付费与阅读业务保护流程。|

本库采取契约而非横向共用应用字段：可信证据及保护是适配输入，配置检测离线，正文不因诊断而改，Git 只保留贵重的脱敏证据。活动技术机制只跟踪官方，不写回正式默认和权限。
