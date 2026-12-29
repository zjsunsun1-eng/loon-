# 微博分享横栏首次渲染闪现（2026-12-30 07:26 北京）

用户真机截图反馈：正文下方分享工具条短暂出现，随后消失。07:26:51 上传 HAR1539，48 条请求。零基22 POST /2/statuses/container_detail，07:25:32.194 开始，HTTP200，326ms（wait 228ms / receive 98ms）。Loon 标记 modifiedResponse=true，12 条 Rewrite。原始页头项目顺序 status, card248, share, span, wboxcard236；改写后 status, span，整个 category=detail,type=share 项已消失。

抓包里没有 container_timeline 或 container_timeline_hot 请求；其他所有可解析响应的原文及改写后均未找到同一帖子标识或 detail/share 模块。不支持在已命中的详情规则上重复增加字段或删除通用 shareData/custom_action_list（可能破坏手动分享菜单）。现象与客户端在详情响应到达前使用本地缓存/预渲染一致，但并未证明本地原生代码路径或上游入口。原 IPA 报告显示主程序加密，不拆壳，不宣称已取得原生渲染证据。

下一步：一次从首页下拉刷新，到打开未读帖、分享横栏消失的连续新抓包；核对前置 timeline/status payload 是否有确定性独立模块开关，若客户端本地生成且无网络控制入口，Loon 无法在首次渲染前可靠隐藏。保留当前规则不变，不触发部署，不添加额外 MitM。

本记录只归档脱敏结构与时间，不包含原始请求、用户 ID、正文、链接查询串、Cookie或认证数据。
