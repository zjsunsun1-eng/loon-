# 虎扑双会员推广七轮测试 · 历史源码

2026-12-12 北京时间。全部为已部署过的失败/诊断试验，不是待安装插件。来源为 Vercel 历史部署的原文件；不重新发布，不修改任何线上内容。结果见 hupu.md。无法完整读取的版本标缺失。

## 09:06 · 全局会员推广开关0；失败

部署 ID：`dpl_Hr388FCm5NUpswvYVpfVBPYAexFf`

### src/hupu-vip-card.plugin

UID：`58b147dcc028deb05459e90e073b60aa26aab294`

```ini
#!name=虎扑会员推广隐藏测试
#!date=2026-12-12 09:06
#!desc=独立测试关闭会员推广相关配置，不修改账户会员状态或权益。
#!loon_version=3.5.4(1028)
[Argument]
hide_vip_card = switch,true,tag=隐藏个人中心会员推广（实验）
[Rewrite]
response if ${hide_vip_card} == true && ${url} ~= /^https:\/\/themis\.hupu\.com\/ab(?:\?|$)/i then response.json.jq("if (.CLIENT.content|type)==\"array\" then .CLIENT.content |= map(if .k==\"vipswitch_ios\" or .k==\"vipswitch_v38\" then .v=\"0\" else . end) else . end")
[MITM]
hostname = themis.hupu.com

```

## 09:10 · 会员网页缓存诊断；未隐藏卡片

部署 ID：`dpl_BXvhMY6UyVBtpgaHHSJ8w1qRz48q`

### src/hupu-vip-card.plugin

UID：`64aecbaaa95f02effea724154b035b2f98dd54a8`

```ini
#!name=虎扑会员推广隐藏测试
#!date=2026-12-12 09:10
#!desc=第二轮诊断：重新获取会员页面完整响应，不修改会员权益或阻断购买。
#!loon_version=3.5.4(1028)
[Script]
http-request ^https:\/\/offline-download\.hupu\.com\/online\/stg\/320001\/index\.html(?:\?|$) script-path=https://hupu-vip-card-test.vercel.app/vip-refresh.js?v=202612120910, requires-body=false, timeout=10, tag=会员页面缓存诊断
[MITM]
hostname = offline-download.hupu.com

```

### src/vip-refresh.js

UID：`9ecec72a5bd0509f9e163211fffb75627533b0cd`

```javascript
try{var h=$request.headers||{};Object.keys(h).forEach(function(k){if(/^(if-none-match|if-modified-since|cache-control|pragma)$/i.test(k))delete h[k];});h["Cache-Control"]="no-cache";h["Pragma"]="no-cache";console.log("[虎扑会员测试] 请求完整会员页面");$done({headers:h});}catch(e){$done({});}
```

## 09:23 · 对象置 null；失败

部署 ID：`dpl_CdsMNgnJmwi4BPgwDNAyH1Nk8HYu`

### src/hupu-vip-card.plugin

UID：`9a07b9a52eda9b1e74e9b465d60b6237aa659c53`

```ini
#!name=虎扑会员推广隐藏测试
#!date=2026-12-12 09:23
#!desc=第三轮：将个人中心非会员推广对象置空；不修改会员权益，已开通会员对象保留。测试时关闭正式版双会员卡片开关。
#!loon_version=3.5.4(1028)
[Argument]
hide_vip_card = switch,true,tag=隐藏个人中心会员推广（实验）
[Rewrite]
response if ${hide_vip_card} == true && ${url} ~= /^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bplapi\/user\/v1\/more(?:\?|$)/i then response.json.jq("if (.result|type)==\"object\" then .result |= (if .vipInfo.hasVip == false then .vipInfo=null else . end | if .redVipInfo.hasVip == false then .redVipInfo=null else . end) else . end")
[MITM]
hostname = games.mobileapi.hupu.com

```

## 09:32 · 对象置 {}；失败

部署 ID：`dpl_3GXL1XA2FLoyvZzD2pSmxuQDRTuV`

### src/hupu-vip-card.plugin

UID：`9e0f6c08f11289bdca53016c858ec8aaa6ad2333`

```ini
#!name=虎扑会员推广隐藏测试
#!date=2026-12-12 09:32
#!desc=第四轮：非会员推广对象改为空对象，保留实际会员对象；测试时关闭正式版双会员卡片开关。
#!loon_version=3.5.4(1028)
[Argument]
hide_vip_card = switch,true,tag=隐藏个人中心会员推广（实验）
[Rewrite]
response if ${hide_vip_card} == true && ${url} ~= /^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bplapi\/user\/v1\/more(?:\?|$)/i then response.json.jq("if (.result|type)==\"object\" then .result |= (if .vipInfo.hasVip == false then .vipInfo={} else . end | if .redVipInfo.hasVip == false then .redVipInfo={} else . end) else . end")
[MITM]
hostname = games.mobileapi.hupu.com

```

