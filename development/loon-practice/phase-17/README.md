# 第十七阶段：原生设置面板、配置快照与安全回滚

## 哪些能力属于 Loon

| 能力 | 证据与边界 |
|---|---|
| 原生控件 | [Plugin § Argument](https://nsloon.app/docs/Plugin/) 标明 Build 733 起支持。switch 默认值为布尔；input / select 默认类型 string，声明 type=number 才按数字处理；select 以第一项为默认。面板实验中的「展示 /」只是命名分组，不是原生子面板。 |
| 参数传递 | [Script v2](https://nsloon.app/docs/Script/script_v2/) 标明 3.5.1(983) 起，新语法下插件内对象参数保留布尔、数值、字符串；只在对象里用到的已声明缺值可为 null。字符串参数不会自动解析。主配置、普通远程脚本无插件参数作用域。 |
| 保存和更新 | 文档描述用户值优先于声明默认，绑定随配置加载/重载。没有从文档得到跨重启、插件改键、重装、跨设备迁移或原生面板自动导入导出的真机证据。缺值的动态 enable 可能回退为 true；总开关显式 false，脚本也严格检查 ===true。 |
| 脚本存储 | [Script API §5](https://nsloon.app/docs/Script/script_api/) 的 persistentStore 写入字符串、同步返回成功标志；不等同于原生 Argument，也没有多键事务承诺。remove 会清空脚本 API 保存的数据，不用于单插件回滚。实验不调用存储、配置修改或网络 API。 |

原生实验入口：[配置](settings-lab.plugin)、[脚本](settings-lab.js)。仅 Generic 手动启动，默认关、不带规则或 MitM；切换横幅/徽标的「继承/开启/关闭」、数量和诊断后，手动查看解析值。只有在真机本地同目录加载后才能验证脚本路径解析、保存、重载与整机重启行为，暂未尝试。Node VM 只验证传入参数后的行为，不执行 Loon 解析器。

## 可复用配置组件

- [设置核心](settings-core.cjs)：显式本地值（包括 false）＞调用方**已批准来源**且较新的完整远端配置＞声明默认。null 清除本地覆盖；远端只允许专用字段，缺项按完整快照语义退回本地／默认，勿当增量补丁。未知键、重复 JSON 键、未来版本和类型异常拒绝，不按字符串真假宽松转换。读取外部 JSON 字节走文本边界；不接收外部 JS Proxy。版本 1 为自造旧格式，不宣称兼容旧版 Loon 原生设置文件。
- [Node 文件快照与事务模型](settings-journal.cjs)：使用新的专用实验目录。read() 返回不可变状态、来源、远端水位和不透明 token；用该 token 调用 set / acceptPeer / importLocal / rollback。不要用数值 generation 当 CAS，也不要遇到冲突就无条件重试：先重新读取并核对意图。exportLocal 导出本地选项，importLocal 仅导入本地选项，不覆盖本机已采用的远端值和水位，也不把快照里的远端当授权。
- 回滚只允许上一个已知快照，远端高水位不降低；可读快照结构损坏时尝试有效备份，两份失效或水位不可用时停止。Node 文件 fsync/rename 不是 Loon 存储的同等保证，也不是跨文件、跨系统的全局事务。来源身份验证、联网拉取、跨设备共享、直接写 Loon 面板均未实现。不要把版本号当作来源身份；结构有效的篡改不一定能识别。此组件仅适用可控的单机 Linux Node 实验，禁止安装进正式插件。
- 选型依据：[第一轮源码固定来源](../../third-party-research/phase-1/SOURCE_PROVENANCE.json)中优酷帮助区分成组开关与脚本状态，知乎帮助区分显式覆盖与默认值，贴吧设置脚本帮助划分面板、状态和业务三个职责。复用这些分层思路，不复制第三方代码，不接入其网页注入或云地址。

## 复跑、验收与待办

在本目录运行 `node --test settings-core.test.cjs settings-lab.test.cjs independent-journal.test.cjs`。24/24：核心 10、面板 VM/静态 5、独立文件日志 9；独立测试含真实 Node 子进程重启、SIGKILL 和并发交错。详见 [运行日志](TEST-OUTPUT.txt) 和 [失败与回滚](FAILURES.md)。阶段验收是 Linux/Node 离线；没有使用真实 HAR、真实远端服务或 iPhone。3.5.4(1028) 与 3.5.5(1033) 的 native 保存/重启/重新导入均待验；两条既有虎扑、直播吧真机待办保留。正式插件、MitM、部署与用户设置不动。下一阶段见 [参数跨运行时兼容与恢复实验](../phase-18/START.md)。
