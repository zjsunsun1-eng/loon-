# 腾讯视频独立画质优先测试 R1
05:19上传1437原始HAR 593请求，五次 getvinfo（两次HTTP100、三次HTTP200）原表单 defn=auto。实际响应公开档位名称映射：sd 270P、hd 480P、shd 720P、fhd 1080P；两个JSON响应 720P sl=1、lmt=0，1080P lmt=3标注VIP；单个 XML 只有480P/720P。05:50上传1441 252请求，无getvinfo正文；两路视频对象分组，ffprobe 仅确认一路初始化数据864x486/VVC，另一路无足够初始化数据；不宣称1080P实际播放。
R1 独立插件默认720P，参数可切换1080P尝试。仅精确两个getvinfo主机/POST表单的唯一自动档字段做画质偏好请求；不改变显式手动选择、原请求其余字节、账号/凭据、会员权益、DRM、签名、真实分辨率标志、响应或CDN。服务器决定可用档位。如果服务端错误或明确选择低于目标档，后续原生auto请求在5分钟冷却内回退720P或原auto，不主动重发请求，不承诺当前失败请求立即恢复。只保存站点与模式的短时回退标记，不保存用户身份。账号无1080P权益时不能保证或宣称解锁。
本地Node回归27/27：14项合成，10次实包请求重放(5请求×2)，3份实包响应观察及冷却验证。无任何真机请求或访问视频服务器；没有新视频下载/播放。真机切换测试需查看实际视频初始化元数据，不以UI标称判成功。
使用：单独添加 txvideo-quality-r1.plugin，现有净化R2保留；设置目标720P/1080P，保持APP画质为自动，让播放器产生新的原生请求。播放异常即关闭此插件；再切换原生清晰度或重进播放。挂起当前播放器可能不重新发 getvinfo。源脚本独立于第三方，托管本仓库；候选不覆盖正式净化订阅。
测试命令：在同一目录临时放置当前根目录 txvideo-quality-r1.js 与 test.cjs，node test.cjs /authorized/path/1437.har。原始HAR不上传GitHub。无Actions、无Vercel部署。

## 后续独立候选上线
因云端直接访问 GitHub raw 返回503，改用现有自有 Vercel 订阅托管。部署 dpl_FeSw8B8ALMdQCUEDG81xxTCbNL4M READY；原40资源逐一在线HTTP读回SHA1全一致、新2资源HTTP200且字节一致，原净化R2不变。订阅 https://loon-sunsun.vercel.app/txvideo-quality-r1.plugin。此后续候选发布未使用GitHub Actions；仍待真机实际分辨率验收。
