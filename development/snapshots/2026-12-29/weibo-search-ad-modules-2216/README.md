# 微博净化：综合搜索广告及推荐模块
2026-12-29 22:16 北京时间。实读22:11:44上传HAR1537（210 requests，15,520,126 bytes，SHA256 13bbf2ec278f5fc2579ec372d865010a93ee865d44e58ea264d775ef8ad3f8e2）。原始HAR私密，未上传新闻/评论正文、个人搜索参数或账号。
- 实包88 items[3]：广告图卡22＋微博feed，双方结构化 res_from:ads/cate=353/相同adid，feed ad_state=1/content_auth=5。原规则还要求 is_ad/promotion/ad_object，这种返回没有这些字段，故整个广告组漏掉。以原广告开关精确过滤广告组，并保留旧式广告识别；不同adid、混合正常feed等不扩大删。
- 独立搜索超话推荐开关：搜索综合的 card25/cate575/100808 pageinfo/litigant_topic 专用卡；以及 vertical 单项推荐组，feed 的 topic_id=1022:100808、next_fid=232530_supergroup、cate31、topic common_struct 同时命中。实包46三组、88三组及一推荐卡。cate26普通热门微博、同一搜索中的常规微博与其他频道均不删；超话内容可通过关闭该开关恢复。
- 更多热门微博入口独立开关：card6/cate26/container type60，移除入口卡，不删除前面的普通热门微博；不删除标题文字。
- HAR1537 返回 channel_poll.tab_mark_list=[]，红点源接口去除实际命中；保留旧已读组、轮询和其他规则、图标、MitM。
- 302断言，7份实际 searchall 响应，与全部32种旧开关组合回放不变；新开关正反例。真机结果待验。
