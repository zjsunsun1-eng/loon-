from pathlib import Path
import re
base=Path('baseline.plugin').read_text()
keys=('weibo_feed_hot_comment','weibo_feed_rec','weibo_feed_brand_ad','weibo_feed_activity_chips')
out=[]
for line in base.splitlines(keepends=True):
    if any(line.startswith('response if ${'+k+'}') for k in keys):
        assert line.count('container_timeline_hot')==1
        line=line.replace('container_timeline_hot','(?:container_timeline_hot|container_timeline)')
    if any(line.startswith(k+' = ') for k in keys):
        line=line.replace('首页推荐流','首页推荐及最新微博').replace('首页荐读','首页推荐及最新微博荐读').replace('首页品牌','首页推荐及最新微博品牌')
    out.append(line)
s=''.join(out).replace('#!name=微博净化\n','#!name=微博净化（最新微博测试）\n').replace('#!date=2026-12-22 21:50','#!date=2026-12-23 13:30').replace('净化微博首页、','测试版：推荐与最新微博同步净化；净化微博首页、')
s=s.replace('https://loon-sunsun.vercel.app/weibo-profile-compat.js?v=202612221810','https://loon-weibo-detail-test.vercel.app/profile-v202612221810.js?v=202612221810').replace('https://loon-sunsun.vercel.app/weibo-comments-purchase-followup-v202612222150.js?v=202612222150','https://loon-weibo-detail-test.vercel.app/comments-v202612222150.js?v=202612222150')
Path('weibo-latest-1330.plugin').write_text(s)
