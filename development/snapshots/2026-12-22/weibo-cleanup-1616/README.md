# 16:16 微博首页快捷评论框：按结构关闭

用户真机反馈16:12版仍有「爱评论的人运气不会差」。重新实际读取 13:09:40 北京上传同一私有 HAR（130 请求，零超大跳过），固定私有工作流 51008711560 / job 157479271981。第18条 HTTP200 首页推荐 original items[6].data.comment_guide_placeholder 和 captured items[5] 同为新文案；第101条 original/captured items[3] 为此前「让大家听到你的声音」。数据类别相同，普通 buttons 列表存在，因此不能逐个枚举文案，也不能阻断整个时间线请求。旧三种文案也在原始样本里出现；被旧规则隐藏。固定检查器仅输出结构与匹配计数，未打印当前 guide boolean/type 值；历史 07:16 真机前实包对照及 16:12 规则门槛仍作为安全边界。

仅把已有快捷评论规则的四文案白名单改为 placeholder 字符串类型识别，保留限定 host/path HTTP200、items、feed/status、enable_comment_guide=true，comment_guide_type=0，关闭该专用显示开关并清除其占位文本与扩展字段。以后任意同结构的新文案都可覆盖；未知类型、未知路由、详情页、普通按钮、评论请求及正文保留。原开关及默认值、其余规则、脚本、MitM unchanged。28 项 jq 1.7 合成测试、28 项幂等，四旧文案行为不变，随机和空文案正常覆盖；只变第2与56行。不是 Loon Native 或完整原 HAR 回放。手机实际效果仍待确认。回滚原16:12插件；也可关闭快捷评论框原独立开关，不恢复整个站点。

原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin；旧生产 dpl_D7oEyZJ757Mazrpx99DjDmaA5QAT，旧 SHA256 2dd015474457693aa6f28b05d506db8d342e944f99336fcfb1437c77205f28c8，新 SHA256 9d5bdd91c0dae9ebf1b3151e945a436dd1a4922318047bda8f0746baf333cffd。公开档案仅保留脱敏字段和测试。
