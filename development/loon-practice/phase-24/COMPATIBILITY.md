# 版本、缓存与实机证据边界（2026-12-22）

- [Loon Plugin](https://nsloon.app/docs/Plugin/) 的 #!loon_version 是所需最低客户端版本，并非插件资产版本。10个正式配置均标最低3.5.4(1028)。[Script v2](https://nsloon.app/docs/Script/script_v2/) 路径可固定本地/相对/远程，不由此推断 Loon 缓存键是否使用 query 或多个脚本事务更新。[Scheme 文档](https://nsloon.app/docs/Scheme/) 的订阅更新触发并非原生加载成功记录。当前 [App Store](https://apps.apple.com/us/app/loon/id1373567447) 3.5.4不列 Build，项目1028基线保留；[TestFlight 1033](https://t.me/LoonNews/2104) 不换正式线、未测。
- [RFC9111 §2/4.3/5.2](https://www.rfc-editor.org/rfc/rfc9111.html) HTTP cache key 至少包括请求方法及 target URI，可能受 Vary 等影响。no-cache 表示使用前需验证，不等同于禁止保存；no-store不同。真实缓存实现可有额外策略，不能从 query 参数推断代理实际使用缓存键。
- [RFC9110 §8.8.3/13.1.2/15.4.5](https://www.rfc-editor.org/rfc/rfc9110.html) ETag是不透明校验器，弱比较与强字节摘要不同。304没有响应正文可当新资产；需已有缓存与完整证据匹配才使用。 [GitHub永久链接](https://docs.github.com/en/repositories/working-with-files/using-files/getting-permanent-links-to-files) 固定commit比可变 main更易重放；版本参数与固定内容引用不同。[Vercel缓存头](https://vercel.com/docs/caching/cache-control-headers) edge与client policy可不同。没有需要修改线上发布或要求重装。
- [现有公开服务器GET清单](release-inventory.json) 日期、Age和HIT仅是观察，不证明内容最新或设备实际加载。10个插件服务器配置7个直接与Git文本一致、3个经明确原Raw主机→部署主机替换后精确相同（小黑盒、游民、印象笔记）；另4个无v=脚本当前与Git预期字节一致，故不能把无参数直接等同于当前旧脚本。微博评论脚本匹配P4冻结SHA，个人页只确认当前服务器bytes及观察到的blob，未取得独立历史预期路径，不宣称匹配。此次17次成功GET仅服务器层；先前5个脚本暂时超时，重试才返回200，不将超时当缺文件。
- 历史 [微博记录](../../plugins/weibo-detail-ad.md)：05:55交接档标记过JS无版本参数，后续地址已纳入版本参数；08:22旧HAR指出原始与当前响应中都出现新推广卡片，说明漏判与旧缓存必须分离；不能反推所有情况都是缓存。其他正式配置已读，不因本轮研究改版。

| 环境 | 证据 |
|---|---|
| 真实公开GitHub/现有服务器 | GET字节比较，17资产，无部署 |
| Linux Node/V8 与 JSC | 合成五层证据/缓存模型，实际本机 HTTP 和 POSIX 文件系统试验在 Node |
| iPhone Loon | 缺独立设备，客户端实际下载/装载/效果均未验证 |

### 真机待办

在独立授权测试环境，以相同Build、同一候选和所需的独立公开显示场景确认：Git 资产清单实际哈希、服务器明确URL GET、代理内下载/配置重载记录、若宿主有安全支持可证实实际脚本加载的版本证据、最后单独对照功能和原有开关。仅有下载提示不标实际装载；无可靠原生读取API就保留未知，不加私有数据日志。正式订阅和用户设置不动，不要求清缓存/重装。稳定、候选、实验区别保存，回滚先确认副本和开关。
