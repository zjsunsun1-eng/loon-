# 联通净化 V1.2 回归测试
在仓库根目录：
- node --check unicom-clean-v1.2.js
- node development/tests/unicom-v1.2/regression.cjs .
- node development/tests/unicom-v1.2/settings.cjs .
- node development/tests/unicom-v1.2/dom.cjs .
- 可选真实公开网页回读：node development/tests/unicom-v1.2/settings.cjs . --live （不需登录，不访问用户个人账户）

离线分别 178、41、30 断言全部通过，共249；DOM为合成模型而非真机浏览器。页面注入HTML去掉新标记后逐字恢复原HTML；重复注入幂等，CSP保留，真实业务/异常放行；本地设置发送前先探测Loon本地接口，拒绝未识别字段、非法Origin、失败存储，凭证不读、不传、不写。真实官方公开源只读取证，不转载内容：
- myinfo12/index.html 2643 bytes, SHA256 067a40611a19692dda002843ec896a54a06660308a7f6ad647d039fbc91f606a
- homejingxuan12/index.html 20191 bytes, SHA256 e9d5eab8b66325db1e33271f1d59f3d4c41500816512e89de98c2fe0b03da792
- myinfo12/js/app.43084239.js 910474 bytes, SHA256 f1333d455d8dde55bf2f0aad352492391b57ab83e133cedb9b096279113f91bf
实机限制：无用户HAR、无登录态；本机 Chromium 实际程序缺失，不能把模拟DOM标记为真机。原版响应数据与标签需要用户真机反馈。
