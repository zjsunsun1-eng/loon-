# 菜鸟热启动优化


## 2026-12-24 09:45 菜鸟热启动防闪白（正式可关闭优化，待真机）
- 09:36上传实包4,584,226字节、247请求，直接私密附件回读SHA一致；09:35:22与09:35:38二次开屏同一精确POST路径、pit=553、SplashRTB、requestMode=2、无已缓存广告，返回HTTP200完全一致的空result，网络耗时857/818ms。另4次mode1已有禁开屏标记，原样保留。未捕获个人页精确CDN脚本请求。网络延迟是可验证的优化点，不能仅凭HAR认定原生白屏唯一根因。
- 新增默认开关 cainiao_warm_start_fast 与版本固定请求JS；仅原开屏净化与新开关同时开启、完整已知表单/模式2/无缓存广告形态匹配时本地返回原实包相同空广告成功结构；其余请求原样放行，原14开关、20 Rewrite和3 MitM全部不变。新增1 Script，未扩大MITM，不记录/传输HAR数据与凭证。原模式1和其他广告位置保留。
- 547项本地断言；247实包请求完整回放仅2命中且与实际响应结构一致，245放行；未知/异常/模式1/不同广告位与域名均放行；真机待反馈。关闭「热启动防闪白」即完整恢复上一版行为，不必停用其他净化。[证据与测试](development/snapshots/2026-12-24/cainiao-warm-start/evidence.json)。主域名稳定订阅不变；预览 dpl_Him45At4tog5caSbyPiz2PdvVcg7、生产 dpl_4WsvNyYcY5ELrQAsfKxo9uJSnn6N READY、两目标HTTP200正文一致、35资源仅菜鸟plugin及新JS变化，原33非目标UID不变。旧生产 dpl_2AaEUbGwbE723nH5LhEkUboJGy1w 和单文件备份保留。未触发Actions。

测试：从仓库根目录复制本次两个源码文件到本目录（保持版本一致），执行 `node test.cjs <用户私密本次 HAR>`；不提交原HAR。测试脚本仅输出计数与请求索引。
