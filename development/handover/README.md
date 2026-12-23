# 协作任务工具（Python ≥3.9，Git）
```sh
python3 development/handover/handover.py status
python3 development/handover/handover.py claim --task hupu-example --owner ai-a --plugin hupu --goal "修复已明确需求" --resource hupu.plugin --resource development/plugins/hupu.md
# claim只写本地标记；确认基线与范围，提交标记、正常非强推推送，成功前不动源码。
git add development/handover/tasks/hupu-example.json
git commit -m "[skip ci] reserve hupu-example"
git push origin main
python3 development/handover/handover.py confirm --task hupu-example --owner ai-a
# 开发、测试，与阶段快照一起写日志；下一次改动前检查远端基线。
python3 development/handover/handover.py checkpoint --task hupu-example --owner ai-a --completed "完成某项" --tests "实际命令/结果" --risks "未验收范围" --next "下一步"
# 原子提交源码、报告和标记，正常push后再进行handoff
python3 development/handover/handover.py handoff --task hupu-example --owner ai-a --completed "交接版本" --tests "回归" --risks "风险" --next "待续"
# 提交handoff并正常push后，B先fetch合入最新再resume
python3 development/handover/handover.py resume --task hupu-example --owner ai-b
# 提交/push标记，再confirm，才进入B开发
python3 development/handover/handover.py confirm --task hupu-example --owner ai-b
# 实际完成后：
python3 development/handover/handover.py complete --task hupu-example --owner ai-b --completed "结果" --tests "证据" --risks "未真机" --next "无代码工作；等用户真机"
# 同步完整成果/记录；禁止强推。
python3 -B -m unittest discover -s development/handover -p 'test_handover.py' -v
```
示例只是通用流程，不为V1.0实际创建hupu任务。共享资源路径须纳入resource；如多个任务需要变更公共索引，先各自保存目标插件，再由唯一写者协调公共文件。
工具从不主动推送、部署或获取密钥。授权不足用本地Git提交后 `python3 development/handover/handover.py patch --base <full-sha> > change.patch`，授权者审查/检查补丁。任务标记不会凭超时自动释放。正常非强推竞争才能防止同时获得锁；不会阻止不遵守协议的第三方，也不负责平台授权。