## 09:35 · 全局开关+空对象；失败

部署 ID：`dpl_2SSHLR7aUSfYqK4riDDGz9pkTWz4`

### src/hupu-vip-card.plugin

UID：`8719341947dfdc2e6c7aac29148896a88b045723`

```ini
#!name=虎扑会员推广隐藏测试
#!date=2026-12-12 09:35
#!desc=第五轮：会员推广对象置空与全局配置关闭组合测试；不修改实际会员权益。
#!loon_version=3.5.4(1028)
[Argument]
hide_vip_card = switch,true,tag=隐藏个人中心会员推广（实验）
[Rewrite]
response if ${hide_vip_card} == true && ${url} ~= /^https:\/\/themis\.hupu\.com\/ab(?:\?|$)/i then response.json.jq("if (.CLIENT.content|type)==\"array\" then .CLIENT.content |= map(if .k==\"vipswitch_ios\" or .k==\"vipswitch_v38\" then .v=\"0\" else . end) else . end")
response if ${hide_vip_card} == true && ${url} ~= /^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bplapi\/user\/v1\/more(?:\?|$)/i then response.json.jq("if (.result|type)==\"object\" then .result |= (if .vipInfo.hasVip == false then .vipInfo={} else . end | if .redVipInfo.hasVip == false then .redVipInfo={} else . end) else . end")
[MITM]
hostname = games.mobileapi.hupu.com, themis.hupu.com

```

## 10:08 · isShow=false；文案改变，卡片仍在

部署 ID：`dpl_BxDURWzsLHarMPqirQeg2khnWJ7b`

### src/hupu-vip-card.plugin

UID：`475535c66b7cb7ae0a05ceeb2427758d9381289f`

```ini
#!name=虎扑会员推广隐藏测试
#!date=2026-12-12 10:08
#!desc=第六轮：根据 iOS 8.2.77 原生模型字段，明确将 vipInfo.isShow 与 redVipInfo.isShow 设为 false；不改会员权益。
#!loon_version=3.5.4(1028)
[Argument]
hide_vip_card = switch,true,tag=隐藏个人中心会员推广（实验）
[Rewrite]
response if ${hide_vip_card} == true && ${url} ~= /^https:\/\/themis\.hupu\.com\/ab(?:\?|$)/i then response.json.jq("if (.CLIENT.content|type)==\"array\" then .CLIENT.content |= map(if .k==\"vipswitch_ios\" or .k==\"vipswitch_v38\" then .v=\"0\" else . end) else . end")
response if ${hide_vip_card} == true && ${url} ~= /^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bplapi\/user\/v1\/more(?:\?|$)/i then response.json.jq("if (.result|type)==\"object\" then .result.vipInfo = ((.result.vipInfo // {}) + {\"isShow\":false}) | .result.redVipInfo = ((.result.redVipInfo // {}) + {\"isShow\":false}) else . end")
[MITM]
hostname = games.mobileapi.hupu.com, themis.hupu.com

```

## 10:32 · 对象删除+全局开关；失败

部署 ID：`dpl_6KDrCaAPNAGr1Y9awd28D8wRheJV`

### src/hupu-vip-card.plugin

UID：`5adc00733d18d4f7443a608aee0e021233486feb`

```ini
#!name=虎扑会员推广隐藏测试
#!date=2026-12-12 10:32
#!desc=第七轮：移除用户资料响应中的 vipInfo 与 redVipInfo 两个对象，测试客户端是否因此不创建会员卡片；不修改会员权益。
#!loon_version=3.5.4(1028)
[Argument]
hide_vip_card = switch,true,tag=隐藏个人中心会员推广（实验）
[Rewrite]
response if ${hide_vip_card} == true && ${url} ~= /^https:\/\/themis\.hupu\.com\/ab(?:\?|$)/i then response.json.jq("if (.CLIENT.content|type)==\"array\" then .CLIENT.content |= map(if .k==\"vipswitch_ios\" or .k==\"vipswitch_v38\" then .v=\"0\" else . end) else . end")
response if ${hide_vip_card} == true && ${url} ~= /^https:\/\/games\.mobileapi\.hupu\.com\/\d+\/[\d.]+\/bplapi\/user\/v1\/more(?:\?|$)/i then response.json.jq("if (.result|type)==\"object\" then .result |= del(.vipInfo, .redVipInfo) else . end")
[MITM]
hostname = games.mobileapi.hupu.com, themis.hupu.com

```
