# P26｜十个正式配置 jq 内容契约审计（静态）

阶段计划固定在 59be0017454d70174d2993dc93e5515d77990f1e；正式配置按 P25 冻结目录记录的十份 Git blob 读取。逐行标注 203 条 response.json.jq，其他 25 条 Rewrite，包括 mock、拒绝、头、正文正则和旧式语法，不能混入 JSON 变换实现；印象笔记无 jq，保持二进制正文实验之外。没有执行正式 jq、任意配置正则或未审第三方脚本。本报告不是新回放或真机。

| 配置 | jq 行 | 代表边界（源文件行号） |
|---|---:|---|
| 微博 | 13 | L51–52 推荐首页有两条同路过滤；同路并不证明可互换。保留普通帖子、长 ID、翻页和标签；L61 回复与 L62 详情不合一。 |
| 虎扑 | 47 | L63 首页 AI 展示保护正常卡；L64–66 保留专区默认栏目/栏顺序、避免清空；L75–76 是 mock 非 jq，旧 L125 导航请求不可混入响应数据模型。白屏与点击仍无配对因果。 |
| 直播吧 | 95 | L107 直播语义过滤与 L119 正文正则同类路由，但机制和匹配范围不同，L119 不计 jq；正常直播顺序、评论/新闻正文、分页、缩图保留，L214 另一路 JS。 |
| 小黑盒 | 19 | L38/39/40/45 涉及字符串内嵌 JSON，有的另用原字符串保留；须检查 no-op 原文、异常原样、根字段、正常卡、复合顺序。 |
| 游民星空 | 4 | L29/30/34 等是 JSON；L28 是请求编码头、L38/39 是 JS，不能用 CLI jq 代替整个链。保护正常标题、正文、作者、图像、评论。 |
| IT之家 | 5 | L17–20 同路四个选择动作；广告、红包、置顶、轮播是独立分类/开关，不为追求等价误删正常置顶或轮播。L23 旧式 reject-200 不计 jq。 |
| 哔哩哔哩漫画 | 14 | L33–46 只静态盘点；展示过滤不能推导阅读权限、付费或会员语义。请求终止不进入本审计。 |
| 倒数日 | 5 | L11/L13 根常量，L12 map_values，保护类型及事件/提醒/同步范围，未知响应保持。 |
| 向日葵 | 1 | L10 改整块对象；无法据此认定未见字段都是促销，保护正常通知/远控。 |
| 印象笔记 | 0 | L15 二进制 JS；不据 JSON/JQ 实验推断协议或同步。 |

词法重叠标签：map 136、select 130、更新赋值 142、direct-assignment 字面线索 87、type 词 187、try/catch 线索 17、嵌套 JSON 4、jq regex 7、根常量输出 2。不是互斥分类，也不是类型/错误 guard 已证明。完整定位见行索引；以下停止线适用整个矩阵。

## 独立对照口径

[Loon Rewrite v2 JSON](https://nsloon.app/docs/Rewrite/rewrite_v2/#json) 明确 JSON Action 只在 body 为有效 JSON 时生效，内联 jq 与资源文件分开；并未指定与本地 jq CLI 完全相同的版本、编译特性、字节再序列化、数字/重复键或过滤结果异常策略。[jq 1.7 手册](https://jqlang.org/manual/v1.7/) 说明 jq 有值流、try/catch、缺值与 false/null 的 // 回退、= 与 |= 的差别，数字算术可能强制转换到双精度，未变字面值行为仍须按实际 CLI 构建核对；不能等同 Loon。不能用 JS parse/stringify 冒充字面保真。先严格拒绝非法/重复/超限 JSON；按源字节保留非目标片段；任何未知类型、合法但不属模型、0/多输出、歧义规则执行，不打印数据，保留原体。合成证据按类型/顺序/结果数/保护字段与字节分别评估。多条件下不能宣称动作交换或默认幂等，需生成反例；protected、unknown、null、absent、false 各自保留，不以词法 type-mention 当覆盖。

## 已有历史展示证据（不计新 P26 回放）

- [微博 P3](https://github.com/zjsunsun1-eng/loon-/blob/59be0017454d70174d2993dc93e5515d77990f1e/development/loon-practice/phase-3/README.md)：3 份历史 HAR、10 原始响应×64=640 等价，是推荐首页既有行动语义，不是按字节或真实分类准确率。[P4](https://github.com/zjsunsun1-eng/loon-/blob/59be0017454d70174d2993dc93e5515d77990f1e/development/loon-practice/phase-4/REPLAY_RESULTS.json) 评论 7原始+5捕获×16=192 组不回归但目标真实正例 0。图片广告 V3→V4 [独立历史](https://github.com/zjsunsun1-eng/loon-/blob/59be0017454d70174d2993dc93e5515d77990f1e/development/plugins/weibo-detail-ad.md) 同路结构分支；不能套用到当前所有图片或评论。
- [虎扑/直播吧 P5](https://github.com/zjsunsun1-eng/loon-/blob/59be0017454d70174d2993dc93e5515d77990f1e/development/loon-practice/phase-5/RESULTS.json)：4 HAR、813 交换只取 6 原始+4捕获；湿区 3 原始默认原样不解释关抓包黑屏；直播原始 eligible 3×4=12，通过 A/B 不代表真机。 [直播 P16](https://github.com/zjsunsun1-eng/loon-/blob/59be0017454d70174d2993dc93e5515d77990f1e/development/loon-practice/phase-16/README.md) 争议球迷群移除不通过，AI-only 后续 16/16 回归且留 19 条去重保护。
- [小黑盒 P6](https://github.com/zjsunsun1-eng/loon-/blob/59be0017454d70174d2993dc93e5515d77990f1e/development/loon-practice/phase-6/README.md)：HAR1327 2 文章+1 预载原始，64 组语义等价，10 段无目标内嵌正文原字符串；不证实普通首页广告。
- [游民星空 P7](https://github.com/zjsunsun1-eng/loon-/blob/59be0017454d70174d2993dc93e5515d77990f1e/development/loon-practice/phase-7/README.md)：25 列表＋38 文章原始、1,416 组字符串一致是入口 JS 护栏对照，详情原 jq 另核 6 响应（2原始+4捕获），不验证视频或同步。
- [IT之家 P8](https://github.com/zjsunsun1-eng/loon-/blob/59be0017454d70174d2993dc93e5515d77990f1e/development/loon-practice/phase-8/README.md)：6 授权旧 HAR；10 首页原始×32设置对照，正式全开删 53、保护候选删 35；9 置顶＋9 轮播是预期策略差，关两项后才 320 组等价。[P15](https://github.com/zjsunsun1-eng/loon-/blob/59be0017454d70174d2993dc93e5515d77990f1e/development/loon-practice/phase-15/README.md) 7 原始 IT之家/游民共保护 174 个原片段，是既往范围与版本下的字节对照。
- [P25](https://github.com/zjsunsun1-eng/loon-/blob/59be0017454d70174d2993dc93e5515d77990f1e/development/loon-practice/phase-25/README.md) 的 235 个实际解析正则无一个进入其可证明有限子集；不能用 jq 内容测试补证 URL 全域等价。保留 [P24](https://github.com/zjsunsun1-eng/loon-/blob/59be0017454d70174d2993dc93e5515d77990f1e/development/loon-practice/phase-24/README.md) 四个未带 v= JS 与微博个人页预期源路径/固定 ref 缺证。正式、用户、MitM、Vercel 与真机待办不改。
