# Phase25｜冻结正式规则与代理语义边界

冻结源：99e90362d5b67292839f92bb777ee7a785c3f196。逐物理行读取十份配置，识别 section、动作头和词法线索，详见配套行号 JSON。不执行任何仓库正则、jq、JS 或网络流量。总计参数 216、Rewrite 228、Script 8、Rule 5；Rewrite 227 行 v2 形态 + 1 行旧式；Script 7 行 v2 Response + 1 行旧式 Request。静态风险不是运行失败或真实性能。

| 源码 | 参数 | Rewrite | Script | Rule | 静态要点 |
|---|---:|---:|---:|---:|---|
| [虎扑](https://github.com/zjsunsun1-eng/loon-/blob/99e90362d5b67292839f92bb777ee7a785c3f196/hupu.plugin) | 40 | 49 | 1 | 0 | L64–66 否定前瞻及独立专区；L75–76 全局开关 true/false 两个 body mock，L92 另有 pid 条件。L125 旧式 Request Script，不自动转换；白屏点击不定因。 |
| [直播吧](https://github.com/zjsunsun1-eng/loon-/blob/99e90362d5b67292839f92bb777ee7a785c3f196/zhibo8.plugin) | 92 | 102 | 1 | 2 | L107/L119 同类文字直播但 jq/body regex 各自范围。L119 前瞻和全体正文扫描为待验证性能/边界提示。L144 请求终止，L214 小图属其他路由。 |
| [IT之家](https://github.com/zjsunsun1-eng/loon-/blob/99e90362d5b67292839f92bb777ee7a785c3f196/ithome.plugin) | 5 | 6 | 0 | 0 | L17–20 四项同一路径 jq，保留顺序及独立开关。L23 旧式 reject-200，不当成新版 reject_array/dict 或假定状态头体完全一致。 |
| [印象笔记](https://github.com/zjsunsun1-eng/loon-/blob/99e90362d5b67292839f92bb777ee7a785c3f196/yinxiang.plugin) | 2 | 0 | 1 | 0 | L15 唯一二进制 Response Script，POST+200+URL+typed switches。不得误当 jq、推断二进制 schema 或泛化到同步。 |
| [小黑盒](https://github.com/zjsunsun1-eng/loon-/blob/99e90362d5b67292839f92bb777ee7a785c3f196/heybox.plugin) | 23 | 19 | 1 | 0 | L38–41 同路多条正文 jq，部分解析内嵌 JSON；重复解析/重序列化待测，不能声明规则可交换。L63 商店脚本另路。 |
| [倒数日](https://github.com/zjsunsun1-eng/loon-/blob/99e90362d5b67292839f92bb777ee7a785c3f196/daysmatter.plugin) | 0 | 5 | 0 | 0 | L9–13 五条 jq；L11/L13 输出常量、L12 改全体值。保留输出类型，不能用通用删除槽位替代；未读点因果未知。 |
| [微博](https://github.com/zjsunsun1-eng/loon-/blob/99e90362d5b67292839f92bb777ee7a785c3f196/development/snapshots/2026-12-22/weibo-cleanup-0827/current/weibo-profile-compat.plugin) | 19 | 13 | 2 | 0 | L47–48 两个带 v= 的响应脚本；L51–52 同路 feed jq，L61 回复与 L62 详情异路。静态同域不能证明实机冲突或版本装载。 |
| [游民星空](https://github.com/zjsunsun1-eng/loon-/blob/99e90362d5b67292839f92bb777ee7a785c3f196/gamersky.plugin) | 11 | 9 | 2 | 3 | L28 请求头与 L38 列表响应脚本同 URL、不同阶段，非正文互斥；L31–33/35 合成终止需保留状态、体形状和范围。 |
| [向日葵](https://github.com/zjsunsun1-eng/loon-/blob/99e90362d5b67292839f92bb777ee7a785c3f196/sunlogin.plugin) | 0 | 1 | 0 | 0 | L10 单响应 jq 改整块对象；未知字段是否全为推广未被证明，不能泛化改写；混合通知与远程控制必须保留。 |
| [哔哩哔哩漫画](https://github.com/zjsunsun1-eng/loon-/blob/99e90362d5b67292839f92bb777ee7a785c3f196/manga.plugin) | 24 | 24 | 0 | 0 | L33–46 主要 UI 槽位 jq；L47–56 十条独立请求终止，版本槽位与方法/响应语义须保留。不研究或转换受保护业务。独立生产域、横幅候选分开。 |

## 官方来源与转换停止线

- [Loon Rewrite v2](https://nsloon.app/docs/Rewrite/rewrite_v2/) 从 3.5.1(978)；[Script v2](https://nsloon.app/docs/Script/script_v2/) 从 3.5.1(983)。条件捕获 as name 只作用当前 Rewrite，所有成功路径必须提供被动作引用的捕获；可选组无值时跳过动作。条件捕获名称与 Action 自己的 $0/$1 分开。 [旧 Rewrite](https://nsloon.app/docs/Rewrite/) 与 [旧 Script](https://nsloon.app/docs/Script/) 独立语义。
- [Loon Script](https://nsloon.app/docs/Script/script_v2/)：HTTP 首个完整匹配；Response URL guard 是必要条件；请求条件可见请求 Rewrite 之后字段，响应最终看原始 status/header；正文 Rewrite 可禁用同阶段 Script，改请求头不因此禁用。不能将静态命中视为 App UI 实测。
- [Loon Plugin Argument](https://nsloon.app/docs/Plugin/)：switch Boolean；input/select 默认 String，显式 type=number 才具有数值语义，select 首项默认。区分 false、缺失、字符串和默认值；不擅自改变已保存设置。对象参数与旧式版本不是无条件兼容。
- [Surge Rewrite](https://manual.nssurge.com/http/url-rewrite.html) / [Map Local](https://manual.nssurge.com/http/map-local.html) / [Response Script](https://manual.nssurge.com/scripting/http-response.html)：首个启用且匹配 pattern 的响应脚本；requires-body 缓冲整个解压响应，max-size 超限放行。不要移植 Loon 的条件/option 字面量或假定错误处理相同。
- [Quantumult X 官方配置](https://github.com/crossutility/Quantumult-X/blob/master/sample.conf)：url/url-and-header、script-response-body、jsonjq、echo-response 属其自身格式，空体行为、头长编码及上下文按 QX 规则处理；不套 Loon Argument。
- [第三方静态知识库](https://github.com/zjsunsun1-eng/loon-/blob/99e90362d5b67292839f92bb777ee7a785c3f196/development/third-party-research/phase-1/KNOWLEDGE_BASE.md) 只借分责、明确参数、unknown 透传。跨工具仅为同一有限展示语义建立成对正反例；未知 flags、前瞻、捕获、远程脚本、jq 动作、mock/拒绝或阶段排序不自动重写、不拓宽 guard 或 MitM。有限域反例能推翻等价，有限域通过不能证明通用等价。
- [App Store](https://apps.apple.com/us/app/loon/id1373567447) 现显示 3.5.4 不示 Build；[官方测试公告](https://t.me/LoonNews/2104) 3.5.5(1033) 仍单列，开发基线 3.5.4(1028)。无 iPhone 升级或产品修改。

## 版本遗留

[Phase24](https://github.com/zjsunsun1-eng/loon-/blob/99e90362d5b67292839f92bb777ee7a785c3f196/development/loon-practice/phase-24/README.md) 的四个正式 JS URL 未带 v=：游民星空、小黑盒、印象笔记、直播吧。微博个人页预期源码路径/固定 ref 仍未独立确立；这些与设备缓存因果不是一回事，不补参数、不要求重装。新增真实 HAR=0、真机=0。
