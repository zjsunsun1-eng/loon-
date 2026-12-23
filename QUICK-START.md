# 10分钟接手（可直接复制）
```sh
git clone https://github.com/zjsunsun1-eng/loon-.git
cd loon-
git fetch origin --prune
git status --short
git rev-parse HEAD
git rev-parse origin/main
```
已有工作区不重克隆，不丢弃他人的未提交修改。HEAD 落后则先检查本地工作、在安全分支合并最新状态，不能强推。
按 START-HERE 读取所需文件。普通维护先跑目标插件原有回归，再选独立反例；不要求重跑30阶段。
向 AI 发送：
> 请接管 https://github.com/zjsunsun1-eng/loon-/blob/main/START-HERE.md ，严格读取最新 GitHub main、统一规范、目标插件档案、当前协作任务和实际源码；继承已有技术及失败记录，按需执行工具，先验收、后按授权发布，阶段成果写回 GitHub 并读回核验，保留回滚。只做我本次指定的任务，不覆盖别的 AI 成果、不重复训练、不部署未批准内容。当前需求：____。
没有 GitHub 写权限时，遵循 WORKFLOW 的离线补丁交付，提供基线 SHA、具体文件、测试日志、未验证项，等待授权开发者正常接收。不要索取或共享任何账号密钥。
