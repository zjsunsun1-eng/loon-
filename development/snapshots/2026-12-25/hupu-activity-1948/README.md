# 虎扑轮换活动频道 0.2.3

## 2026-12-25 19:48 北京｜虎扑净化 0.2.3 轮换活动频道
Google 云盘原始 HAR 1463_1798199016918.har 实际读取 12,209,905 bytes、324 请求、19:43:39.913–19:43:51.329；导航 GET 8.2.81 HTTP200、topNavVersion=0、navVersion=1712、38项。年度报告 en=2026/navId=78/type=H5，旧圣诞大战 en=gamexmas/navId=77/type=H5。保留原默认开关 home_christmas_tab，显示标签改为隐藏首页轮换活动栏目。按两个已证稳定ID+类型识别，不依赖中文文案；后续候选只在 fifa 与 aiai 的已证相邻位置、唯一命中、H5、usePic/isFollow=true、活动图标/属性及虎扑自身活动跳转结构共同满足时移除，歧义放行。普通频道、其他H5、原有43开关默认值、51 Rewrite、2 Script、3 MitM、湿乎乎及热启动规则完整保留。原始真实响应38→37其余字段逐字节等价（JSON结构比较）；旧实证脱敏38→37；未来槽位/反例/视频隐藏与互换56项断言通过。未进行Loon引擎或手机真机验证。原始HAR不上传。
Vercel dpl_4oZ8XJXy335cHzdFfYim5EBpRncL READY，https://loon-sunsun.vercel.app/hupu.plugin 原订阅不变，58 HTTP200，57非目标资源 UID及正文哈希不变；插件 SHA256 3b1f9650f12b3d6de86402ee9c6071ebb5f2d6286025312f56fff8d25656101a，回滚基线 dpl_rkPW7BzaB3Rj5HsC26QT4Qe4Gtmw。关闭原开关或仅恢复本插件旧版，不整体回滚其他插件。完整归档 development/snapshots/2026-12-25/hupu-activity-1948/README.md。

离线复验：在此目录执行 `python3 test-fixture.py`，仅使用脱敏必要字段；新旧真实最小导航结构与模拟条件，不含原始HAR。实际线上原订阅已发布，真机待反馈。