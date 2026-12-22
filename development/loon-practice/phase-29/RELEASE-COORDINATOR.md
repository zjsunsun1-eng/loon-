# P29 社区展示实验｜发布资产、缓存与版本快照

依据 [阶段计划](https://github.com/zjsunsun1-eng/loon-/blob/6f85017e54d32a16519f9770cedd2d75312a0175/development/loon-practice/phase-29/START.md) 和独立验收公布的自有协议。只用于本地合成展示，含两版本、两个独立默认关闭开关，未设置线上订阅。自有固定 manifest 同 HTTPS 保留域下两个 JSON 资产标识（禁止将保留域作为实际网络目标），不把这些资产当 JS 执行、不读取账户、购买、登录、私聊或正文；release ID / entity version / config generation 区分。

## 原子读取和回退
- 一级：固定每版的 release ID、稳定频道、URL 和 content type/coding，固定两个资产的字节长度、SHA-256 和依赖，输入若少、重复、额外、映射不符或无预期路径则不发布。
- 二级：从 P24 CacheDiagnosis 取 200/304 的可证下载分类，304 必须同一确切 URL 和匹配缓存/条件/响应验证器；同时独立核验实际提供的缓存/下载资产字节的 SHA-256，不能从 ETag、query、HTTP 200/304 推出正确字节或原生装载。实验依赖由外层自有受控测试提供；release 协调器不自己请求任何 URL。
- 三级：采用 [P18 参数适配器](https://github.com/zjsunsun1-eng/loon-/blob/6f85017e54d32a16519f9770cedd2d75312a0175/development/loon-practice/phase-18/parameter-adapter.js) 的严格类型/语义一致迁移，两个官方实验标志 events/archives 缺省 false、显式 false 不被默认覆盖。v1 的旧 JSON 字符串转换之前拒绝 own undefined 等非 Boolean，以免序列化吞掉该键；不把字符串 false 当用户布尔选项。
- 四级：单 Node 单写者、同步一指针提交。read() 返回冻结且与当前 generation/状态绑定的对象；isCurrent(snapshot) 由消费者在下游正文提交前核对（不要用一次开头检查取代）；readAsset 只返回本地当代已确认资产 copy，不外泄 backing store 或泄露 app data。普通激活不允许降级，回滚必须指定准确的上一版并恢复其独立 flags；过期 CAS 原对象保持不变。该内存实现非跨进程 CAS、非磁盘崩溃持久化；P24 的文件原子机制是独立证据，不声称本地 coordinator 继承原生设备行为。

## 测试与风险口径
Node v24.24.0 / Linux 12/12 个开发用例（真实 Node Buffer/hash，冻结 P18 + P24 源由测试加载，不运行外部脚本）。含迟到 generation、错误 manifest 指针/依赖、半包、错误实际字节及缓存匹配字节、旧 URL、304 错配、配置迁移、精确回滚、getter 未运行和 buffer 修改不会污染已激活状态。首次 11/12：显式 undefined 在旧通道 JSON.stringify 后消失，输入校验补在序列化之前，原用例未降格。测试日志 release-node.log；本目录 node --test release-coordinator.test.cjs。开发用例不是盲测。独立真实 localhost 双跳归 gateway 单列，合成版本与网络仿真不当真实 App/HAR 或手机。

[官方 Plugin](https://nsloon.app/docs/Plugin/) 的 loon_version 是最低宿主版本，不是 release ID；Argument 类型语义与用户选择在设备验证。[Script v2](https://nsloon.app/docs/Script/script_v2/) 支持固定脚本路径和带类型的插件参数，不证明原生从两个资源原子载入、行为相同或缓存一致。[官方更新 Scheme](https://nsloon.app/docs/Scheme/) 有更新命令，触发不等于加载证据。[App Store](https://apps.apple.com/us/app/loon/id1373567447) 公示 3.5.4、无 Build；[官方公告](https://t.me/LoonNews/2104) iOS 测试 3.5.5(1033) 与项目 3.5.4(1028) 分开。真实设备、历史实际 HAR 新回放均未验。保留 P24 四个未带版本查询及微博用户页 JS 独立预期源缺证、P25 复杂正则/旧语法不自动推断、P26–28 性能和所有真机待办，不改正式插件、MitM、Vercel 或设置。
