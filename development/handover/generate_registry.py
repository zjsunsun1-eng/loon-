from pathlib import Path
# V1.0 initial source mapping: update dates, evidence and exact paths before regenerating after a release.
import re,json,subprocess,hashlib
R=Path('.')
base='https://loon-sunsun.vercel.app/'
snap='development/snapshots/2026-12-22/'
d=[
('hupu','hupu.plugin','hupu.plugin',['hupu_nav_request.js','hupu-recommend-lab-r3.js'],'hupu.md','06:59正式0.2.0；原 0.2.0-test 已晋级，不叠加','development/snapshots/2026-12-23/hupu-promote-0659/','湿乎乎/帖子异常；双会员本地未证；合并后真机待验','首页、视频、体育频道、正文评论、用户权益','https://hupu-compat-sunsun.vercel.app/hupu-compat-test.plugin'),
('zhibo8','zhibo8.plugin','zhibo8.plugin',['zhibo8_compact.js'],'zhibo8.md','历史缩图、球迷群真机确认；其他项分别看报告','development/plugins/zhibo8.md','新闻、微信外链、直播、列表样式需按场景保护','赛事直播、比分、新闻、图片布局',''),
('gamersky','gamersky.plugin','gamersky.plugin',['gamersky.js'],'gamersky.md','phase7真实回放；右侧游戏刷新历史真机确认','development/loon-practice/phase-7/README.md','分享/点赞等仍以实际验证为准；根脚本URL映射Vercel','正常搜索、游戏刷新、正文、图片和链接',''),
('heybox','heybox.plugin','heybox.plugin',['heybox_store.js'],'heybox.md','phase6 HAR1327三处活动卡回放；真机待验','development/loon-practice/phase-6/README.md','商城三实验默认关；不要混用相关搜索证据','正常游戏列表、搜索、商品与分页',''),
('ithome','ithome.plugin','ithome.plugin',[],'ithome.md','phase8 32mask离线；旧部分真机证据缺失','development/loon-practice/phase-8/README.md','未知商业结构留存','正常新闻、红包外普通内容',''),
('sunlogin','sunlogin.plugin','sunlogin.plugin',[],'sunlogin.md','phase10 12合成，未证明expire_content','development/loon-practice/phase-10/README.md','连接、授权及会话保护','远控正常连接、认证',''),
('daysmatter','daysmatter.plugin','daysmatter.plugin',[],'daysmatter.md','phase11真实HAR历史原档，广告缺样本','development/loon-practice/phase-11/README.md','绿色通知未证','正常日程、提醒',''),
('manga','manga.plugin','https://b-manga-clean.vercel.app/manga.plugin',[],'manga.md','phase12 14合成；未证Duo横幅/布局','development/loon-practice/phase-12/README.md','Duo布局、横幅、付费购买保护','漫画阅读、购买/用户权益','https://manga-banner-test.vercel.app/banner.plugin'),
('yinxiang',snap+'yinxiang-mitm-2039/candidate.plugin','yinxiang.plugin',['yinxiang_promo.js'],'yinxiang.md','12/22 20:39 63离线、175字段保护、30线上资源回读','development/snapshots/2026-12-22/yinxiang-mitm-2039/','智能推荐原生/远端未证；关抓包待真机，根plugin过期','笔记编辑、同步、认证、会员',''),
('qiyou','qiyou.plugin','qiyou.plugin',[],'qiyou.md','12/23 06:16 602真实HAR/672合成；真机待验','development/plugins/qiyou.md','热门榜共享接口、客服本地控件可能保留','加速、地区、会员、游戏列表',''),
('weibo',snap+'weibo-detail-2150/candidate.plugin','weibo-profile-compat.plugin',[snap+'weibo-detail-2150/candidate.js',snap+'weibo-profile-1810/candidate.js'],'weibo-detail-ad.md','12/22 21:50 两份HAR共1591交换，11 JS+15 jq回归，31线上资源回读；真机待验','development/snapshots/2026-12-22/weibo-detail-2150/','正式线上不使用根目录旧版，详情/搜索/评论继续按真机反馈','顶部搜索导航、正常正文视频、评论、交互与身份','https://loon-weibo-detail-test.vercel.app/weibo-detail-ad-v4.plugin')
]
records=[]
for id,src,url,deps,doc,result,tests,issues,protect,testurl in d:
    path=Path(src); raw=path.read_bytes(); txt=raw.decode()
    sections={}; meta={}; curr=''
    for line in txt.splitlines():
        s=line.strip()
        if s.startswith('#!') and '=' in s:
            k,v=s[2:].split('=',1); meta[k.strip()]=v.strip()
        elif s.startswith('[') and s.endswith(']'):
            curr=s[1:-1].lower(); sections.setdefault(curr,[])
        elif curr and s and not s.startswith(('#',';','//')): sections[curr].append(s)
    args=[]
    for line in sections.get('argument',[]):
        m=re.match(r'([^=]+?)\s*=\s*switch\s*,\s*(true|false)\b(.*)',line,re.I)
        if m:args.append({'key':m[1].strip(),'default':m[2].lower()=='true','declaration':line})
    mitm=[]
    for line in sections.get('mitm',[]):
        if '=' in line:mitm += [x.strip() for x in line.split('=',1)[1].split(',') if x.strip()]
    blob=subprocess.check_output(['git','hash-object',src],text=True).strip()
    ch=subprocess.check_output(['git','log','-1','--format=%H','--',src],text=True).strip()
    prev=subprocess.check_output(['git','log','-2','--format=%H','--',src],text=True).splitlines()
    for dep in deps:
        if not Path(dep).is_file():print('MISSING_DEP',dep)
    rec={'id':id,'name':meta.get('name'), 'date':meta.get('date'),'version':meta.get('version') or meta.get('date'),'formal_url':url if url.startswith('https://') else base+url,'source':src,'git_blob':blob,'sha256':hashlib.sha256(raw).hexdigest(),'source_last_commit':ch,'dependencies':deps,'dependency_reference_urls':list(dict.fromkeys(re.findall(r'https://[^"\s,]+?\.js(?:\?[^"\s,]+)?',txt))), 'dossier':'development/plugins/'+doc,'switches':args,'rewrite_count':len(sections.get('rewrite',[])),'script_count':len(sections.get('script',[])),'rule_count':len(sections.get('rule',[])),'mitm':mitm,'test_evidence':tests,'validation':result,'known_issues':issues,'protect':protect,'historical_test_url':testurl or None,'release_status': 'online_candidate_pending_device' if id=='qiyou' else ('production_compatibility_subscription' if id=='weibo' else 'existing_formal'),'rollback':prev[-1] if len(prev)>1 else None,'rollback_evidence':tests,'icon_url':meta.get('icon')}
    rec['dependency_integrity']=[{'path':dep,'sha256':hashlib.sha256(Path(dep).read_bytes()).hexdigest(),'blob':subprocess.check_output(['git','hash-object',dep],text=True).strip()} for dep in deps if Path(dep).is_file()]
    rec['rollback_file']=str(Path(src).with_name('rollback.plugin')) if Path(src).with_name('rollback.plugin').is_file() else None
    rec['rollback_note']='Historical pointer; verify corresponding source/dependency and actual previous deployment before use.'
    records.append(rec)
