# IT之家净化 · 独立开发记录

初建 2026-12-12。证据等级见 ../AGENTS.md 与 ../MEMORY.md。A=直接源码/脱敏结构/提交；B=真机反馈；C=历史摘要；缺失明确标记。当前 GitHub 基线：7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e。

## 源码与版本（A）
- [ithome.plugin](https://github.com/zjsunsun1-eng/loon-/blob/7ac5f79dcf25b7fb2ac078b0c92daf9e0fd6a17e/ithome.plugin) · blob `b32aaf7204a600d8205b87dd8d3b56a00f0bac7c`

- 生产订阅：https://loon-sunsun.vercel.app/ithome.plugin
- #!name=IT之家净化
- #!date=2026-12-11 18:18
- #!desc=独立隐藏红包推广、顶部轮播、置顶新闻、信息流广告、文章评分和底部广告，保留正常新闻与分页。
- #!system=ios,ipados
- #!loon_version=3.5.4(1028)

## 当前仓库开关（A，5个）
| 键 | 默认 | 说明 |
|---|---|---|
| removeHongbao | true | 去除首页红包推广 |
| removeFocus | true | 去除顶部轮播横幅 |
| removeAds | true | 去除信息流购物广告 |
| removePinned | true | 去除置顶新闻 |
| removeGrade | true | 去除文章评分 |

需求：独立隐藏首页红包、顶部轮播、购物广告、置顶、评分及底部广告，保留新闻与分页。用户 12-10 明确不上传重复红包净化插件，只保留此整合正式版。3.5.4 baseline 后当前源码。
napi.ithome.com/api/topmenu/getfeeds -> data.list：红包 feedType=10023 + templateName=hongbao；轮播 feedType=10002；smallTags[].text=广告/置顶；newsgrade/getnewsgrade success=false/data=null；dat.ruanmei.com 其他规则以源代码。不要按 feedType 一刀切误伤正常新闻。
历史单项真机测试日期与旧 HAR 缺失；保留既有开关，复查首页分页及正常文章。

## 维护说明
完整接口正则、字段表达式、JS、图标引用和默认值以以上不可变源码及未来新提交为准。现行线上与 GitHub 有差异时先核对 SOURCE_INDEX.md，不静默覆盖。未找回的早期 HAR、完整源码版本和逐次实测记录为缺失；获得新证据后追加，勿编造。更新本文件与总档案，保留历史。
