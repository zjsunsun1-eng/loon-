# 菜鸟 V2


## 2026-12-24 10:04 菜鸟热启动 V2（用户要求继续，正式可关闭实验）
- 复核09:36与09:57两份真实抓包共387条。两份的主开屏mode1共8次，Content-Length 14,443–14,898；二次mode2共4次10,374–10,571。同一接口、方法、pit与其他静态头不能区分模式；Content-Length只是预筛选，不是语义判断。Loon官方文档明确不支持请求Body作if条件。新增限制当前App 8.11.1207、pit553、表单Content-Type及10300–10599字节范围；只有进入候选才解析正文精确核实mode2、无缓存、已知结构，匹配才返回真实空广告结构；未知正文显式返回原请求headers，保留原body，避免V1 $done({}) 的实机丢头问题。主模式8次在规则层全部排除，不进入脚本。
- 41断言、387次真实回放仅4候选命中且响应结构与原实包一致；383不触发脚本、8主开屏直接放行。独立开关「热启动防闪白」默认开启，旧14开关、20 Rewrite、3 MitM、原先净化功能不变。白屏成因及真机是否彻底改善待确认；体积变体超范围保持服务器原路径。若还有白屏，不反复无证据部署，先关闭整个插件单变量对照。V2前版本旧22:03可恢复。
- 预览 dpl_8tfFSMrNzANcZPSsi1HA8K5hedYB、正式 dpl_AyuGL7xKkVq4UYjQYdKvV8UP6m1Z READY；稳定地址两目标HTTP200全文一致，35资源仅菜鸟plugin和新版本固定JS变化，其他33 UID不变；[证据](https://github.com/zjsunsun1-eng/loon-/blob/main/development/snapshots/2026-12-24/cainiao-warm-r2/evidence.json)，未触发Actions。

测试：复制当版两个源码至本目录，node test.cjs <两份用户私有HAR>。不提交原HAR。
