# 第二十六阶段：JSON/jq 变换语义、内容契约与系统级回归

[START](START.md) 固定于 59be0017454d70174d2993dc93e5515d77990f1e。全部是自有合成实验及只读历史资料，不操作账号、购买、会员、私人会话；正式插件、MitM、Vercel 及用户设置均不改。

## 核心组件与适用边界
- `guarded-display.js`：可复用严格 JSON 偏移扫描，不用 Number 解释保留的数值。仅可信同 realm 声明合同、显式开关、两个不同正向证据路径、至少一个保护路径明确 Boolean false，才删除指定嵌套数组中的对象。空/没有命中/全清保护/未知结构不修改。保留每个非目标值原始 lexeme、序列和数组外字节；检测重复**解码后**键、保留键、无效语法、字节/深度/节点/数组界限。最大512KiB，不是万能广告判断或正式脚本。合法 UTF-8 原始体；不假设任意 Unicode 序列可跨引擎。
- [狭义 jq 与 JS](DISPLAY-FILTER.md)：固定自创两类合成展示数据表达式，严格预检只允许有限安全整数和 Unicode、单 JSON、无重复键；变更后结构等价而非字节等价。保留原始体才能安全回退。没有生产/第三方 jq 被执行。位置裁切与删除不同顺序可产生反例；按 kind 单条件会误删。
- `system-lab.cjs`：本地完整合成 wire 身份/gzip → 版本 SHA 核对（固定实验清单，不是签名或手机加载）→ P17 设置快照/旧版迁移、P18 strict flags → P25 固定语义轨迹判定唯一 Script/阻挡冲突 → P19严格解码 → P16 合成 HAR 投影 → P13 response gate → 本轮 guarded 编辑+旧 P13 独立 lexeme 扫描复核。两个模块顺序独立，多步任一步缺形状、全清、异常或不一致时撤销整个输出；禁用模块跳过。返回实际 Node gzip/identity wire bytes，**不修改 HTTP headers**，不发网络。P20 once/deadline/generation 包裹异步，P24 sandbox 证据不冒充生产。
- `system-filter.jq` + `system-jq.test.cjs`：重新自写可审查的条件式两层 jq，保护所有 false、错误返回原 value、禁止全清，分开预检和结构对照，绝不使用 jq 输出替代原字节 no-op。
- 系统级测试调用 P14 toy writer、P16 归档回归、P20 模型关联、P21完整 NDJSON frame 后按 media 分离、P22结构差分、P23最小反例及因果、P24证据；和 P13–26 既有组件协作，不宣称支持真实流式 Loon 或自动修复。
- [十正式配置静态审计](FORMAL-JQ-SURVEY.md) 203个 response jq，另25条 Rewrite 分类；未执行任何实际正式/第三方表达式。既往微博、虎扑、直播吧、小黑盒、游民星空、IT之家真实展示回放统计为历史证据，非本轮实包。P16 自有、先审源码的7个已知合成回归重跑，不计陌生盲测。

## 离线验证
| 独立层 | 实际结果 |
|---|---:|
| Node/V8与Linux JavaScriptCoreGTK 同一新 guard | 各25/25组（含128确定性属性案例），结果逐字一致 |
| jq CLI/Node 自有狭义结构对照 | 7/7开发组；256文档 × 4开关 = 1024交叉对照 |
| 新 Guard/CLI/系统同步及异步独立盲测 | 30/30（Guard原7+新3、CLI7、系统同步7、异步原4+新2） |
| 系统级组合、生命周期、历史诊断、回退 | 17/17组 |
| 系统级交叉 jq/Node 同一结构 | 140/140，对5不安全数值/重复键/畸形样本在 CLI 前拒绝 |
| 系统级随机固定seed 256文档×4 flags | 1024个场景；876已知目标全部删除、10032保护或禁用记录全部保留，零漏删、零误删、零结构错配（模型非总体真实广告率） |
| 已知 P16自有隔离候选旧夹具复跑 | 7/7，非独立新盲测 |
| 实际大体压力 | 160轮，197514字节解码体，零失配 |
| 本轮新真实HAR／iPhone Loon原生 | 0／0；没有重新读取私人原始抓包 |

核心测试脚本、独立夹具和原始日志均与源相邻；两处真正盲测失败后复验修正（见 FAILURES）。jq self-report jq-1.7（build path jq-1.7.1），Node v24.24.0，Linux x86_64。Loon版本基线1028不动，1033测试版分别记录。没有将有限测试等同所有输入、所有 jq 或生产语义。

## 性能
- 狭义对照166209字节、160轮各：warm JS含预检 p50/p95/p99=5.157/9.060/14.783ms，进程峰RSS63828KiB；cold jq子进程不含预检12.608/20.031/31.867ms，子进程峰10240KiB。计量范围不同，不能推导哪个Loon引擎更快。
- 实际系统级小体1024次耗时见 system.log，p95约0.383ms，模型。197514字节完整体 benchmark：identity p50/p95/p99=19.604/53.871/73.641ms，gzip=17.634/53.787/65.840ms，进程生命周期累计峰RSS133340/224400KiB；gzip压缩体7197字节。双扫描校验成本偏高，不能据此认定可投产或内存泄漏；实际 iPhone 限额、最大尺寸、并发及真实耗时仍需专门对照。优先精细原生规则；保留原始片段的 overhead 由安全目标承担，勿以 JSON.stringify 换取较快但不保真的结果。

## 复跑
```sh
cd development/loon-practice/phase-26
printf 'JSON.stringify(guardedDisplayFixture)\n' > /tmp/p26-result.js
node ../phase-18/node-run.cjs guarded-display.js guarded-display.fixture.js /tmp/p26-result.js
python3 ../phase-18/jsc-run.py guarded-display.js guarded-display.fixture.js /tmp/p26-result.js
node --test display-filter.test.cjs
node guarded-display.blind.cjs ./guarded-display.js
node guarded-display-fresh.blind.cjs ./guarded-display.js
node display-filter.blind.cjs ./display-filter.cjs ./display-filter.jq
node system-lab.blind.cjs ./system-lab.cjs
node --unhandled-rejections=strict system-async.blind.cjs ./system-lab.cjs
node system-options-fresh.blind.cjs ./system-lab.cjs
node system-lab.test.cjs
node system-jq.test.cjs
node system-bench.cjs
node --test ../phase-16/live-display/candidate.test.cjs
```
固定本轮系统依赖内容 SHA-256 manifest 418abd3304b7d1117d5c5ac9e2c595a8970bc71c1fb371ff13c43c74b6def782；实际读取仓库既有模块和本轮源码的内容计算。测试 fixture helper 提供只读本机 digest，不是信任根，变更源重新评审基线；没有加载手机证据。不可把实验组件接入正式配置。旧正式文件原样，不需安装实验、清缓存或重装，回滚仅撤下隔离实验即可。

P24 4个 JS 无 v 参数/微博个人页预期源码 pin 缺失；P25 3未知语法及235正则有限证明覆盖0；虎扑白屏/点击、直播吧等旧真机待办全保留。每日官方追踪 active 已确认。下一阶段[HTTP 信封与实际本地链路](../phase-27/START.md)，提升系统集成测试质量。
