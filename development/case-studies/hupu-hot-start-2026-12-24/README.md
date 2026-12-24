# 虎扑热启动闪白专项（2026-12-24 13:20）｜首轮历史证据，待当前真机抓包
用户授权从菜鸟V6反向研究虎扑，要求保留全部开关、湿乎乎保护和其他业务、不扩大MitM，仅证据可靠后发布。本轮没有修改任何插件、部署、Actions；菜鸟V6冻结不变。

## 资料与当前实现
- [菜鸟V1–V6案例](../cainiao-hot-start-2026-12-24/README.md)关键是原生Mock先于上游请求，而不是继续修改服务器响应。
- [Cloinhc原始固定源码](https://github.com/Cloinhc/loon-plugins/blob/a8e2be2ef505b137a2b703561cad1fa757e5d969/HupuClean.lpx)，实际再次读取blob 614dbf552442bb62b6fd8e2db6c4e79a4ab3a176；getOther为响应jq清ads和ad_code=-41，保留未改字段但需要上游响应。未复制代码或域名拒绝规则。既有[独立比较](../../third-party-research/hupu-cloinhc-2026-12-22/README.md)保留。
- 自研虎扑0.2.0固定提交78f37f74b360b4b52575a0ad34c5b0251de90d7c、blob 8b6294934d9b09843237c22a8745596752fe2760：默认global_ad_mock=true已经对getOther使用原生response.body.mock，HTTP200、ad_code=-41/show_type=0/ads=[]。只有global_ad_mock=false且splash_fast=true时，精确999规则才返回另一种ad_code=1/request_id/stage_timestamp_map空响应；该fallback并未在本轮实包出现。两个路径不能当作已经互相验证的原始协议。源文件 [hupu.plugin](https://github.com/zjsunsun1-eng/loon-/blob/78f37f74b360b4b52575a0ad34c5b0251de90d7c/hupu.plugin)，当前3个MitM主机原样。
- 旧湿乎乎topic_id=177白屏曾与大列表重复jq相关，既有wet_list_passthrough和wet_forum_tabs保护不改；启动白屏不能混同专区列表白屏。

## 实包读取和发现
[脱敏证据](evidence.json)及[仅本地读取工具](inspect.py)。7份真实历史HAR共449请求。18个精确HTTPS/POST/getOther/v3/pid=999，全部200且响应完全匹配当前global mock；48个其他getOther请求不属开屏、3个湿乎乎列表不属开屏。12月11日6包1178/1179/1180/1181/1187/1197共12开屏，5–23ms；历史反馈1197仍极短闪而该包只有11、5ms。12月15日1322共6开屏，16/245/20/163/18/194ms，对三个长样本HAR的DNS/connect/SSL为-1、send=0、wait=245/162/193ms；仍是完全同一固定空JSON。这是代理观测值，不证明远程服务器等待或唯一UI根因。18个均不是可确认未修改的服务器原始响应；禁止将-41 mock当原生成功协议，也不能擅自把ad_code=1 fallback晋级。

## 后续证据门槛
1. 用户13:19已获通知：补虎扑当前热启动两份，一份正式插件启用且出现闪白（尽可能），一份暂关虎扑插件的同场景真实网络响应；记录实际用户是否闪白。保留现有其他开关、不要求修改其他APP。读取后比对响应字段、请求方法、pid、请求时序/缓存控制和实际HTTP协议。
2. 如原生无广告协议和真实等待证据明确，考虑精准独立Mock（纯开屏，方法/路径/参数必须同时严格匹配）及互斥全局Mock规则，严格对照回放确认其他48类请求和湿乎乎列表不受影响；保留原有全部开关默认行为、独立回滚，不直接照搬菜鸟553或协议。若原方案已是真即时且闪白仍出现，应重点排查其他启动流程/客户端渲染而非叠加Mock。
3. 没有当前原生响应与现场关联不得发布、修改频控或扩大MitM。本轮只记录；历史原始HAR不进入共享工程，后续也仅归档脱敏结构和哈希。
