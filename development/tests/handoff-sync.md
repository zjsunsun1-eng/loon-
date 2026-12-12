# Loon 跨聊天即时交接测试

创建时间（北京时间）：2026-12-12 12:13:19
交接校验码：HANDOFF-MXJWGFY5-Q7M
当前模拟版本：第一版
状态：等待第二版（仅档案模拟，不部署、不安装、无真实抓包）

## 第一版模拟源码（仅离线测试，example.invalid 为保留域名）

```ini
#!name=交接测试
[Argument]
hide_banner = switch,true,tag=隐藏横幅
[Rewrite]
response if ${hide_banner} == true && ${url} ~= /^https:\/\/example\.invalid\/feed$/ then response.json.jq("if (.data|type)==\"object\" and (.data.banner|type)==\"array\" then .data.banner=[] else . end")
[MITM]
hostname = example.invalid
```

## 模拟真机反馈（人为构造，非真实测试）
横幅已隐藏，正常资讯保留；推荐卡片仍存在。第二版拟保留第一版横幅规则，另加默认关闭的 hide_recommend 开关，对同一模拟接口 data.recommend 数组精准清空，异常结构原样放行。只在新聊天中给出第二版候选源码、校验码及继承说明；除非用户另行要求，不写入第二版，不发布任何部署，也不要修改正式插件。

## 交接检验
新聊天需要直接读取本文件，返回校验码、准确的第一版状态、第二版候选源码和模拟反馈。没有本文件证据时不得猜测。读取成功与否仅证明本次交接，不保证以后每次都自动触发。
