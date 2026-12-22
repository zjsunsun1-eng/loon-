# 虎扑第三阶段：首页推荐广告位独立候选 r3（0.1.3）
**阶段状态：独立候选与离线验收完成，实际 Loon/iPhone 原生验收待完成，禁止视为全部通过、合并或正式发布。**

## 范围与基线
用户 2026-12-22 15:20 北京明确只批准首页推荐广告过滤。基于[第二阶段独立报告](https://github.com/zjsunsun1-eng/loon-/blob/9e67415b4bba03e500900d698bb0fff51f8bd7b6/development/third-party-research/hupu-cloinhc-stage2-2026-12-22/README.md)与其候选实验源码。现行 main 固定于 853736d8261fb2179127bc22224e97879616cff0，正式 [虎扑插件](https://github.com/zjsunsun1-eng/loon-/blob/853736d8261fb2179127bc22224e97879616cff0/hupu.plugin) 和 [唯一请求 JS](https://github.com/zjsunsun1-eng/loon-/blob/853736d8261fb2179127bc22224e97879616cff0/hupu_nav_request.js) 均不改。现有40开关与默认、三MitM、所有正式订阅及请求导航逻辑保留。第三阶段独立 branch 继承第二阶段实验，但实际可安装文件仅本目录两个 r3 文件，单一新增开关 recommend_lab_r3 默认关闭，只有已存在 bbs.mobileapi.hupu.com，没有扩大域名，没有修改正式订阅、Vercel或其他设置，没有发布正式版、未生成在线订阅、无合并。
开发前复读上一阶段报告、源码、历史虎扑档案、开工/版本核对、P13/14/15、毕业日常规范。App Store 正式版公开为3.5.4，项目基线 Build1028、实际设备 Build 待验证；[官方 Script v2](https://nsloon.app/docs/Script/script_v2/) Build983+、[Script API](https://nsloon.app/docs/Script/script_api/) 的 requires_body、binary_body_mode、插件参数和 $done 及回写信封；[插件参数](https://nsloon.app/docs/Plugin/) / [Rewrite v2](https://nsloon.app/docs/Rewrite/rewrite_v2/) 保留版本约束。已有每日版本追踪任务不改。

## 技术选型及安全范围
- 不复制 Cloinhc。借鉴从独立推荐接口过滤广告位，不照搬 poster 和 inside_pop 修改。使用一个 Response Script，已确认 exact HTTPS 原始 host/path/数字版本段/GET/200/JSON，以及独立 `result.ad_page_id=bbs.recommend`、`result.data` 非空且对象条目。严格校验每个目标槽三字段、`is_ad` 数字原始词位 1、已观测7组类型与位置对应，未知字段保留、重复位置（含未知扩展行）视为歧义整包放行。只移除 `result.ad_flow` 中证实的条目，正文、正常帖子、poster、inside_pop、分页、刷新、业务字段、顺序、数字词位和 JSON 空白原样保留（除目标列表内必要逗号/被删项）。
- jq CLI 1.7 实验（r2 日志）证明解析重打包会合并重复键、改变转义原字节，虽然本地构建保留测试中的大整数和小数词位，但不能推断 Loon jq 保真。不选全体 jq 重写。复用 P13 严格 JSON 词法/边界思想改成 standalone Uint8Array，拒绝非法 UTF8、重复解码键、危险键、未知形状、>256KiB、深度/节点上限、空数据；只按字节裁剪必要范围，复扫结果，无网络、无持久化、无 Node 专用 API。任一异常只 `$done({})`，仅成功返回 `{body:Uint8Array}`，恰好一次。
- 真实 HTTP/2 历史 HAR 5个目标 Content-Encoding=gzip、没有 Content-Length，HAR base64 解码后的内容是完整 JSON，既不是原始 wire gzip，也不证明 iPhone Loon 脚本实际输入。官方 requires_body=true 等完整 Body，binary_body_mode=true 为 Uint8Array；官方 Script API 响应 Body 修改后 Loon 负责 Content-Length/Transfer-Encoding/Content-Encoding（L779）。候选只接受实际完整严格 JSON 字节；gzip marker 的真正压缩字节、异常内容、其他不明编码、gzip带CL均放行，绝不双解压/猜测。identity/未标编码、CL缺失允许完整严格JSON；存在CL须等于字节数。只输出 body、由宿主负责信封，不改头。只有真机观察修改后实际编码和页面正常，才证明该 Build 兼容。
- 任何 Range/条件请求、no-transform、Content-Range、Transfer-Encoding、尾部、ETag、Last-Modified、Set-Cookie、内容完整性签名、异常/重复 header 均保留原始请求响应。请求仅检查相关 header 描述符，不访问未需的 cookie 等。限缩 URL raw control/fragment、显式port/非匹配主机以及错误版本。启用时记录 changed、输入/输出长度、耗时的脱敏诊断，不打印 URL/请求数据/正文/账号。默认 OFF 不触发规则；直接传 false / 缺失参数也不返回修改。插件局部开关不影响原40个。
- 源文件 SHA-256: JS `5d2e3d847c7f6e72e41e4d0f8e2be8bc7405768f4d5ffedac339cfabc7bfc160`、插件 `b826e5b66e6354ec74803bf55291779f0e93beaf865c1f5691f140098fea1b12`。本地官方支持的文件放置说明在 DEVICE-ACCEPTANCE.md，不使用 GitHub Raw 充当订阅。无需覆盖正式文件。

## 实际 HAR：真实历史、离线执行候选源码
本轮实际重新下载私有3份历史原件（只读取目标展示响应及相关元数据，未处理权益、未上传原件或截图）共579请求/447虎扑。上传北京时间：
|编号|上传|请求|目标命中/修改|删除广告位置|保留正常帖子|湿乎乎完全放行|
|---|---|---:|---:|---:|---:|---:|
|1306|12-14 17:07:13|111|1/1|7|10|0|
|1308|12-14 17:15:10|105|1/1|7|10|3|
|1322|12-15 13:09:13|363|3/3|21|30|3|
离线规则匹配使用候选实际插件 URL ECMAScript 正则、方法/状态/MIME、开关模型，5个目标匹配，OFF模拟0；实际回放候选同一份 JS 在 Node VM 模拟官方 Loon 全局/回调，输入历史目标完整已解码 JSON 及实际原头（未向虎扑发请求，非真实 Loon 引擎或网络传输）。
- 5/5 响应实际变换共35个明确广告位置描述、50正常帖、ad_flow 外全部原字节一致，poster/inside_pop/分页/未知字段未变；OFF 5/5 原样、重复 5/5 原样、6湿乎乎原样、15异常注入原样、共386次回调恰好一次（含性能重复，不是386个真实请求）。HAR 是历史捕获，也可能是旧插件处理后；35个位置不是35条实际展示广告。未证明首页广告 UI 消失、没有空槽或真机分页/点击/刷新正常。
- 当前真实入口头部 gzip/noCL五次均以严格 decoded JSON 成功离线处理。真实 iPhone 脚本交付格式及下游最终 Content-Encoding 要用现有日志/成功页面证明，不通过猜测更改头。如真机发现 gzip原字节或未知 header，本候选保持原样。不得以模拟解压当手机已解压。
- 复跑：`node replay-har.test.cjs /private/har hupu-recommend-lab-r3.js hupu-recommend-lab-r3.plugin`，仅经授权私人原件。附聚合 real-har-results.json。实际文件原文、IP/查询、Cookie等绝不入公开库；私有临时副本结束后清除，原件仍在用户私有来源。

## 合成、独立验收、失败与修复
r2 开发者 Node 核心12/12、adapter 3/3、Linux JSC 12/12（保留原 fixture-r2、node-adapter-r2、r2-developer.log）；独立旧版有5组安全反例未通过（8/13），no-transform、条件头和 stale validators/Set-Cookie/重复位置等保护需要加强。r3 最小收紧仅针对安全边界：请求 no-transform/条件、响应 no-transform/Last-Modified/Set-Cookie 等保护；重复位置或与未知扩展行同位置时整包放行（r2 允许删除重复项；原测试断言因严格规则升级不再成立，保留原版，明确新增 duplicate negative 与 distinct positive，不降低门槛、不修改已知实包预期）。r3 开发 Node 核心14/14、宿主模拟3/3，Linux JavaScriptCoreGTK 14/14；独立实际 Node VM 14/14。每项合成不计真实 HAR。复跑：`node node-adapter.test.cjs hupu-recommend-lab-r3.js fixture.js`、`python3 jsc-run.py hupu-recommend-lab-r3.js fixture.js`、`HUPU_SOURCE=./hupu-recommend-lab-r3.js node --test independent-r3.test.cjs`。（独立 test source 如自身仅以绝对路径或 __dirname 解析，使用绝对路径。）记录初版独立失败以及最终复验，不伪称零缺陷。
P14 原有工具测试首次缺少拷贝的 P13 lint 依赖 30/1；补齐原文件后38/38。没有改工具/正式插件。使用用户授权的9个 main 根正式插件加候选做静态复核，P14 严格模式 exit2 由于不支持一些复杂正则和未知条件、报告截断与既有重叠，**不宣布规则无冲突**。已独立实际五个目标 URL 与自研50条规则（49 Rewrite + 1 Request Script）ECMAScript URL-only 匹配（忽略开关更保守）0/5，未见自研同路正文处理。对方 Cloinhc L27 直接匹配相同接口的 Body Rewrite，按官方文档可能抑制本 Response Script，静态识别明确；禁止为了本试验调整已有其他插件/正式规则。用户实际约80个配置、加载顺序/开关未取得，实际组合测试待真机。附 conflict-*.json 统计和证据边界，不将静态重叠冒充故障。
 
## 性能
真实5份、同一 Linux Node v24.24.0、同样本、OFF对照。每次新 VM 调用包含冷环境配置/全局及 JS 执行，150次开/关计时，分别见 real-har-results.json；p95 开21.56ms vs 关2.83ms（不是 Loon、非网络、亦不当 iPhone CPU）。实际 HAR 多文件读取本进程 max RSS 约345MiB 包含原件和运行器，不能当脚本内存。独立热 core 进程，预先登记开启 p95 <=20ms、p99 <=50ms、RSS 峰值增量 <=32MiB，30暖机后同样本250次各开/关：
- OFF p50/p95/p99 0.00046/0.0018/0.0035ms，CPU0.456ms总计，进程峰值38,604KiB。
- ON p50/p95/p99 6.145/7.617/9.575ms，CPU1605.294ms总计（约6.42ms/次），进程峰值59,384KiB，增20,780KiB（20.3MiB）。热实验通过所列门槛；OFF实际规则不触发，直接调用关守卫生效仅作模型对比，不能解释手机实际资源费用。冷/热测试差异、CPU增加真实记录，未在 iPhone 比较，不能认定无明显移动端退化。

## 线上不变与真机回滚
本次正式订阅 GET 只读 21,154 bytes 和带版本JS 122 bytes，SHA256 824a86e493e453609bddcc0d5607daf89541988c23d3044651faff53435d7cc3 / f1a490cc80d87a87a5825bec2a334f49d5f1c7169e1489c85442d8f9ad75f645，与第二阶段固定基线一致。用户未授权部署，也未使用 Vercel 部署。GitHub 独立分支不是正式发布。真机实际 Loon 规则匹配、加载与截图 = 0；iPhone 当前不可控，无真机证据，已准备 [DEVICE-ACCEPTANCE](DEVICE-ACCEPTANCE.md)。按官方本地插件公告（3.2.0(722)）在 iCloud/Loon/Plugins 放唯一新文件，用完整文件名添加；本地脚本在 Loon/Scripts。若现有 UI 不支持或要求改主配置/新增MitM，停止并报告。OFF→ON→OFF刷新和分页，检查广告、空槽、正常点击、实际命中及响应信封，必要时同一路径已有脚本冲突只记录不调整。任何故障立即关闭或仅移除本候选；正式版继续使用，不重装、不清缓存。完成全部真机验收后仍须用户明确批准才考虑合并。本阶段其余三项未扩展，既有真机待办全部保留。
