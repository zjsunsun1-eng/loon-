import json,re
from pathlib import Path
D=Path('.')
def edit(f,fn):
 p=(D/'before'/f).read_text();s=fn(p);assert s!=p;(D/'after'/f).write_text(s)
def gs(s):
 old=' and .title == "官方通知"'
 assert s.count(old)==1
 s=s.replace(old,'',1)
 rule='response if ${post_ad} == true && ${url} ~= /^https?:\\/\\/router[0-9]*\\.gamersky\\.com\\/@\\/adSystem\\/tempAdConfig\\/get(?:[\\/?]|$)/i && ${response.status} == 200 then response.json.jq(`def noad: if type == "object" and (.iOSEnable|type)=="boolean" and (.isEnable|type)=="boolean" then .iOSEnable=false | .isEnable=false else . end; if type=="object" and (.config|type)=="object" then .config |= (if has("postBottomAd") then .postBottomAd |= noad else . end | if has("postRecommendAd") then .postRecommendAd |= noad else . end) else . end`)\n'
 s=s.replace('[Rewrite]\n','[Rewrite]\n'+rule,1)
 return s.replace('#!date=2026-12-28 17:21','#!date=2026-12-29 22:30',1)
edit('gamersky.plugin',gs)
def hey(s):
 OLD=' . as $original | try (fromjson | if type == "array" then map(select(.simple_card?.title? != "相关搜索")) else . end | tojson) catch $original'
 NEW='. as $original | try (fromjson | if type=="array" then . as $before | map(select(if type=="object" then ((.type=="simple_card") and ((.simple_card|type)=="object") and .simple_card.title=="相关搜索")|not else true end)) | if .==$before then $original else tojson end else $original end) catch $original'
 lines=s.splitlines(keepends=True);n=0
 for i,l in enumerate(lines):
  if l.startswith('response if ${search} == true') and ('link\\/tree\\/v2' in l or 'app\\/feeds' in l):
   prefix,raw=l.rstrip('\n').split('then response.json.jq(',1);q=json.loads(raw[:-1]);assert q.count(OLD)==1
   q=q.replace(OLD,NEW).replace('if (.result.','if .status=="ok" and (.result.',1)
   lines[i]=prefix+'then response.json.jq('+json.dumps(q,ensure_ascii=False)+')\n';n+=1
 assert n==2
 return ''.join(lines).replace('#!date=2026-12-15 14:22','#!date=2026-12-29 22:30',1)
edit('heybox.plugin',hey)
def zhibo(s):
 lines=s.splitlines(keepends=True);n=0
 for i,l in enumerate(lines):
  if l.startswith('response if ${livepromo} == true'):
   pre=l.split(' then response.body.replace',1)[0]
   q='''def promo: if type=="object" and has("live_id") and ((.live_id|type)=="number" or ((.live_id|type)=="string" and (.live_id|test("^[0-9]+$")))) and (.text_url|type)=="string" then .text_url as $u | if ($u|startswith("https://m.zhibo8.com/appurl/?")) and (($u|contains("#"))|not) then ($u|split("?")[1]|split("&")) as $qs | ([ $qs[]|select(startswith("type=")) ]==["type=ai_workshop_game"]) else false end else false end; . as $root | try (if type=="array" then map(select(promo|not)) else . end) catch $root'''
   lines[i]=pre+' then response.json.jq('+json.dumps(q,ensure_ascii=False)+')\n';n+=1
 assert n==1
 # Preserve original timezone format; date current 
 return re.sub(r'(?m)^#!date=.*$', '#!date=2026-12-29 22:30', ''.join(lines),count=1)
edit('zhibo8.plugin',zhibo)
def ith(s):
 lines=s.splitlines(keepends=True)
 ids=[i for i,l in enumerate(lines) if re.match(r'response if \$\{(?:removeHongbao|removeFocus|removeAds|removePinned)\}',l)]
 assert len(ids)==4 and ids==list(range(ids[0],ids[0]+4))
 qs=[]
 for i in ids:
  l=lines[i].rstrip('\n');m=re.match(r'response if \$\{(\w+)\} == true && (.+) then response.json.jq\((.*)\)$',l)
  assert m;qs.append((m[1],m[2],json.loads(m[3])))
 assert len({q[1] for q in qs})==1
 q=' | '.join('(if "'+'${'+name+'}"=="true" then (. as $r | try ('+expr+') catch $r) else . end)' for name,_,expr in qs)
 line='response if ('+' || '.join('${'+name+'} == true' for name,_,_ in qs)+') && '+qs[0][1]+' then response.json.jq('+json.dumps(q,ensure_ascii=False)+')\n'
 lines[ids[0]:ids[-1]+1]=[line]
 return ''.join(lines).replace('#!date=2026-12-26 04:30','#!date=2026-12-29 22:30',1)
edit('ithome.plugin',ith)
