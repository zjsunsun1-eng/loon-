# Loon MCP 只读接入与恢复

2026-12-24 北京时间 · Codex、Dot、Gemini 交接 · 基线 ca1d958b22c876a91ec50afded8f9870629a5f4d

## 已验证的路径

Codex 原生 Streamable HTTP 客户端通过云端官方 HTTPS 代理，经私有 Tailscale 到达 iPhone 上 Loon 的 HTTPS 入口。手机端保持允许入站、证书有效，9270 不加入 peer-passthrough-ports。不启用 Funnel，不需要常开电脑、外部网关或公网端口。保留完整域名与 TLS 校验，不手改 Host。其他客户端需分别验收，不能假设继承 Codex 凭据。

## 配置与权限

在云环境 HTTP 密钥中选择「环境」，名称和变量均为 LOON_MCP_KEY。授权域名只填该设备完整 MagicDNS 主机名。值在安全设置中录入 Loon 当前授权 Key 原文，不加 Bearer、引号、换行或 URL。代理按授权范围替换占位符。保留平台 HTTPS 代理，原始 TCP 隧道无法替换密钥。

以下是 Codex 用户目录 config.toml 模板。占位域名须替换为私有设置中的主机名。禁止把密钥、实际端点、原始状态响应或用户配置提交到仓库。

```toml
[mcp_servers.loon]
url = "https://device.example.invalid/mcp"
bearer_token_env_var = "LOON_MCP_KEY"
startup_timeout_sec = 45
enabled_tools = ["loon_status", "loon_mode_status", "loon_dns_status", "loon_mitm_status", "loon_rewrite_status", "loon_script_status", "loon_capture_status", "loon_request_status"]
```

只启用以上八项。白名单约束 Codex 客户端，不能据此推断服务端令牌只读。禁止绕开白名单。写操作须用户明确授权具体动作和范围，完成后复核恢复白名单。不得自动开放新工具、抓包正文、日志或配置导出。

## 401 根因及恢复

本次误把 HTTPS 接入地址填入了密钥值。即使绑定显示 ready，initialize 仍返回 401。用户换回正确 Key 并发布后，原生握手和工具调用成功，无需改变 ACL、Host 或密钥类型。

1. 若新任务缺少注册，检查环境发布版本及安装脚本。启动指引可重复运行初始化，已有配置一致则保留，发生冲突时停止并人工核对。重启客户端加载配置。撤销时仅移除 loon 注册及对应初始化步骤。
2. 若 401 持续，在安全设置核对 Key、授权域名、代理继承和 Bearer 前缀，保存发布后用新任务重试。禁止输出请求头或回显变量。403 先区分云端策略与设备 Host 校验，503 再核查 VPN 和设备服务。
3. 从全新云任务验证原生 initialize、initialized 通知和 tools/list，确认只暴露上述八项且均标记只读。调用 loon_status，检查无错误、有活动配置、运行时长及两种模式。只记录布尔结论，不记录设备数据。

## 验收边界

首次发现 130 项，其中 66 项标记只读。正式客户端只见 8 项。当前聊天直接调用和空白 CODEX_HOME 初始化两次后的新原生会话均成功读取真实状态。安装脚本和启动指引已保存为环境草稿。跨云实例继承仍待发布后在独立实例实测，不能以同机新会话代替。
