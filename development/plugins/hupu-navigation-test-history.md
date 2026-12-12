# 虎扑搜索、专区、视频频道独立试验 · 历史源码

2026-12-12 北京时间。历史试验，不用于重新安装或部署；真机结果和正式合并记录见 hupu.md。历史文件直接来自部署存储；缺失/截断明确标注。

## 08:04 · 搜索提示

部署 ID：`dpl_FBzsAPfWAbgXtgA9FktZfypMfEhJ`

### src/hint.js

UID：`f6f583809fc81627bdf15aec3c1ddf6d0dfbff6d`

```javascript
try{const o=JSON.parse($response.body);if(o.result&&Array.isArray(o.result.list)){o.result.list=[];$done({body:JSON.stringify(o)});}else{$done({});}}catch(e){$done({});}
```

### src/hupu-search-hint.plugin

UID：`5ebaa015947649fce7e6b9985a954dc35456e55c`

```ini
#!name=虎扑搜索提示净化测试
#!desc=更新时间：2026-12-12 08:04（北京时间）｜移除首页及搜索框默认推荐词
[Script]
http-response ^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[^/]+\/search\/v2\/hintkeylist(?:\?|$) script-path=https://hupu-search-hint-test.vercel.app/hint.js?v=1, requires-body=true, timeout=10, tag=虎扑搜索提示净化
[MITM]
hostname = games.mobileapi.hupu.com

```

## 08:18 · 专区第一次

部署 ID：`dpl_4TvDEQ219fngAR6uZPK8gcfF7pSb`

### src/hupu-topic.plugin

UID：`e89729d7704a1cd780c6607d2dd76d65a47d1cff`

```ini
#!name=虎扑专区净化测试
#!date=2026-12-12 08:18
#!desc=测试隐藏专区背景大图、招募版主及球队资料；专区版规入口待验证。
#!loon_version=3.5.4(1028)
[Argument]
topic_bg = switch,true,tag=隐藏专区背景大图
topic_admin = switch,true,tag=隐藏招募版主及专区信息入口
topic_team = switch,true,tag=隐藏球队资料
[Rewrite]
response if ${topic_bg} == true && ${url} ~= /^https:\/\/bbs\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/topics\/\d+(?:\?|$)/i then response.json.jq("if (.data.topic|type)==\"object\" then .data.topic.logo=\"\" else . end")
response if ${topic_team} == true && ${url} ~= /^https:\/\/bbs\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/topics\/\d+(?:\?|$)/i then response.json.jq("if (.data.topic|type)==\"object\" then .data.topic.link=null | .data.topic.team_link=null else . end")
response if ${topic_admin} == true && ${url} ~= /^https:\/\/bbs\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bbsadmin\/v1\/data\/listAdmins(?:\?|$)/i then response.json.jq("if (.data|type)==\"object\" then .data.adminApplicable=0 | .data.title=\"\" else . end")
[MITM]
hostname = bbs.mobileapi.hupu.com

```

## 08:21 · 专区成功版本

部署 ID：`dpl_CXTZSjopDpVvk5io3qn9UggnB3J6`

### src/hupu-topic.plugin

UID：`e6b5849d4b71397324689c656784b418fdc068ee`

```ini
#!name=虎扑专区净化测试
#!date=2026-12-12 08:21
#!desc=测试隐藏专区背景大图、招募版主及球队资料；第二轮：清空版主列表，专区版规待验证。
#!loon_version=3.5.4(1028)
[Argument]
topic_bg = switch,true,tag=隐藏专区背景大图
topic_admin = switch,true,tag=隐藏招募版主及专区信息入口
topic_team = switch,true,tag=隐藏球队资料
[Rewrite]
response if ${topic_bg} == true && ${url} ~= /^https:\/\/bbs\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/topics\/\d+(?:\?|$)/i then response.json.jq("if (.data.topic|type)==\"object\" then .data.topic.logo=\"\" else . end")
response if ${topic_team} == true && ${url} ~= /^https:\/\/bbs\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/topics\/\d+(?:\?|$)/i then response.json.jq("if (.data.topic|type)==\"object\" then .data.topic.link=null | .data.topic.team_link=null else . end")
response if ${topic_admin} == true && ${url} ~= /^https:\/\/bbs\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bbsadmin\/v1\/data\/listAdmins(?:\?|$)/i then response.json.jq("if (.data|type)==\"object\" then .data.adminApplicable=0 | .data.adminList=[] | .data.title=\"\" else . end")
[MITM]
hostname = bbs.mobileapi.hupu.com

```

## 08:28 · 视频第一次

部署 ID：`dpl_9hzheJhwPXdZcXwHwXfEEQ6Tcb6A`

### src/hupu-video-tab.plugin

UID：`c31f2b3ee9692d0ba0fd4761e1f48faf56a93982`