Path('development/handover/plugin-registry.json').write_text(json.dumps({'schema':1,'snapshot':'187716efac5c9fb0e2c797fb7ba3b8aa175ad6ba','production_deployment':'dpl_CbGEpFtxFmjWuUQGAtxPmHFFTKGK','records':records},ensure_ascii=False,indent=2)+'\n')
print([(r['id'],len(r['switches']),r['rewrite_count'],r['script_count'],len(r['mitm'])) for r in records])
lines=['# 现行插件注册表','初版基线 187716efac5c9fb0e2c797fb7ba3b8aa175ad6ba（Git源码/当前部署树只读检查），主域名33/33资源树 READY；奇游为线上候选、尚未真机转正，其他现行入口以各自证据为准；读取未重新发布。具体开关/默认、精确MitM、脚本URL、源码blob及SHA256见 [机器可读登记表](development/handover/plugin-registry.json)；完整规则直接读各源文件，旧日志不覆盖。数字仅来自当前源，不代替真机。','', '|插件/版本|正式订阅|源码/档案|开关/Rewrite/Script/MitM|最近验收与已知问题|','|---|---|---|---|---|']
for r in records:
    lines.append(f"|{r['name']} {r['version']}|[{'线上候选' if r['id']=='qiyou' else '正式/现行'}]({r['formal_url']})|[源码]({r['source']}) · [档案]({r['dossier']})|{len(r['switches'])}/{r['rewrite_count']}/{r['script_count']}/{len(r['mitm'])}|{r['validation']}；{r['known_issues']}|")
lines += ['', '## 特别说明','- 微博和印象笔记正式订阅源码为上述精确 snapshot；根目录旧印象笔记不能覆盖线上；微博 profile 与 comment JS 独立配套。虎扑06:59正式源及上一版可见 [晋级快照](development/snapshots/2026-12-23/hupu-promote-0659/README.md)；兼容测试完整分支 test/hupu-compat-20261222 (896a4afc...)。不要同时启用正式与候选。','- 测试/回滚清单继续使用 [部署档案](development/DEPLOYMENT.md)、[源码历史](development/SOURCE_INDEX.md)、[逐轮交接](development/HANDOFF.md) 和 Git。旧测试即使 READY 也不是建议安装：虎扑 forum/player-tags/reply-sort/stability/transport、vip-card/image-size/topic-clean/search-hint/video-tab 各测试域名保留于档案；抖音 V3独立测试回滚后效果未证，URL https://douyin-clean-test.vercel.app/douyin.plugin，源码 development/tests/douyin-v3.plugin 与 douyin-v3-card.js；视频播放须保护。漫画横幅两测试地址不可混同。','- 腾讯视频已经停止，旧V1–V4及外部加载器只保留历史（见 [txvideo](development/plugins/txvideo.md)），绝不恢复旧订阅。微信、淘宝、淘宝闪购、壁纸、其他参考并非现行正式插件；同目录对应档案，缺失资料明示。GPT会话测试和连接测试属于辅助工具而非正式净化订阅；[GPT会话](development/plugins/gpt-session/README.md)、[连接测试](连接测试.plugin)。','- 图标：部分生产二进制未在仓库根文件，保留实际官方/线上URL与历史部署UID；许可不明不重新打包，在线正式资源以已授权读取核对。']
Path('PLUGIN-REGISTRY.md').write_text('\n'.join(lines)+'\n')
