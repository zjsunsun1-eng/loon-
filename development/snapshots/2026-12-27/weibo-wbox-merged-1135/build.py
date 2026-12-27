from pathlib import Path
import re,json
p=Path('/tmp/wbmerge')
old=(p/'weibo-profile-compat.plugin').read_text()
jq=(p/'merged.jq').read_text().strip()
tag='test_weibo_wbox_combined'
# One toggle; existing route guards are deliberately unchanged. 
new=old.replace('[Argument]\n','[Argument]\n'+tag+' = switch,true,tag=测试｜隐藏四类广告模块（合并）\n\n',1)
# exact native entry per existing route
selected=['weibo_feed_hot_comment','weibo_search_ads','weibo_detail_ai_poll','weibo_detail_fan_banner','weibo_reply_ad']
lines=new.splitlines(keepends=True); count=0; native=[]
for i,l in enumerate(lines):
 if not any(l.startswith('response if ${'+k+'}') for k in selected) or 'response.json.jq(' not in l:continue
 if l.startswith('response if ${weibo_detail_fan_banner}') and 'statuses\\/extend' not in l:continue
 prefix,rest=l.rstrip('\n').split('response.json.jq(',1)
 orig=json.loads(rest[:-1]);merged='('+orig+') | (if "${'+tag+'}"=="true" then ('+jq+') else . end)'
 # no extra rewrite entry, same guard
 lines[i]=prefix+'response.json.jq('+json.dumps(merged,ensure_ascii=False)+')\n'
 native.append((prefix,orig,merged)); count+=1
assert count==5,count
new=''.join(lines)
helpers=(p/'helper.js').read_text()
files=[('weibo-profile-compat-v202612271002.js','weibo-profile-compat-v202612271135.js','profile'),('weibo-comments-purchase-followup-v202612222150.js','weibo-comments-purchase-followup-v202612271135.js','comments')]
for before,after,kind in files:
 s=(p/before).read_text();assert s.count('"use strict";')==1
 s=s.replace('"use strict";','"use strict";\n'+helpers,1)
 if kind=='profile':
  s=s.replace('module.exports={transform}','module.exports={transform,wb4Filter}',1)
  target='$done(out===response.body?{}:{body:out});'
  replacement='const merged=wb4Filter(out,opts.test_weibo_wbox_combined);\n  $done(merged===response.body?{}:{body:merged});'
 else:
  s=s.replace('module.exports={transform,robotSummary,authorPurchasePromotion}','module.exports={transform,robotSummary,authorPurchasePromotion,wb4Filter}',1)
  target='$done(result===$response.body?{}:{body:result});'
  replacement='const merged=wb4Filter(result,args.test_weibo_wbox_combined);\n  $done(merged===$response.body?{}:{body:merged});'
 assert s.count(target)==1
 s=s.replace(target,replacement)
 (p/after).write_text(s)
 # retain existing condition, tag, timeout, body requirement. add argument to its own script.
 src='https://loon-sunsun.vercel.app/'+before+'?v='+re.search(r'v(\d+)\.js',before)[1]
 dst='https://loon-sunsun.vercel.app/'+after+'?v=202612271135'
 match=[l for l in new.splitlines() if src in l];assert len(match)==1
 l=match[0];new=new.replace(l,l.replace(src,dst).replace('}) with tag=',', ${'+tag+'}}) with tag='),1)
new=new.replace('2026-12-27 11:24','2026-12-27 11:35')
# confirm no route matching changes at all 
guards=lambda x:[l.split(' then ')[0] for l in x.splitlines() if l.startswith('response if ')]
assert guards(new)==guards(old)
assert new.split('[Mitm]')[1]==old.split('[Mitm]')[1]
(p/'candidate.plugin').write_text(new);(p/'native.json').write_text(json.dumps(native,ensure_ascii=False,indent=2))
print('guards',len(guards(new)),'native in-place',len(native),'existing scripts same guards 2','bytes',len(new.encode()))
