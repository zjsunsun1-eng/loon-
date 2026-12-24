# 墨鱼 QX / Surge 开屏技术迁移学习（2026-12-25）
## 来源及实际读取边界
- 用户给出的旧 Gist QX 配置和 ddgksf2013/Modules 的 StartUpAds.sgmodule，12月25日直接 GET 均 HTTP 404；Telegram 原帖公开网页只显示嵌入占位，直接 GET 403，不能冒称原帖全文已读。用户提供的预览提示部分 App 不适用 MitM，须区分网络广告与原生界面。
- 作者公开 README blob e055b31dc754cd80d58a9ff3eb565172436115b8 指向新配置：[作者 QX 配置 V274](https://ddgksf2013.top/Profile/QuantumultX.conf)。网页实际可读 278 行，头部标注 2026-11-23；已读取配置头、远程重写、远程分流、MitM 段。远程开屏规则地址本次被重定向到主页，未获得当前原始开屏全集。
- 可复核替代证据（并非原始指定 Surge 模块）：[Walvez 公开转换工程固定提交](https://github.com/Walvez/surge-startup-ads/tree/98dd76ce86afe4a641ffbc482c5da004d7367200)，完整读取 dist/StartUpAds_Selected.sgmodule（blob 78e794bfc4fd1cd2c217fdd0a10554265ca03eef，64,890字符，生成头日期 2026-08-29）、quantumultx/StartUpAds_Local.conf（blob cf7ad88091660a770d8eeab70b67beee73f3e9c8），及两个 Bilibili 局部脚本。生成头声称上游 396块/504转换条目/437主机；该历史上游 SHA 无法独立核实，不当作当前墨鱼版本。
- 对冻结的实际模块逐行计数（含版本标记）：Rule 6，URL Rewrite 456（427 空200、17拒绝、6空对象、6空图），Map Local 3，Body Rewrite 19，Script 31；最终 MitM 主机447个（40带通配符、17 IPv4）。清单包含金融业务域名和共享网关，绝不整体导入。这里只研究广告净化，不采用会员/鉴权/地理权益修改，不复制节点订阅、密钥或证书，不镜像第三方源码。

## 可复用技术
1. 配置分层：QX 将远程分流、通用开屏、独立 App 插件、任务、MitM 分开；广告过滤与正常业务修正规则独立。Loon 对应 Rule/Rewrite/Script/MitM 与分插件开关，保持各 App 目标隔离。现有正式发布和回滚体系无需重建。
2. 选择最便宜且正确的响应：纯广告专用域且无其他业务可用域名 REJECT；精确独立 URL 可用原生 reject(status)/reject_dict()/reject_img() 等，不同返回体有不同客户端语义。共享接口需要结构化裁剪，不把拒绝连接当作正常空列表。不盲用空200、{} 或将图片URL返回 JSON。比较 Loon [新版 Rewrite](https://nsloon.app/docs/Rewrite/rewrite_v2/) 与 [旧版](https://nsloon.app/docs/Rewrite/)，按协议语义转换而非替换几个语法字符。
3. 与菜鸟 V6 互证的缓存机制：转换工程自身新增的 Bilibili 开屏脚本分别为 show/list/event/brand 生成各自的正常空结构；列表携带间隔和缓存保留字段，品牌列表同时处理预加载。其注释提出通用空对象可能触发旧缓存回退，这属于作者经验；不是本次真机已证实。原脚本 response 阶段仍需要服务器响应。若实际 HAR 证明 URL/方法/协议可独立判别，可评估 Loon 原生 response.body.mock 提前响应，避免等待；禁止按请求正文猜测，条件不能引用未生成的响应状态/头部。参照菜鸟 V6，不复制其他 App 字段。
4. 复杂业务用最小结构修改：Bilibili 信息流局部脚本以确定卡片类型为主，限定商业卡片类型才结合角标识别；解析失败透传。不同平台 API 要检查二进制 body、header、回调、超时和依赖下载；参照现有腾讯视频协议专项，不按关键词全球删除。
5. 工程化迁移：保存固定源提交、散列、规则分区计数和不支持项，逐条检查正则/路径/状态码/响应结构与重复命中；动态上游脚本加载失败不能当作插件生效。通配主机、宽泛路径、正则后顾、字段改名、超长等待及第三方脚本下载一律需要按 App 真实数据复核。不要复制源配置的全局证书验证设置；遇证书锁定不规避安全限制。
6. 原生 UI、已有本地缓存、频控、请求失败是不同原因。缓存清除与冷/热启动对照能够帮助诊断，但不能要求每次重装，也不能由网络日志直接断言 UI 去除；正常业务和登录不能误伤。

## 本地验证
使用 Node VM 对固定提交两份原作者脚本做 11 项本地合成回放（非生产代码）：5 个开屏路径的空结构、2 项缓存/预载字段验证、1 项商业卡片删除与正常兄弟字段保留、1 项陌生类型保留、1 项无效JSON透传、1 项缺少列表的数据保留；11/11 通过。不存在真实 Bilibili HAR/真机测试、Loon 原生引擎迁移测试，本次不声称实际广告消失或响应时延改善。
- 原脚本路径 scripts/bilibili-splash-ads.js，blob 7d961ae0b15fe438963a17c8a699d471024d8e43，SHA256 1572e553f6610ee6369bcd8672045af536f1414a5c1e7ff73613f4e24fee6f82。
- scripts/bilibili-feed-ads.js，blob f7c3cbc82cc485a8b07d490c83d127b9fc6d0dd7，SHA256 942c43b8fc652091d754ba3d2ea2953f8d9c20a6b5138a2b54535543c1dec3bc。
- 复验工具 [cuttlefish-local-study.test.cjs](cuttlefish-local-study.test.cjs)：从上述固定提交合法取得两脚本，临时保存为 s0.js/s1.js，与测试同目录运行 node cuttlefish-local-study.test.cjs。原始第三方脚本不进入共享工程；测试仅合成数据。
- 无插件修改、无部署、无新增自动任务、无 Actions。
