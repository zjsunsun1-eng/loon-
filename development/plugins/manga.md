# 哔哩哔哩漫画净化 · 独立开发记录

初建 2026-12-12。证据等级见 ../AGENTS.md 与 ../MEMORY.md。A=直接源码/脱敏结构/提交；B=真机反馈；C=历史摘要；缺失明确标记。当前 GitHub 基线：7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e。

## 源码与版本（A）
- [manga.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/manga.plugin) · blob `1f95229a71a24739b928f69bccaf22b2a327a2fd`

- 生产订阅：https://b-manga-clean.vercel.app/manga.plugin（本次 HTTP200，与 GitHub 基线全文一致）。主服务器独立试验不等同正式。
- #!name=哔哩哔哩漫画净化
- #!desc=个人中心、首页标签、书架推荐及推广净化；开屏初始化拦截为测试功能。保留原有净化与会员状态规则。
- #!date=2026-12-11 18:17
- #!loon_version=3.5.4(1028)

## 当前仓库开关（A，24个）
| 键 | 默认 | 说明 |
|---|---|---|
| activity | true | 隐藏活动中心 |
| skin | true | 隐藏个性装扮 |
| goods | true | 隐藏我的电子谷 |
| novel | true | 隐藏看小说 |
| purchased | true | 隐藏我的已购 |
| community | true | 隐藏绘星社 |
| welfare | true | 隐藏福利中心 |
| mall | true | 隐藏漫画商城 |
| club | true | 隐藏超漫俱乐部 |
| home_marketing | true | 隐藏首页活动角标 |
| activity_tab | true | 隐藏活动标签 |
| bubbles | true | 隐藏气泡推广 |
| common_banner | true | 隐藏通用推广横幅 |
| search_banner | true | 隐藏搜索横幅 |
| season_info | true | 隐藏赛季活动信息 |
| empty_recommend | true | 隐藏空书架推荐 |
| novel_recommend | true | 隐藏书架小说推荐 |
| more_novel | true | 隐藏小说更多推荐 |
| app_init | true | 拦截开屏初始化（测试） |
| flash_list | true | 拦截闪屏列表（测试） |
| home_newcomer | true | 隐藏首页新人标签 |
| home_new | true | 隐藏首页新作标签 |
| home_mall | true | 隐藏首页商城标签 |
| free_traffic | true | 隐藏看漫免流量 |

## 源码与上线区分
仓库 manga.plugin，当前24个开关（以源码实际统计为准）；主项目另有 bilibili_manga_test.plugin + bilibili_manga_banner.js，仅独立横幅试验，二者不要互相覆盖。后续实际查询 Vercel 项目、文件清单及全文，确认 b-manga-clean 是正式项目；另有 manga-banner-test 独立项目。前者正式订阅见上，后者为 https://manga-banner-test.vercel.app/banner.plugin。当前源文件及测试快照见 SOURCE_INDEX.md。
12-10 1bca3f5ab6df 历史迁移提交索引（单独 fetch 一次返回422，具体差异未复核）；5debcb0f5056 独立开关；3.5.4 baseline 精简说法见历史摘要（旧助手称1041→24条/612KB→6.8KB，准确比较缺原文件，非已验证事实）。
## 需求与经验
个人中心入口（活动、装扮、电子谷、小说、已购、绘星社、福利、商城、俱乐部）、首页活动角标/标签、气泡推广、通用/搜索横幅、赛季活动、书架空状态/小说推荐、开屏初始化/闪屏（测试）、首页新人/新作/商城、免流量。MITM manga.bilibili.com。用户之前报告通用 blockAds.plugin 导致购买弹窗异常；去除冲突规则后恢复（B/C）；资源异常重更新后消失，原因未确证。参考 kelee 的 BiliComic_remove_ads.lpx；不得把第三方会员状态规则视为权益授权，不得尝试解锁订阅、绕过漫画加密或改变实际会员状态。现有源码未经本次全量功能审计，只做档案，后续如维护需逐条确认仅净化合法界面推广。
## 待解决
横幅曾无效，独立测试尚缺真机反馈；正式订阅及源码对应关系已核实；购买弹窗/阅读/下载/搜索/书架/正常付费及账号状态必须回归。漫画缓存提取器是独立工具项目，不混入 Loon 归档。

## 维护说明
完整接口正则、字段表达式、JS、图标引用和默认值以以上不可变源码及未来新提交为准。现行线上与 GitHub 有差异时先核对 SOURCE_INDEX.md，不静默覆盖。未找回的早期 HAR、完整源码版本和逐次实测记录为缺失；获得新证据后追加，勿编造。更新本文件与总档案，保留历史。

## 2026-12-12 补充核验（A）
正式 Vercel dpl_FSXaSLLjk7cPPsmUQ4NV81Ajubwr READY、HTTP200、全文与 GitHub 基线一致。两个独立横幅源码已恢复：主项目 Comic/Banner 清 data 数组；manga-banner-test 的 Card/GetCardMockBanner 置 data={}。均尚缺可靠真机成功反馈，不混入正式版。详见 ../SOURCE_INDEX.md。
