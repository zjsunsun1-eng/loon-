# 微博净化 16:12｜首页第四种快捷评论框

实际读取 2026-12-22 13:09:35–13:09:40 北京上传的私库 HAR（资产 ID 919683836、130 条交换、未跳过超大交换），私有固定检查工作流 51007691332 / job 157475875821；内容完整性校验通过。首页推荐 /2/statuses/container_timeline_hot 两份 captured、两份 original；第 101 条零基交换 original/captured 的 items[3].data.comment_guide_placeholder 均为「让大家听到你的声音」，外层 category=feed、data.item_category=status，buttons 列表存在。详情评论原始也有同文案但不处理；旧三种首页文案已在历史规则覆盖。本轮未获得第二份新上传，08:32 的旧包不冒充此次抓包。只追加第四个精确文字分支，保留原 enable_comment_guide=true、comment_guide_type=0 等全部门槛、原有开关、其默认值、路由和 MitM；原正常评论按钮、正文、媒体、分页、其他功能均不改。实际新样本字段路径确认；工作流输出脱敏结构，未记录本条 enable/type 数值，未执行完整原响应回放。

jq 1.7 合成 23/23、重复处理 23/23；旧三种行为一致、旧规则漏第四种。仅日期与第56行两行变化。新 sha256 2dd015474457693aa6f28b05d506db8d342e944f99336fcfb1437c77205f28c8，旧 sha256 685eb22dfdd170345f5321cf9575046b381341a20f88cce067ebb7999dd406b5。真机效果待确认。原订阅 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin；如不适用，保留旧版本或关闭原快捷评论框独立开关。回滚基线 dpl_CrWdpnCW4y5Z89DyCX9UZGRh29iS，仅回滚目标插件，不回滚其他项目资源。原抓包及私有数据不进入公开仓库。测试使用 jq CLI，并非 Loon 引擎。
