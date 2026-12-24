# 虎扑热启动实验版 0.2.1-warm-test
本次用户13:42明确要求独立测试，不改正式版。正式基线 main c78148ccd7a3311eeb56bfa1d845b74fd5a09bf5，hupu.plugin blob 8b6294934d9b09843237c22a8745596752fe2760。菜鸟V6不动，不替换正式订阅，不部署。

唯一实验变量：原有global_ad_mock=true时，新增默认开关 splash_envelope_test 与 splash_fast 均为true，精确 HTTPS POST getOther/v3 pid=999（不匹配重复pid/非999）使用当前正式版 global=false/splash_fast=true 的既有候选空JSON结构 ad_code=1、request_id、stage_timestamp_map。不是新确认的上游协议，不宣称能消除闪白。其他请求仍使用旧全局Mock；关闭新增开关或splash_fast时完全回到原全局Mock，旧global=false路径原样。未改请求正文、Content-Type、MitM、湿乎乎、其他开关和脚本。

离线实际13份 HAR（其中1176/1177为其他APP负控）966条，22个精确开屏、944其余；14个合成边界，全部8种开关组合的实际条件解析，15680项断言通过。50条其他复写、42旧开关、Script和MITM字节级不变。[证据](evidence.json)。Python是条件/响应选择回放，不是实际Loon运行，也不证明应用白屏已解决；无原生未改写包可确认。

安装实验版后保持正式版已收藏但暂时停用，避免两套插件同URL竞争；其他插件和菜鸟正常开启。实验失败可只关闭新增开关恢复旧行为，或停用实验、恢复正式版。真机观察多次后台返回，不同时启用两套完整虎扑规则。按用户反馈决定是否保留，未获通过不转正。

复现：将基线 hupu.plugin 保存为 formal.plugin，同目录放实验插件及test.py，传入用户授权的本地原始HAR文件列表运行 python3 test.py <HAR...>。不得上传原始HAR或认证信息。
