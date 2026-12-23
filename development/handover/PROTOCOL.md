# 多 AI 任务交接协议（V1.0）

这是一套**合作式** Git 任务协调机制：任何 AI 都可以运行它，不依赖账号、会话、平台私有状态或后台服务。它不代表访问控制，不能阻止绕过协议的开发者、强推或直接编辑。协作人统一使用原仓库默认共享分支、保留非强推和最小范围要求。开发者标识是可读标签，不是认证身份。

## 环境及入口

Python >=3.9（标准库），Git；从干净仓库根目录执行。工具不执行 Git push、部署、订阅更新、GitHub Actions 或费用操作，也不处理账号密钥。普通 Git 写入由已配置合法权限的开发环境负责。

```sh
python3 development/handover/handover.py status
python3 -B -m unittest discover -s development/handover -p 'test_handover.py' -v
```

Windows 环境若 python3 不存在，使用 `py -3`。默认 `--remote origin --branch main`；非默认分支名称可用全局参数覆盖，但所有开发者必须选择同一个共享协调分支，不得在不同分支各自虚构占用记录。

## 1. 接手和发布占用

先读仓库 START-HERE、AGENTS、PROJECT-STATE、PLUGIN-REGISTRY、HANDOVER、相关历史档案。同步到最新共享分支（先保存本地工作，不覆盖已有成果）：

```sh
git fetch origin main
git merge --ff-only origin/main
python3 development/handover/handover.py status
python3 development/handover/handover.py claim --task weibo-example-001 --owner ai-a --plugin weibo --goal "分析并开发新的测试净化模块" --resource "<测试插件文件路径>" --resource "<候选 JS 路径>" --resource "<测试工具或报告路径>"
```

上例路径是占位符：从插件档案确认真实路径，并将所有预计修改的**共享文件**也用独立 `--resource` 声明。路径为仓库相对路径且用目录组件边界匹配，可覆盖目录子树；只声明必要范围，不得用过宽目录妨碍独立任务。任务 ID 全局唯一；plugin 必须统一用登记册 ID，不能靠另起别名避开占用。

工具检查实时远端 main SHA 与本地 HEAD 相等、工作区干净、同插件/共享相交路径没有活跃或待交接记录。成功只写本地任务 JSON，并不代表远端已占用。此时先检查该文件（不含私人信息或秘密）：

```sh
git add development/handover/tasks/weibo-example-001.json
git diff --cached
git commit -m "Reserve weibo-example-001"
git push origin main
python3 development/handover/handover.py confirm --task weibo-example-001 --owner ai-a
```

只有正常非强推成功且 confirm 实时检查通过，才开始开发。两人同时准备占用时，只允许最先到达的正常快进提交；后到者不能重试强推或绕过。先保留本地分支/补丁，读取已更新远端记录，再决定接手或换任务。remote 在 check 后仍可能变化，因此正常 Git push 是最终比较与提交门槛。网络不可用时停止在线占用声称，改只读补丁路径。

## 2. 开发期间和保存

遵循 WORKFLOW、RELEASE-AND-ROLLBACK；任何真机未验证结果必须标明。HAR 全部脱敏，只存测试必要内容。每个重要阶段将已完成源码、测试报告和状态一次性提交，不要求每个微小操作提交：

```sh
python3 development/handover/handover.py checkpoint --task weibo-example-001 --owner ai-a --completed "已修复候选整块模块，正式不变" --tests "记录真实执行命令及结果路径" --risks "真机待核" --next "继续业务保护回归"
git add <实际声明范围内的修改文件> development/handover/tasks/weibo-example-001.json
git diff --cached
git commit -m "Save weibo-example-001 checkpoint"
git push origin main
```

不能提交未脱敏 HAR、任意账号数据、密钥、Cookie、MITM 私钥等。工具只做路径/状态检查，不替代秘密审计、许可证审查或回归测试。若状态未更新到远端或推送失败，不声称移交成功。命令要求最新 SHA；不同插件合法独立进展导致主分支移动时，先保存本地改动并正常合并/重基到远端，再执行。出现冲突必须检查具体变更，不能覆盖其他开发者成果或擅自改变任务所有者。任务记录禁止手工变更来抢占，需要对方保存交接或用户明确协调。

重大高风险实验可用独立候选分支，且先在共享协调分支发布占用；仅候选分支开发。主共享分支需保存指向候选分支的固定 SHA 和当前结果，接手前验证分支可取；不得把仅分支本地状态算已交接。该 CLI 不自动合并分支。

