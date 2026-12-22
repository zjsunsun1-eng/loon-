在隔离目录运行：

```sh
curl -fsSL 'https://config.app.yinxiang.com/configfiles/json/com.yinxiang.ios/default/YXFrontEnd.mobile.common' -o public-config.json
python3 test.py
```
公开配置会随促销活动变化；预期原样本SHA及字段数量见README。不要将真实HAR、账户或笔记正文加入仓库。
