from pathlib import Path
d=Path('/tmp/weibo1240');p=(d/'prod/weibo-profile-compat.plugin').read_text();s=(d/'prod/old.js').read_text()
def replace_once(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
s=replace_once(s,'function circledTarget(card) {','''// Stable module identity from HAR1526 profile/me, not display label or avatar content.
function visitHistoryTarget(card) {
  return card!==null && typeof card==="object" && !Array.isArray(card) &&
    id(card)==="100505_-_recentlyuser" && card.category==="group" &&
    card.type==="horizontal" && Array.isArray(card.items);
}
function circledTarget(card, legacyVisit=true) {''')
s=replace_once(s,'return titles(card)==="我最近看过的人" && Array.isArray(card.items);','return legacyVisit && titles(card)==="我最近看过的人" && Array.isArray(card.items);')
s=replace_once(s,'hideCampaign=false) {','hideCampaign=false,hideVisit=undefined) {')
s=replace_once(s,'if(!enabled && !hideAI && !hideStar && !hideCampaign)return body;','if(!enabled && !hideAI && !hideStar && !hideCampaign && !hideVisit)return body;')
s=replace_once(s,'hideCircled&&circledTarget(x)','hideCircled&&circledTarget(x,hideVisit===undefined)')
s=replace_once(s,'if(hideAI || hideStar || hideCampaign) {','if(hideAI || hideStar || hideCampaign || hideVisit) {')
s=replace_once(s,'!(hideCampaign&&campaignTarget(x))','!(hideCampaign&&campaignTarget(x))&&!(hideVisit&&visitHistoryTarget(x))')
s=replace_once(s,'  const response=$response;','  const visit=opts.weibo_profile_visit_history;\n  const hideVisit=visit===undefined||visit===true||visit==="true"||visit==="1"||visit===1;\n  const response=$response;')
s=replace_once(s,'enabled,hideCircled,hideMore,hideAI,hideStar,hideCampaign);','enabled,hideCircled,hideMore,hideAI,hideStar,hideCampaign,hideVisit);')
p=replace_once(p,'#!date=2026-12-27 11:35 北京时间','#!date=2026-12-29 12:43 北京时间')
p=replace_once(p,'weibo_profile_circled = switch,false,tag=隐藏快捷入口、最近看过的人和任务区（需打开上方开关）','weibo_profile_circled = switch,false,tag=隐藏快捷入口和任务区（需打开上方开关）\n\nweibo_profile_visit_history = switch,true,tag=隐藏「我」页访问记录整块模块')
p=replace_once(p,'${weibo_profile_campaign} == true) &&','${weibo_profile_campaign} == true || ${weibo_profile_visit_history} == true) &&')
p=replace_once(p,'weibo-profile-compat-v202612271135.js?v=202612271135','weibo-profile-compat-v202612291243.js?v=202612291243')
p=replace_once(p,'${weibo_profile_campaign}, ${test_weibo_wbox_combined}}','${weibo_profile_campaign}, ${weibo_profile_visit_history}, ${test_weibo_wbox_combined}}')
(d/'new/weibo-profile-compat.plugin').write_text(p)
(d/'new/weibo-profile-compat-v202612291243.js').write_text(s)
