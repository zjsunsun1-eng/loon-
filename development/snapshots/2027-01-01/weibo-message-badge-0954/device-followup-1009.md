# 2027-01-01 10:09 北京｜消息汇总角标真机反馈

用户 10:00:06 反馈底部消息红点仍出现，已通过抓包助手上传。实际读取两份私有 HAR 兼容索引，不公开原始 HAR、具体账号及消息正文。

| 上传完成（北京） | 原始请求数 | 兼容响应证据 |
| --- | ---: | --- |
| 09:58:45 | 172 | 全局 dm=2；列表汇总 dm=2、dm_single=2；会话未读2。 |
| 09:59:48 | 43 | 全局 dm=0、dm_single=0、badge=0；列表汇总 dm=0、dm_single=0、current_dm_unread=0；实际会话未读2及1仍保留。 |

最新样本 #17 /2/remind/unread_count 与 #19 /2/direct_messages/user_list HTTP200 的响应内容已得到目标汇总清零，保留正常会话未读字段；全局时间戳约09:59:29，列表约09:59:28。兼容生成器读取 e.response.content；不是原始/改写对照，且未保留 _loon.script/rewrite 日志，不能宣称已确认具体 rule/tag。#12 /2/client/tabbar 仅 version、var_icons；#18 /2/notice/push_GetNewMessage 仅 type/content/content_template/content_data/layout，不含独立底部角标控制。

**结论：网络清零结果成功，但用户所需底部 UI 未通过真机；实际客户端仍可能由会话未读或缓存派生。** 暂不更改其他未读数字、清空会话、标记已读、拦截推送或继续扩大过滤。保留原独立可逆开关，未新增部署。若重启仍出现，应确认客户端角标展示层，不宣称已解决。

抓包兼容工作流于10:06:49、10:09:19先后结束；仅记录既有工作流，不新增运行。
