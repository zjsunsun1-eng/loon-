# 全部 Loon 自研净化插件强制开发与发布门禁
生效：2027-01-02 北京时间。适用于现有和未来全部自研净化插件，Dot / Codex / Gemini / Claude / 本地开发者共用。此条覆盖旧例中允许仅凭截图、合成样本、猜测字段或缺证正式上线的路线。现有订阅不进行无意义重审；从下一次修复逐步落实。不得扩大无关项目或改变已有正式订阅。

## 1. 模块优先
先从完整原始 HAR 定位独立广告接口、完整模块/容器及真实固定类型；整块删除是默认，不能逐广告品牌、正文关键词、猜测标签/字段/类型编号。拿不到完整原体、原始和已改写无法区分、目标没有实证，停止正式修改及发布。只有实证无法独立识别模块时才允许字段级过滤，记录为什么无法独立识别、实际字段值/类型来源、保护策略。正常业务和已有成功功能保留，用户授权的激进净化不等于随意猜字段。涉及身份、支付、权限不扩大。

## 2. 强制执行入口
每次开始先从 GitHub main 读取 START-HERE / AGENTS / development/AGENTS / WORKFLOW / RELEASE-AND-ROLLBACK / HANDOFF / PROGRESS / 目标插件档案，核对当时最新正式源码、订阅、依赖及锁。实际原始 HAR 由用户私有 Drive/抓包助手获取；完整文件本地解析，不用索引代替。只在私有工作区保留原始 HAR、逐条响应、私有期望结果、清单；公开 GitHub 只留脱敏路由、容器结构、计数、哈希及结论。

开工前建立本地任务清单（参考 manifest.sample.json；不是可发布证据），运行：
```sh
python3 development/release-gate/preflight.py task.json --root PRIVATE_TASK --docs CURRENT_MAIN_CHECKOUT --out PRIVATE_TASK/preflight.json
```
需要真实捕获时间、确定的完整文件 SHA256、当前 main 固定提交、目标档案路径。随后按结构制作最小候选，逐条编制独立预期：指定准确原始 HAR 文件、真实 entry、host/path/method/status、模块对象的 JSON Pointer、实际对象 SHA256、结构证据、整块删除范围和保护样本；不得用候选输出作为预期。字段例外必须给出无法模块化的原因。完整 HAR 路由仅输出不含查询参数的 host/path，不得公开原体。

发布前必须运行：
```sh
python3 development/release-gate/gate.py PRIVATE_TASK/task.json --root PRIVATE_TASK --out PRIVATE_TASK/release-plan.json
```
退出码非零、没有新 PASS、没有真实正例及真实保护业务/负例、候选/原体/正式基线变化、任何变更规则未覆盖时一律阻断；旧 PASS 自动删除。实际 jq 从候选 plugin 规则行提取并执行，由独立结构操作生成预期、比较完整响应、检查幂等、锁定独立开关和已有默认值。原始捕获与已改写必须明确区分：使用 _loonOriginal，或明确 modifiedResponse=false。不得用模拟/截图冒充该门槛。此版本的规则执行适配器支持已证实的原生单开关响应 JSON jq；对于尚未实现的 JS、二进制、原生复杂规则/多开关表达式，程序明确拒绝发布。后续按实际插件建立相应真实响应执行适配器，增加对应回归并合入门禁后再发布；绝不通过手填 PASS 或跳过测试解决。独立去除旧规则同样须有适配器真实证明。合成用例只测试门禁本身，不能用于正式业务验收。

## 3. 正式发布
Vercel 生产只准通过 connector-publish.js 的 guardedPublish；默认 dry-run，execute=true 仍重新执行门禁、检查当前 GitHub main、正式 READY 部署 ID、完整非目标资源清单及候选实际字节，然后只上传计划目标、重新查基线、创建生产部署。禁止直接用工具 create_deployment、CLI、复用历史 PASS 或自制绕行入口。历史 GitHub Raw 承载的正式源也必须通过同一验证与 connector-source.js 的 guardedSource（guarded-source.py 为本地验证入口），在 CAS 前重新核对当前 main 和实际提交文件与授权计划相同；原订阅不改。新插件的正式订阅或项目须采用同一门禁（新的独立订阅/项目边界需另设真实基线，不自动触碰别人项目）。无证不发，合格后默认直接更新原正式订阅地址，不重复向用户询问。回滚仅恢复上一已知稳定版本，留存依据，不当新修复发布。

发布后须核对实际 READY、原正式 URL HTTP/正文/依赖、非目标资产未变，记录 GitHub 提交、部署 ID、回滚点及脱敏回放汇总。明确：真实 HAR 回放通过 ≠ iPhone 真机已验证。真机 pending 不阻止证据完备的普通发布，known failed 则阻止。同样，部署请求不等于上线。

强制门禁是代码执行路径，不是第三方平台访问权限撤销；Vercel/GitHub 本身的已有管理员权限仍可手工绕过。禁止绕过；不为了建门禁改线上防护、令牌、Git 关联、现有规则，不触发额外 Actions/部署。只有所有发布方使用此入口才具备技术阻断；不宣称平台已经禁止所有手工管理员操作。用户的明确发布授权不覆盖本门槛。后续更换执行平台或新建适配器必须运行门禁测试。

## 4. 自测
`python3 development/release-gate/test_gate.py`，本地运行，不消耗 GitHub Actions，不部署。发布工具本身的合成通路验证与真实 HAR 回放分别出具记录；缺失适配器的业务一律保持候选或待证。
