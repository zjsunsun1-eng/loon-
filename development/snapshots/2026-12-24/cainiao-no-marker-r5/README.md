## 2026-12-24 12:45 菜鸟净化 V5 单变量
12:43用户反馈V4仍闪白。保留V4 SDK控制、原生forbid=true、原始缓存行、其他规则与开关，新增默认开启“开屏候选清空不补记录（实验V5）”。只取消V3对纯广告候选响应的合成禁止行，原有原生禁止行照旧，不伪造cache ID，不改请求、MitM、频控及正常业务。关闭新增开关精确恢复V4。
实包：09:36、09:57、11:18和12:12四包703请求、167断言。11:18 1421原始index5 6条广告，V4→1条合成禁止，V5→0条；index64原生cache+forbid仍2条且缓存内容一致。12:12的1422响应已经过V3改写，不能把记录来源误判为服务器原生；对其回放保持现有控制行。未断言真机闪白解决。V4源码备份previous.plugin；本次17开关/23 Rewrite/0 Script/3 MitM。未引入请求拦截或统一mock。若真机无改善，再单独评估精准即时响应（需保留动态控制的风险）或原生容器限制，频控单位无证不猜。
正式部署 dpl_FRe9qMWrCi4ioaxt836HqysJCHiW READY；35资源线上HTTP逐一对应字节一致，其余34不变。SHA256 b677c57b0b4ece2cc42c1caf5ad0216eb3e433fbd15a9d3f53ac8c9a4d0f2a13，Git blob ac5197a288644f80cb5a8ca054daae8a84939692。回滚 dpl_GaGuzbmJnux9aFwXMThmmd8JPQNW。测试、证据、回滚 development/snapshots/2026-12-24/cainiao-no-marker-r5/。无原始HAR上传，不触发Actions。
