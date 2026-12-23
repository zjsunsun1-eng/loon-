# 微博净化 2026-12-23 13:30 独立测试候选
- 正式版仍为 2026-12-22 21:50，订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin，SHA256 a46f266a93c9fec1395f0b5c028fea17ba901fafa2ca40a4ee6d30682ac4b024。
- 测试订阅 https://loon-weibo-detail-test.vercel.app/weibo-latest-1330.plugin，SHA256 d0f8fd25493bce237ec3919ce5245baf5a76e06386f95af8a40211b045dcc838。
- 源码、两个同字节依赖、基线、构建脚本、回归脚本和脱敏结构结论位于本目录。运行处保持候选文件名 weibo-latest-1330.plugin（可由 python build.py 生成），随后 python test.py；依赖 Python 3、jq 1.7+；node --check 两个 JS。无原始抓包和账号数据。
- 四个推荐流专用规则扩展精确 container_timeline / container_timeline_hot 路径：热评、荐读、品牌/明确广告、底部全部标签；其他已经覆盖两接口的快捷评论、热搜、热文、橱窗保持原逻辑。保留29开关/21 Rewrite/2 Script/1 MitM，不增加主域名。
- 13:29:51上传282请求；最新3、推荐2 HTTP交流，原始/当前共10个 JSON body；80单规则+10链式实包回放零失败。当前最新去掉3条明确广告、12条荐读、6组标签，75个普通状态保留。热评未出现匹配实样，离线验证。最新75普通状态的快捷评论特征类型缺失/未知、非空 placeholder/ext；不凭 flag 全删，真机若呈现残留再独立精确判定。168离线断言通过；实际 iPhone/Loon 待验。
- 独立测试部署 dpl_92U1pEeKKVjNRRLMDuHLAgvhk8qc READY，旧测试入口、候选及两个依赖四资源在线逐字节相同；正式入口复核不变。正式发布必须经过真机验收并明确同意；测试时关闭正式插件，回滚关闭测试并恢复原正式。未修改正式订阅/脚本、用户设置或词库。
