

## 2026-12-31 15:15 北京｜首页导航协议实机纠错
15:13:04上传1548原包（7,031,985字节/177请求），零基153 HTTP GET homePage/index返回1、2、19，_loon.rewrite=0、script=0。15:14用户截图确认15:10版及两开关已启用，15:10真机失败并非缓存或未更新。实际发布规则错误限定 `https:`，前轮离线匹配用独立正则 `https?`，未从发布插件提取验证，遗漏HTTP。仅将导航规则正则 `https:`→`https?:`，不改jq、开关、其他规则、脚本或MitM；直接从发布文件解析实际匹配正则：1547#107、1548#153旧均0，新均1，312非目标不匹配；两实包4开关组合与幂等16断言，默认3→2且头条仍默认。Vercel `dpl_GMQBEAwBVs5AebEUvLR93WoDKmkr` READY，72/72线上SHA1一致，仅gamersky.plugin改变（SHA1 `0acb6cb2ac86722f528ee61912b0d9130ce1aaa6`，Git blob `8fac3afb219283c83d07c647dd91bf0b2e03250c`）。原订阅不变，图标及旧功能不变。第二轮真机待验；回滚关对应开关或恢复原03:55备份，勿整站回滚。后续测试必须从最终发布文件提取正则逐条匹配真实URL，不得独立手写测试正则代替。原HAR留私有云盘，[证据](https://github.com/zjsunsun1-eng/loon-/tree/main/development/snapshots/2026-12-31/gamersky-home-nav-1515)。
