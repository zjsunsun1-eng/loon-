# GPT 翻译会话 0.33 本地测试

2026-12-12 北京时间 19:15。独立 Safari 项目的可选 Loon 辅助模块。无生产部署，无 Vercel 变更。仅固定提交供安装测试。
- [插件](https://raw.githubusercontent.com/zjsunsun1-eng/loon-/bc731bef31675cb2fde3afced0d1b21c116b1020/development/plugins/gpt-session/GPT%E7%BF%BB%E8%AF%91%E4%BC%9A%E8%AF%9D%E6%B5%8B%E8%AF%95.plugin) · 提交 bc731bef31675cb2fde3afced0d1b21c116b1020
- [Loon JS](https://raw.githubusercontent.com/zjsunsun1-eng/loon-/05ae6db0b9829f5c4c571e49fe6c81a4dac485c7/development/plugins/gpt-session/GPTSession.js) · 提交 05ae6db0b9829f5c4c571e49fe6c81a4dac485c7
- 仅匹配保留域名的 HTTP POST /v1，要求专用请求头。仅按随机索引存取密文，禁止记录请求体、授权信息和密钥。无 MITM、无外部转发。禁用插件可回滚，先在翻译面板退出并清除登录。
- 模拟已测加密读写、刷新恢复、串行续期、篡改拒绝、离线恢复及退出。待 iPhone 实测 GM 请求是否可到达 Loon、本地读写是否持久。先测随机数据，通过后再选择本机保存。无账号信息、无抓包。

### 2026-12-12 19:26 北京时间 · GPT 翻译会话

0.34 沿用 0.33 本地辅助模块。真机面板显示加密读写通过、本机登录已恢复及模型列表。尚未验证令牌到期后的自动续期和双路提速。仅记录反馈，部署不变。
