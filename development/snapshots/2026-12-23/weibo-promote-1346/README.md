# 微博净化 · 2026-12-23 13:46 正式版
用户13:46明确要求普通净化直接正式，不再切换测试，异常可回滚。按新授权转正13:30已验证候选，不改原始规则内容。
- 原正式订阅：https://loon-sunsun.vercel.app/weibo-profile-compat.plugin（不变）。发布READY dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe；回读时间 2026-12-23T05:49:52.809Z，33个线上资源全部SHA256严格比对，只有微博plugin变化，32个不变，两个JS版本地址与文件字节不变，MitM及29个默认开关均保留。
- 当前版SHA256 b51ff8f22c2a889ca8c3b4ab90fad777e6aa9d0a3f54074882fe5e38f2df4923，前版SHA256 a46f266a93c9fec1395f0b5c028fea17ba901fafa2ca40a4ee6d30682ac4b024。前部署 dpl_CbGEpFtxFmjWuUQGAtxPmHFFTKGK。
- 仅四个推荐流精确匹配扩展到最新微博；四个标签名称更新及版本/说明两行；从测试候选恢复正式名称和正式独立脚本URL。重新运行168离线断言全通过；13:29:51上传282请求的原90项实包回放已通过，去3广告+12荐读+6组标签、保护75正常状态。真实iPhone/Loon真机未验；未知快捷评论类型不扩判、热评实样未出现。实包来源与测试脚本见上一快照 [weibo-latest-1330](../weibo-latest-1330/README.md)。
- 回滚只替换目标正式插件为本目录 rollback.plugin，其他当前生产文件UID保留；若无其他新部署且核对33资源一致，也可恢复前部署。不要盲目整站回滚。回滚后对比线上旧SHA与32非目标。已保留测试目录，仅作历史，不推荐用户再启用。
- 无任何词库、其他插件、设置、GitHub Actions或第三方源码变更。
