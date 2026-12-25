# 腾讯视频 V6 经典纯标（2026-12-25 15:49 北京）

用户选定第1款腾讯视频官方 Mac 版白底纯标，V5去广告已真机确认成功。这个版本只处理图标，主程序与V5逐SHA一致，不涉及会员权限、登录、视频逻辑或Loon。原V5保持为独立回滚包。

源标志来自 Apple App Store 腾讯视频 Mac 应用图标：https://apps.apple.com/tr/app/id1231336508?mt=12 。预览图源 SHA-256 见 evidence.json，原图不上传仓库。运行 build_icon.py 需原V5及经典标志源PNG（classic-source.png）；主图标采用唯一命名的PNG和Info.plist的显式CFBundleIconFiles，保留原Assets.car及备用图标。原App版本9.05.10 build25345不变。iPhone/iPad图标尺寸120/180/152/167/76。通过全部ZIP CRC及主程序SHA核验，真机图标显示待反馈。没有触发Actions、部署或调整Loon。
