# 虎扑圣诞大战净化


## 2026-12-23 06:50 北京｜圣诞大战活动栏目（待生产回读）
- 真机截图指定顶部「圣诞大战」整栏目；06:47:00 上传 HAR，虎扑 8.2.78，140交换/49虎扑JSON；经私有收件摘要验证，实际 GET `games.mobileapi.hupu.com/3/8.2.78/bpldeviceapi/device/v1/nav/detail?…` HTTP200，`topNavVersion=0`，`result.topNav.navs[5]` = `navId:77,en:"gamexmas",name:"圣诞大战",type:"H5"`。仅去整对象，不拦活动页面或空文字，不碰其他导航。
- 新置顶默认开启 `home_christmas_tab` 独立实验开关；原40开关、49 Rewrite、请求JS及3域MITM不变。原两条导航规则先执行，新的第三条只筛掉 en/gamexmas + name/圣诞大战，GET 200 精确原入口。原完整 HAR jq 38→37 且其他对象/外层全等；66次合成/脱敏结构断言含8种开关组合，通过；阶段14测试38/38，13在线plugin静态对比无新增已确认冲突（未知项+128，手核该入口原两个响应规则和请求脚本，按官方[Rewrite顺序](https://nsloon.app/docs/Rewrite/rewrite_v2/)组合）。真机未验证；非实际80插件环境。
- 正式源码候选 SHA256 `1b31c4ebbbeb90556851bbd29b0ac343d12d9a4a228478513b95ef462d8d1833` 21671字节，保留基线 `5384fa9f86012072d0f44d0e4595f259e46059fd`/Vercel `dpl_qsjWbXqYZjsHfgyDePQja24kDgUK`，回滚优先关独立开关或恢复单文件。原图标、导航请求JS不变。旧实包读取第一轮因私有草稿release只读权限返回403，第二轮按既有私有草稿权限完成；两次短Linux作业，不触发GPT Translate。原HAR及凭据未归档；只保存脱敏导航结构和计数。运行 `python3 test.py`，jq需可用。


### 2026-12-23 06:52 北京｜虎扑圣诞大战净化已上线
- 源码 `11cc2c68dcb58cc7b9a5696502758a2c4eb7806a`，正式 Vercel `dpl_VsfSMmRdxyH5ACsrSX7jx4nuQda8` READY；原订阅 https://loon-sunsun.vercel.app/hupu.plugin HTTP200、21671字节、SHA256 `1b31c4ebbbeb90556851bbd29b0ac343d12d9a4a228478513b95ef462d8d1833`。32资源逐一实读，31旧资源完全不变，仅虎扑插件更新；原图标及JS保留。41开关/50 Rewrite，新增开关默认开。旧部署 `dpl_qsjWbXqYZjsHfgyDePQja24kDgUK`，其他插件后续变化时不可整体回滚，关独立开关或仅恢复虎扑文件。原HAR回放 38→37，66合成断言、38冲突检测单测；尚未真机验证。私有收件两次短Linux作业，一次403后修复成功；Loon主源提交0 Actions，GPT Translate未改。
