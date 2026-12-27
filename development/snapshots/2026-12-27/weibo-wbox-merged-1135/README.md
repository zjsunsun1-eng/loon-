

## 2026-12-27 11:35 北京｜四个Wbox广告模块合并测试与执行链防回归
用户11:31/11:32要求合并四规则并复用经验。Loon官方文档[Script 执行顺序](https://nsloon.app/docs/Script/script_v2/#rewrite-与-script)说明命中响应正文改写会禁止响应脚本；[Rewrite 参数与字符串](https://nsloon.app/docs/Rewrite/rewrite_v2/)支持带类型参数及双引号模板。11:17失败证据已在1483 #25/#40/#54记录，旧原生广泛rewrite抢占原JS；1484原脚本恢复。此次基于11:24含230修复的稳定版，27个原有response条件逐项文本完全相同、2原Script匹配和tag/超时/参数原值保留、Rewrite数量不变、MitM完全不变。一个默认true的测试总开关 test_weibo_wbox_combined，精确ID和页面（e2tymx47d6、vortj0z422、mqaxh72dt4、a7hyx4xtgc）。只在已有5个native jq入口内合并过滤器（timeline_hot/timeline、searchall、container_detail、extend、build_comments），同一个原guard起效时执行；已有2个脚本（profile/me、container_detail_comment）在原处理结束后运行同一语义过滤器，不扩大匹配，也不覆盖第三方脚本。关总开关后原逻辑不变；如果某原处理器关闭，其入口无新增覆盖。对未证实 client/launch、cardlist 等新端点不盲挂，不宣称四广告所有真实入口全覆盖，不拦原Wbox下载。保护正文、评论、正常视频/通用模块，精确长整数避免JS精度损坏。
五份实抓包1480/1481/1482/1483/1484（09:33/10:34/10:46/11:20/11:23，分别169/133/79/75/178请求，634合计）重新下载并SHA均与已档原件一致。56份原生相关JSON、49份原JS相关响应（实际重跑196个case，旧脚本有效变更54种配置副本）开关前后与基线相同；原生25正例/36保护，五既有入口合成20正例，JS20正例/60保护，全部通过。实际四ID无正触发证据，真机尚待验证；若异常先关闭总开关，或回滚11:24部署dpl_7WyeHtvVkDycpewJa7VQFH82qMwf。线上 dpl_6y5V13dnijG1HhWyhi71r5GXiQDQ READY，62文件实际字节回读，原59非目标不变、新2脚本保留旧资源，主插件SHA256 21a830f6e1af674b1410ade8bde452ac8cdfe3e5c7a2d540626e44801980d3e1。未新增Actions。[公开规则与完整测试](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-wbox-merged-1135)。


### Loon 执行链验收（2026-12-27 微博真机失败复盘）
- 修改前先列出每条目标URL在开启/关闭抓包条件下的原生Rewrite与JS脚本命中、_loon.script/rewrite/log实际证据；不能只比较响应JSON或离线模拟结果。
- 官方[Script 文档](https://nsloon.app/docs/Script/script_v2/)规定响应Body Rewrite命中时Response Script不执行；即使jq未命中广告字段也可能改变执行链。已有JS路由内合并到那个JS，禁止另加宽泛原生Body Rewrite；已有原生路由尽量原编排内合并且保持URL/开关匹配；第三方脚本不盲替换。新路由无明确正样本不得泛化。
- 所有增量先做旧规则URL/开关/Script数量、MitM、脚本tag参数的结构差分，再用真实原始与改写抓包做总开关对照，并通过完整既有脚本入口运行；保护真实数值ID。必须记录可见的真机执行链结果，不把离线通过当真机通过。
- 失败后先回滚原订阅和源码，保留真实抓包指纹、失败模块、影响范围及回滚SHA，真机恢复后再用最小合并版实验；原有功能优先、留单开关回退。案例见 [11:25根因档案](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-1483-1484-recovery-1125) 与 [11:35合并实验](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-27/weibo-wbox-merged-1135)。
