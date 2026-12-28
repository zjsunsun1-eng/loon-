# Safari 谷歌搜索修复 V1.0

- 生效版本：2026-12-29 07:06 北京时间。07:00:55 用户授权直接正式发布。
- 上传 06:40:11 的私有 HAR（1503，共29请求，SHA256 `061212141cc92f92990c46ce8c121f3533c683811ff6c46353302240891bbd15`）。实际读取原件，不将原件、查询内容、Cookie、请求头值、IP、用户配置写入公开仓。
- 零基 #9，06:39:46.259 北京：GET `https://www.google.cn/search?<保留参数>`，状态304，规则 GEOIP,cn,DIRECT，策略 DIRECT，rewrite/script=[]；请求头存在 If-Modified-Since，响应包含 Cache-Control、Last-Modified。
- 零基 #8 同站 `/intl/zh-CN_cn/landing/cnexp/view-results.js` 同样304/DIRECT，无改写。#11等 clients1.google.com /complete/search 经既有香港代理策略成功；Google网页内部搜索请求在样本中未捕获，不能推定同样链路。304反映已有条件缓存请求，不单独证明服务器或 Safari 故障。
- 根因证据：Safari搜索入口落到了中国域名对应GEOIP直连，并未命中任何转向改写；中国页面/缓存的表现并非通过改DNS来修复。
- 使用 Loon [Rewrite v2](https://nsloon.app/docs/Rewrite/rewrite_v2/) 的 request 条件、命名捕获和 `redirect(302,...)`，原生 GET 路径精确限于 `https://www.google.cn/search` 及其查询字符串；匹配时将路径/查询捕获原样放入 `https://www.google.com`，只替换主机。不限定 user-agent（同样路径从其他浏览器访问也会跳转）。不引入JS，不发请求，不更改请求 body、账号或头，不添加 DNS/Rule/Host，不重设既存 Google 分流。
- 仅必要 www.google.cn MitM；插件 MitM 原生合并语法依据 [Plugin](https://nsloon.app/docs/Plugin/)。旧设备最低 Loon 3.5.4(1028)；实际是否命中仍取决于设备当前真实 MitM、插件开关、冲突、加载顺序及已有代理策略。
- 304：在网络请求到达 Loon 时，request redirect 直接返回本地302，不转发到原 .cn 资源，不必删缓存头或扩大 MitM。如果 Safari 在发出请求以前直接命中旧本地缓存，Loon 无法改写未发出的请求；请在新无痕标签页输入全新搜索词（避免全局清缓存），真机继续验证抓包关闭时能否跳转。如仍异常要取得实际新请求记录，检查是否已选 Google 代理策略，不先改DNS或其他插件。302不是永久301，不影响目标站服务器自身重定向。
- 独立开关 fix_safari_google_search，默认true；关开关即停止改写，禁用或删除本独立插件可连同本插件 MitM 声明回退；不回滚其他插件或改整站。
- 图标采用 Apple App Store ID 1146562112 的 Safari 官方512×512无广告原图，经 iTunes Lookup 检查开发者 Apple，CDN HTTP200、实际512px、目视蓝白罗盘，链接直接引用而不转存再发布。SHA256 a368d109afb7e549263abfd5ccddd9239e26777c94b44dc46bee5525e793653f。
- 离线试验：`node development/tests/safari-google-search-v1.0/test.cjs safari-google-search.plugin [私有HAR路径]`；79断言（带真实HAR，1/29目标、28未变），覆盖无查询、空/多/重复参数、UTF8转义、%26、中文、关闭开关、其他方法、其他域/路径/端口、重定向目标不再命中、304真实条件。仅模拟官方语义，未运行iOS Loon引擎或真机。
- 正式线上： https://loon-sunsun.vercel.app/safari-google-search.plugin ，一键 https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Floon-sunsun.vercel.app%2Fsafari-google-search.plugin 。Vercel dpl_BeqTVta1aYtLPhbGjktXHGQ7JPd2 READY（07:06:10 北京），生产别名已指向它，资源数69，原68全部UID一致；新文件HTTP200正文SHA256 0850e8536c023b7ecb46e4b841edf8af15da7e8bbbf3b8d033f7c20b931e400c。旧发布 dpl_J7m7BkjXSQp5RrV4xoohiLYbbt3Z；独立插件仅需停用，不做整站回滚。未触发GitHub Actions或改变其他项目。
- 实际线上逐项验收：69/69 HTTP200，全部文件 SHA1、SHA256及字节数符合基线或新增目标；68非目标字节完全不变。见 [线上验收回执](../tests/safari-google-search-v1.0/online-receipt.json)。

## 2026-12-29 07:18 北京｜真机确认第二次跳转根因
- 07:10:27 录屏：地址栏搜索后短暂呈现 Google 页面，随后导航至 ChatGPT；独立 V1.0 302 目标仅 www.google.com/search，未包含 GPT 路由。
- 07:18:50 用户明确反馈“关了就好”，截图显示 Safari 的「ChatGPT 搜索」扩展已关闭。用户真机确认第二次跳转由该扩展触发；保留 Safari 谷歌搜索修复 V1.0，不修改任何规则、脚本、DNS或其他插件，不再部署。仅记录脱敏结论，不公开原始录屏或截图。
