# 微博净化 18:20
## 整块删除
- 18:18:17上传抓包282交换。详情页 /2/statuses/container_detail 指定AI观点总结为 pageHeader.data.items[].items[] 独立卡：category=card/card_type=122/is_detail=true，vote_object 有投票数组、观点总结标题、机器人作者和AI生成说明。已观察5份当前、5份原始目标，组长度均1，create_source=16/show_type=2。仅移除该完整AI卡，空的独立外组一并删除；正常用户投票、正文图文、底部转评赞、混合组普通卡保留。
- 搜索 /2/searchall，items[] 中 vertical group 的两子卡分别42（相关搜索标题）、17（相关搜索关键词列表和anchorId/itemid），删除整个组。保留实际搜索结果、分页、正常数据与其他组（未知混合组安全放行）。
- 两独立开关默认开启，原开关键名、默认、规则顺序和JS/MitM均保持。
## 验证
真实 14份详情响应（当前7原始7，10命中、4无目标）和2份搜索目标响应（当前/原始各1）jq CLI回放均通过：与独立Python期望比较完整非目标数据、二次运行幂等。另有其它4份searchall响应未含该结构、未计为真实回放。合成78项检验正常投票、混合卡、空组、异常、URL和开关、已有详情规则组合。未声称Loon或iPhone真机验收。
## 回滚
关闭对应新开关，或仅恢复 rollback.plugin（18:10实际资源）；所有旧JS和其他29线上资产保持不变。本修复不代替iPhone页面确认。原始HAR隐私保护，仅归档脱敏结构及摘要。
