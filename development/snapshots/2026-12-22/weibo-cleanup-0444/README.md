# 微博净化 04:44｜当前正式订阅、接手与回滚

04:44 修正版源码 85e03a7cf539f8681a3f5f2be6ffec184afe6b95，正式 dpl_HQAyWanec66xXmuF92BXgtRzjN9R READY，已 promote；原址 https://loon-sunsun.vercel.app/weibo-profile-compat.plugin ，26个部署文件，24个非目标文件原字节一致；28个HTTP200线上逐字节回读（含两个脚本版本参数）通过。官方图标HTTP200；原6开关与默认值保持，新置顶开关 weibo_block_tip、weibo_reply_ad 默认开启；作者/最低版本/非目标规则不变。回滚 dpl_6yStanspZNJRJZcX5eJw4ge1RtAT，04:36失败部署 dpl_42WT4a3fYELmvaUE19Dew18aZiwN 不再使用。

## 真机反馈及历史失败
04:36 版回放通过但 04:42 用户真机反馈广告仍在、评论不能正常使用（具体客户端机制尚未确认）；已回滚上一正常05:55正式版本，废弃删除提示组件和二级回复同路由 JS 的做法。抓包确认二级回复已存在正文 jq 和旧脚本记录；旧 jq 会补加 ad_from_comment，因此该字段不能用作必要条件。

[失败记录与独立源码](../weibo-cleanup-0436/README.md)；[上一正常版本05:55](../../2026-12-21/weibo-cleanup-0555/README.md)。新修正版未真机验收，不能宣称评论或广告实际已解决。

## 真实回放
151 条实际抓包请求（完整性校验通过）；主评论共9份原始/改写后真实响应，72/72开关组合通过，2个独立页面的提示字段（原始和改写后各2）仅清空 tip_msg，不删除组件或改变其他字段；旧铁粉关闭/开启行为按上一版对照。二级回复2个真实响应各原始/改写后，23→20、8→7，jq 1.8.1 四份实包/四组负例通过，使用稳定广告结构，不依赖旧 Rewrite 后才出现的 ad_from_comment。两项须真机验证。

- Main：`/2/statuses/container_detail_comment` 单一脚本原路由、旧铁粉过滤保留；其它新目标只清空 warning 的文字字段。脚本保留此前 reply JS 分支供独立回滚和离线对照，正式二级回复不调用该分支。
- Replies：`/2/comments/build_comments` 原生 jq，原始与改写后同样命中4张（不重复累计）；未改变正文、分页、正常回复、计数及相关字段。
- 私有抓包运行 50894894185 / 157100272900、50894572649 / 157099173287；04:36 的 56/56 测试只是回放，不抵消用户真机失败。所有公开文件无原始抓包、截图及隐私数据。

## 回滚
1. 只关闭 `weibo_block_tip` 或 `weibo_reply_ad`，其他开关保持原值。
2. 若评论功能再次异常，关闭两项新实验开关并刷新；只恢复 [previous/weibo-profile-compat.plugin](previous/weibo-profile-compat.plugin)，旧铁粉JS始终保留。
3. 无其他应用部署变化时可回滚 dpl_6yStanspZNJRJZcX5eJw4ge1RtAT；否则只恢复一个插件文件与旧脚本引用，勿整站回滚。04:36失败版本不得恢复。
4. 真机待验证：打开评论、发送评论、翻页和回复、两种二级视频广告是否消失、旧铁粉及已通过功能。异常先保功能、再采用真实抓包诊断。

[字节/源码清单](MANIFEST.json)。开发入口 development/AGENTS.md 与 development/HANDOFF.md。