## 3. A → B → A

A 完成阶段后执行 `handoff`（参数与 checkpoint 相同），提交本阶段源文件、测试记录和任务 JSON，正常推送。状态变为 ready，owner 清空，但该插件和共享资源依然保留给这个任务，不允许新任务抢占。B 拉取最新仓库，阅读项目档案、任务 JSON 的 goal/baseline/resources/completed/tests/risks/next/events：

```sh
python3 development/handover/handover.py resume --task weibo-example-001 --owner ai-b
git add development/handover/tasks/weibo-example-001.json
git commit -m "Resume weibo-example-001 as B"
git push origin main
python3 development/handover/handover.py confirm --task weibo-example-001 --owner ai-b
```

B 同样 checkpoint/handoff，A 再次拉取并按 resume 流程接回。任务 ID 保持不变，源码与档案累积保存。结束后 `complete --task ... --owner ... --completed ... --tests ... --risks ... --next ...` 并提交推送；只有完成且远端验证后才释放占用。状态 complete 不等于真机验收或正式发布，真机与正式发布单独记录；普通净化修复依最新用户长期授权直接正式，高风险仍需必要授权。

## 4. 无 GitHub 写权限：补丁流程

无写权限的 AI 从固定最新 SHA 克隆，先检查线上任务占用。未经授权不能在冲突插件上并行开发。没有可用在线占用时，先请有权维护者核实并协调任务占用；仅在明确独立范围内进行本地候选工作。使用隔离的本地分支、保存源码/脱敏测试/变更说明，生成可审阅的同基线补丁：

```sh
# 先在本地提交经审阅的改动，完整 SHA 为交接时取到的基线
python3 development/handover/handover.py patch --base <完整基线SHA> > handover.patch
```

补丁需要先检查文件包含范围、密钥、第三方许可证以及版权边界。另附基线 SHA、补丁 SHA-256、候选分支名、测试命令/结果和已知风险；通过用户批准的共享渠道交给具备权限的维护环境。接收者同步最新 GitHub；若基线已经移动先人工比较，再 `git apply --check`，仅检查成功且确认没有覆盖他人成果才正常应用，复跑测试并按现有批准流程提交。严禁盲目 force、重置正式分支或部署正式资源。Patch 仅包括已提交线性变化，dirty tree 和 merge range 拒绝；不要误把未提交文件算已交付。补丁不包含授权、发布操作或私人账号。

## 5. 实际本地验收

2026-12-23（北京），Python 3.12.16 / Git 2.56.1，12/12 本地测试通过（8.361s）。测试使用自动清理的临时 bare Git 仓库和分离目录，完全离线，无真实账号、GitHub 写入、Vercel 或 Loon 发布。

- A 首次提交源码和测试报告状态 → B 新工作区读取并继承，完成新源码与证据 → A 全新 clone 再接回；源码 A/B 两段、两次测试记录、风险、历史事件顺序全部保留，最终完成后释放。
- 同插件、共享路径前缀（包括大小写差异）、ready 占用、不同插件非冲突、并发普通 push（一个成功，另一个拒绝）实测。
- 拒绝过期 checkout、错误分支、未推送占用、错误 owner、工作区非声明路径、任务记录篡改、路径穿越及 .git 访问。
- 不具备远端写权限模式：本地提交、生成补丁、另一 clone `git apply --check` 与应用，远端原 SHA 未改变；dirty tree 补丁拒绝。

这是独立工作区**流程模拟**，不是真实 Claude/Gemini 实测，不替代真实陌生 HAR、插件业务、iPhone 真机、实际 GitHub 授权验证。Git 自身权限与可信协作规则仍是最终约束。

## 最新发布流程（2026-12-23 13:46）
2026-12-23 13:46 北京用户最新指示：今后普通、方向明确、可回滚的净化修复，完成离线回归、实包可用证据、正常业务保护、独立开关和旧版备份后，直接更新原正式订阅；不要求用户添加测试订阅或事前真机验收，不重复询问普通发布授权。真机仍未验证时如实标注，反馈异常按单插件恢复上一版。重大重构、高风险、缺证或不可安全回滚的修改仍内部隔离验证，必要时另经用户确认；不盲目发布、不绕过平台授权。正式订阅地址不变、非目标文件及依赖不变。此政策覆盖此前 V1.0 强制真机验收和逐次转正批准的普通发布条款；训练、安全、互斥、其他项目及历史报告不变。
