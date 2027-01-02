# Loon 自用净化插件工程与多 AI 接管
开发入口见 [START-HERE.md](START-HERE.md)。本仓库同时保留正式/测试源码、历史版本、首轮校准、30阶段专业训练、第三方技术研究、失败记录和测试工具；订阅及版本以下方总入口为准，历史见 [PLUGIN-REGISTRY.md](PLUGIN-REGISTRY.md)，**按实际线上核对**，不直接用 GitHub root 文件替换线上。
该工程不含账号/原始抓包/密钥，不对第三方源码作额外授权。参考资料尊重原许可证，档案缺口必须显示。开发、验收、发布分别授权；本 V1.0 仅新增共享接管资料和工具。

## 项目总入口（仅列现行版本）

核对时间：2027-01-02 北京时间。正式订阅从实际稳定入口读回；没有版号的插件以线上实际 `#!date` 为版本，不增造数字。测试/历史项目不当正式版发布，亦不要求叠加安装。线上可读不等于真机成功。虎扑已按真机反馈恢复现行稳定版，历史实验不列为最新现行。

| 项目及用途 | 最新版本 / 更新时间（北京） | 状态 | 最新成品直达 | 源码 | 安装、卸载及恢复 |
|---|---|---|---|---|---|
| 虎扑净化：首页、帖子与活动净化 | V0.2.6；2026-12-31 05:54 | 正式；2027-01-02 10:28回滚恢复 | [订阅](https://loon-sunsun.vercel.app/hupu.plugin) | [源码](hupu.plugin) | [说明/回滚](development/plugins/hupu.md) · [通用操作](#安装使用与恢复) |
||| 直播吧净化：赛事、资讯、频道及版本提醒净化 | 时间版；2027-01-02 20:08 | 正式；赛事筛选用户满意，资讯最新筛选待验 | [订阅](https://loon-sunsun.vercel.app/zhibo8.plugin) | [源码](zhibo8.plugin) | [说明/回滚](development/plugins/zhibo8.md) · [通用操作](#安装使用与恢复) |n-sunsun.vercel.app/zhibo8.plugin) | [源码](zhibo8.plugin) | [说明/回滚](development/plugins/zhibo8.md) · [通用操作](#安装使用与恢复) |n-sunsun.vercel.app/zhibo8.plugin) | [源码](zhibo8.plugin) | [说明/回滚](development/plugins/zhibo8.md) · [通用操作](#安装使用与恢复) · [筛选记忆独立测试19:46](development/snapshots/2027-01-02/zhibo8-filter-memory-test-1946/README.md) |
| 游民星空净化：广告、频道顺序及游戏入口 | 时间版；2026-12-31 15:21 | 正式；待真机 | [订阅](https://loon-sunsun.vercel.app/gamersky.plugin) | [源码](gamersky.plugin) | [说明/回滚](development/plugins/gamersky.md) · [通用操作](#安装使用与恢复) |
| 微博净化：首页、搜索、评论及个人模块 | 时间版；2027-01-01 23:29 | 正式；待真机 | [订阅](https://loon-sunsun.vercel.app/weibo-profile-compat.plugin) | [源码](development/snapshots/2027-01-01/weibo-real-module-recommendations-2329/candidate-2328.plugin) | [说明/回滚](development/plugins/weibo-detail-ad.md) · [通用操作](#安装使用与恢复) |
| 小黑盒净化：推荐、推广及活动卡片 | 时间版；2026-12-29 22:30 | 正式；新规则待真机 | [订阅](https://loon-sunsun.vercel.app/heybox.plugin) | [源码](development/snapshots/2026-12-29/global-module-audit-2230/after/heybox.plugin) | [说明/回滚](development/plugins/heybox.md) · [通用操作](#安装使用与恢复) |
| IT之家净化：轮播、信息流、新闻推广 | 时间版；2026-12-29 22:30 | 正式；新规则待真机 | [订阅](https://loon-sunsun.vercel.app/ithome.plugin) | [源码](ithome.plugin) | [说明/回滚](development/plugins/ithome.md) · [通用操作](#安装使用与恢复) |
| 向日葵红包提醒净化：设备列表红包提醒 | 时间版；2026-12-11 18:18 | 正式；真机效果未复核 | [订阅](https://loon-sunsun.vercel.app/sunlogin.plugin) | [源码](sunlogin.plugin) | [说明/回滚](development/plugins/sunlogin.md) · [通用操作](#安装使用与恢复) |
| 倒数日去广告：推广及附加信息清理 | 时间版；2026-12-11 18:18 | 正式；真机效果未复核 | [订阅](https://loon-sunsun.vercel.app/daysmatter.plugin) | [源码](daysmatter.plugin) | [说明/回滚](development/plugins/daysmatter.md) · [通用操作](#安装使用与恢复) |
| 哔哩哔哩漫画净化：个人中心、首页、书架推广 | 时间版；2026-12-11 18:17 | 正式；部分实验待验 | [订阅](https://b-manga-clean.vercel.app/manga.plugin) | [源码](manga.plugin) | [说明/回滚](development/plugins/manga.md) · [通用操作](#安装使用与恢复) |
| 印象笔记净化：会员横幅、促销及推广红点 | 时间版；2026-12-22 20:39 | 正式；实验待验 | [订阅](https://loon-sunsun.vercel.app/yinxiang.plugin) | [源码](development/snapshots/2026-12-22/yinxiang-mitm-2039/candidate.plugin) | [说明/回滚](development/plugins/yinxiang.md) · [通用操作](#安装使用与恢复) |
| 奇游加速器净化：联机宝、促销、工具推广 | 时间版；2027-01-02 05:32 | 已上线；待真机 | [订阅](https://loon-sunsun.vercel.app/qiyou.plugin) | [源码](qiyou.plugin) | [说明/回滚](development/snapshots/2027-01-02/qiyou-module-0532/README.md) · [通用操作](#安装使用与恢复) |
| 菜鸟净化：开屏、首页与个人页推广 | V6；2026-12-24 12:56 | 正式；热启动真机初测通过 | [订阅](https://loon-sunsun.vercel.app/cainiao.plugin) | [源码](cainiao.plugin) | [说明/回滚](development/plugins/cainiao.md) · [通用操作](#安装使用与恢复) |
| 联通净化：推广及内置净化设置 | V1.3；2026-12-27 19:20 | 正式；新设置待真机 | [订阅](https://raw.githubusercontent.com/zjsunsun1-eng/loon-/main/unicom.plugin) | [源码](unicom.plugin) | [说明/回滚](development/plugins/unicom.md) · [通用操作](#安装使用与恢复) |
| 微信净化：公众号正文附属推广 | V1.2；2026-12-28 22:04 | 正式线上文件；待真机 | [订阅](https://loon-sunsun.vercel.app/wechat.plugin) | [源码](wechat.plugin) | [说明/回滚](development/plugins/wechat.md) · [通用操作](#安装使用与恢复) |
| Safari 谷歌搜索修复：搜索入口中国域名跳转修复 | V1.0；2026-12-29 07:06 | 正式；建议按需要启用 | [订阅](https://loon-sunsun.vercel.app/safari-google-search.plugin) | [源码](safari-google-search.plugin) | [说明/回滚](development/plugins/safari-google-search.md) · [通用操作](#安装使用与恢复) |
| 腾讯视频净化：独立自研推广测试 | V3.0；2026-12-25 14:41 | 测试；旧正式版退役 | [测试成品](https://loon-sunsun.vercel.app/txvideo-independent-v2.plugin) | [源码](txvideo-independent-v2.plugin) | [说明/回滚](development/plugins/txvideo.md) · [通用操作](#安装使用与恢复) |
| 腾讯视频画质优先：自动档画质请求优化 | R1；2026-12-25 | 独立测试 | [测试成品](https://loon-sunsun.vercel.app/txvideo-quality-r1.plugin) | [源码](txvideo-quality-r1.plugin) | [说明/回滚](development/plugins/txvideo.md) · [通用操作](#安装使用与恢复) |
| 腾讯视频QUIC对照：播放广告连接诊断 | V2；2026-12-25 11:25 | 独立诊断测试 | [测试成品](https://loon-sunsun.vercel.app/txvideo-playback-mitm-diagnostic.plugin) | [源码](txvideo-playback-mitm-diagnostic.plugin) | [说明/回滚](development/plugins/txvideo.md) · [通用操作](#安装使用与恢复) |
| 抖音直播推广：直播小游戏推广检测 | V3；2026-12-13 | 测试；回滚后不稳定 | [测试成品](https://douyin-clean-test.vercel.app/douyin.plugin) | [源码](development/tests/douyin-v3.plugin) | [说明/回滚](development/plugins/douyin.md) · [通用操作](#安装使用与恢复) |
| 电信净化：确认推广图像测试 | V1.1；2026-12-28 15:38 | 测试；未转正 | [测试成品](https://raw.githubusercontent.com/zjsunsun1-eng/loon-/main/telecom-test.plugin) | [源码](telecom-test.plugin) | [说明/回滚](development/plugins/telecom-test-v1.1.md) · [通用操作](#安装使用与恢复) |
| GPT 翻译会话辅助：Safari 翻译本地会话辅助 | 0.34沿用0.33；2026-12-12 19:26 | 本地测试；非现行GPT Translate入口 | [测试成品](https://raw.githubusercontent.com/zjsunsun1-eng/loon-/bc731bef31675cb2fde3afced0d1b21c116b1020/development/plugins/gpt-session/GPT%E7%BF%BB%E8%AF%91%E4%BC%9A%E8%AF%9D%E6%B5%8B%E8%AF%95.plugin) | [源码](development/plugins/gpt-session/README.md) | [说明/回滚](development/plugins/gpt-session/README.md) · [通用操作](#安装使用与恢复) |
| 连接测试：不拦截请求的远程订阅测试 | 未设版号；2026-12-11 00:18（源码提交） | 测试 | [测试成品](https://raw.githubusercontent.com/zjsunsun1-eng/loon-/main/%E8%BF%9E%E6%8E%A5%E6%B5%8B%E8%AF%95.plugin) | [源码](连接测试.plugin) | [说明/回滚](RELEASE-AND-ROLLBACK.md) · [通用操作](#安装使用与恢复) |

### 安装使用与恢复

- 安装：复制表中的订阅 URL，打开 Loon → 配置 → 插件 → 添加远程插件，粘贴并启用；按各插件最低 Loon 版本和现有 MitM 设置执行。不要叠加同一 APP 的重复净化或互斥测试；实验遇异常直接停用。
- 使用：已有订阅只需更新原址；独立开关按插件说明设置，保留原客户端正常功能。
- 卸载/恢复：关闭对应功能开关或禁用/删除该插件；服务异常先恢复默认，再按各项目档案和 [发布与回滚](RELEASE-AND-ROLLBACK.md) 恢复已核验上版。不能把仓库根目录文件直接当作 Vercel 正式订阅内容。旧版历史保留，未重新发布。
- 开发与维护工具：[Loon HAR 模块证据及发布门禁](development/MODULE-PURIFICATION-RELEASE-GATE.md) · [工具源码和执行说明](development/release-gate/README.md)；[多 AI 接手和共享工具](START-HERE.md) · [技术知识索引](KNOWLEDGE-INDEX.md)。这些脚本为工程辅助，不是 APP 订阅。
- 尚无已证实独立成品的历史研究：[淘宝](development/plugins/taobao.md) · [淘宝闪购](development/plugins/taobao-flash.md) · [其他参考](development/plugins/other.md) · [非 Loon 历史档案](development/OTHER_PROJECTS.md)。不恢复退役旧订阅、不虚构下载；其他测试与历史版本见 [插件档案](PLUGIN-REGISTRY.md#历史登记及变更归档) 与 Git 历史。

## 2027-01-02 北京｜全自研净化插件强制原始HAR模块证据与发布门禁
继承并执行 [最新强制规范](development/MODULE-PURIFICATION-RELEASE-GATE.md)。所有开发者每次修复前先读最新 main、原始完整HAR及目标档案；整广告接口/模块优先，禁止猜字段标签和编号，字段级仅实包证实且说明无法模块化。必须实际执行 `development/release-gate/preflight.py`、`gate.py` 及正式发布唯一入口 `connector-publish.js` / `connector-source.js`。缺证、无真实回放、正常业务保护失败、未知适配器或候选/基线变化自动阻止正式发布。回放与真机分开；合格即原址直接更新。既有插件不做无意义全量重复审计；不得绕过门禁。本次仅工程规范与程序，不改任何正式订阅或规则。