```ini
#!name=虎扑视频频道隐藏测试
#!date=2026-12-12 08:28
#!desc=独立测试启动配置video_support；可能影响帖子视频播放，关闭开关并重启可尝试恢复。
#!loon_version=3.5.4(1028)
[Argument]
hide_video_tab = switch,true,tag=隐藏视频频道（实验）
[Rewrite]
response if ${hide_video_tab} == true && ${url} ~= /^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bplapi\/device\/v1\/init(?:\?|$)/i then response.json.jq("if (.result|type)==\"object\" and .result.video_support==1 then .result.video_support=0 else . end")
[MITM]
hostname = games.mobileapi.hupu.com

```

## 08:35 · 视频第二次

部署 ID：`dpl_2RXdK7gL9DDSHH1TtbMFndmDrVbt`

### src/hupu-video-tab.plugin

UID：`1934f9edb97778528cb9a91893baa3362092d287`

```ini
#!name=虎扑视频频道隐藏测试
#!date=2026-12-12 08:35
#!desc=第二轮：请求完整频道列表，暂不隐藏任何频道，不再修改video_support。
#!loon_version=3.5.4(1028)
[Argument]
refresh_nav = switch,true,tag=强制请求完整频道配置
[Rewrite]
request if ${refresh_nav} == true && ${url} ~= /^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bpldeviceapi\/device\/v1\/nav\/detail\?/i then request.url.replace(/topNavVersion=\d+/,"topNavVersion=0")
[MITM]
hostname = games.mobileapi.hupu.com

```

## 08:37 · 视频第三次

部署 ID：`dpl_A6dBF6uBiJB35uoneRa3V8XjrUrM`

### src/hupu-video-tab.plugin

UID：`f7c20bb8fc244ba5a7f456cc81074731e6e6ba0d`

```ini
#!name=虎扑视频频道隐藏测试
#!date=2026-12-12 08:37
#!desc=第三轮：JS请求完整频道配置，暂不隐藏频道。
#!loon_version=3.5.4(1028)
[Script]
http-request ^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bpldeviceapi\/device\/v1\/nav\/detail\? script-path=https://hupu-video-tab-test.vercel.app/nav-request.js?v=202612120837, requires-body=false, timeout=10, tag=强制请求完整频道配置
[MITM]
hostname = games.mobileapi.hupu.com

```

### src/nav-request.js

UID：`b06c7c68f23bc57ad9fbd3e737884afdcce8ddb6`

```javascript
try{var u=$request.url;var n=u.replace(/([?&])topNavVersion=\d+/,"$1topNavVersion=0");console.log("[虎扑频道测试] "+(n!==u?"topNavVersion 改为0":"未匹配版本参数"));$done({url:n});}catch(e){console.log("[虎扑频道测试] "+e.message);$done({});}
```

## 08:40 · 视频成功版本

部署 ID：`dpl_D8LzXtMCPHWxjD3kcgxKLkwAbbeg`

### src/hupu-video-tab.plugin

UID：`5a3b0b2078724929be3ac72256724eff0f1d753f`

```ini
#!name=虎扑视频频道隐藏测试
#!date=2026-12-12 08:40
#!desc=第四轮：完整频道列表精准隐藏或交换热榜与视频位置；隐藏优先。
#!loon_version=3.5.4(1028)
[Argument]
hide_video = switch,true,tag=隐藏视频频道
swap_video = switch,false,tag=交换热榜与视频位置（关闭隐藏后生效）
[Script]
http-request ^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bpldeviceapi\/device\/v1\/nav\/detail\? script-path=https://hupu-video-tab-test.vercel.app/nav-request.js?v=202612120840, requires-body=false, timeout=10, tag=强制请求完整频道配置
[Rewrite]
response if ${hide_video} == true && ${url} ~= /^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bpldeviceapi\/device\/v1\/nav\/detail\?/i then response.json.jq("if (.result.topNav.navs|type)==\"array\" then .result.topNav.navs |= map(select(.en != \"videofeed\")) else . end")
response if ${hide_video} == false && ${swap_video} == true && ${url} ~= /^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bpldeviceapi\/device\/v1\/nav\/detail\?/i then response.json.jq("if (.result.topNav.navs|type)==\"array\" then .result.topNav.navs |= ((map(.en)|index(\"hotRank\")) as $a | (map(.en)|index(\"videofeed\")) as $b | if $a != null and $b != null then .[$a] as $h | .[$b] as $v | .[$a]=$v | .[$b]=$h else . end) else . end")
[MITM]
hostname = games.mobileapi.hupu.com

```

### src/nav-request.js

UID：`9746ef2e2d444c0fff43984fc8b0872fcf94c65f`

```javascript
try{var u=$request.url;var n=u.replace(/([?&])topNavVersion=\d+/,"$1topNavVersion=0");$done({url:n});}catch(e){$done({});}
```
