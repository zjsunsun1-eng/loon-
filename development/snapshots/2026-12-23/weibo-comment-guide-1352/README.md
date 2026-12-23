# 微博净化正式版 · 最新微博快捷评论框 13:52
- 用户13:51真机反馈页面底部快捷评论提示未去掉。13:30版本留过该未知结构，13:46已转正。根因旧规则必须 comment_guide_type==0；13:29:51上传的282请求中普通最新微博75个 enable_comment_guide=true 状态缺少该字段，但 placeholder 非空、ext非空字符串；截图提示语在其中11个真实状态出现。推荐流原始12个为数值0（其中1个同提示语）。真实结构不是仅凭文本猜测。
- 缺字段/显式null/字符串0分别实包回放，原始、当前共10个JSON、30结构断言及幂等零失败；只有最新无字段变体命中75当前、75原始，推荐0，null/字符串0零命中。规则复用同一现有默认开关，各路由互斥：推荐原逻辑不动；最新保留原type0，新增精确缺字段且启用、非空文本和非空字符串ext判定。仅将 enable_comment_guide=false、删两附属字段。其他真实评论、正文、点赞转发、分页、导航不改；其他类型及未知结构保留。
- 104合成/结构断言通过；29个开关、2个JS、MitM不变，21→22 Rewrite（原复合路由拆成两条互斥路由）。实际引擎/iPhone修复后待再次使用验证；未将离线当真机。
- 原正式订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin 保持不变，Vercel dpl_Ft4s1agyufxLJpJXryeBUk3vp1yK READY；目标及两依赖公开HTTPS逐字节回读一致，全部33源文件UID比对仅目标变动、其他32不变。目标SHA256 4ef47eaa2259dbe2442a8fc2d3c058272db2c42cd50d718f137fb2cb6752ccdb，回滚SHA256 b51ff8f22c2a889ca8c3b4ab90fad777e6aa9d0a3f54074882fe5e38f2df4923。旧部署 dpl_8kVCQVnVyDsKPEfPABqpWK6cjnxe；回滚优先仅替换本目录 rollback.plugin，不盲目整体回滚。运行 python build.py（将 rollback.plugin 复制为 baseline.plugin）及 python test-guide.py，jq 1.7+。未改其他项目。
- 经验：已确认UI残留时不能只机械继承原条件；完整检查真假、类型缺失/空值、语义字段及实际截图对应关系；利用脱敏结构计数和负例，按端点分别匹配，避免反复漏清。
