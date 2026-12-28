"""Static selector contract on synthetic elements and real HTML (not rendering)."""
from lxml import html
from pathlib import Path
import json,subprocess,re,sys
S=Path(__file__).parent/'wechat-ui-v1.0.js'
groups=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require(process.argv[1]).GROUPS))',str(S)],text=True))
src='''<html><head></head><body id="activity-detail"><div id="js_content"><p id="normal">normal text</p><mp-common-miniprogram id="mini" data-pluginname="insertminiprogram" data-miniprogram-type="card">mini content</mp-common-miniprogram><mp-common-miniprogram id="normal-mini" data-miniprogram-type="text">link</mp-common-miniprogram></div><div id="js_top_ad_area">ad</div><div id="js_more_wait_nominate_area">more</div><div id="js_related_news_flow_area">related</div><button id="like">like</button><button id="reply">reply</button><button id="share">share</button><div id="payment">payment</div><div id="album" class="album_read_card"></div><span id="js_ai_summary_entry" class="rich_media_meta_ai_summary"></span><div id="relateddynamic" class="related_news_flow_root"></div><div id="moredynamic" class="more_wait_nominate_wrapper"></div><div id="reward" class="reward_area reward_area_primary"></div><div id="bottomad" class="ad_area"></div><div id="bottommpad" class="mpda_bottom_container"></div><div id="summarybubble" class="ai-summary-bubble-wrp"></div><div id="identity" class="praise_guide_popover__outer"></div><div id="replyguide" class="discuss_reply_guide"></div><div id="inputguide" class="js_bottom_input_ph_popover comment__push__ph_popover"></div></body></html>'''
expected={'wx_album':['album'],'wx_ai':['js_ai_summary_entry','summarybubble'],'wx_related':['js_related_news_flow_area','relateddynamic'],'wx_more':['js_more_wait_nominate_area','moredynamic'],'wx_reward':['reward'],'wx_mini':['mini'],'wx_ads':['js_top_ad_area','bottomad','bottommpad'],'wx_identity':['identity'],'wx_reply_guide':['replyguide'],'wx_input_guide':['inputguide']}
def compile_selector(s):
  # Deliberately supports only this release's known selector subset; reject new syntax.
  toks=s.split();xp=''
  for tok in toks:
    m=re.match(r'^[a-zA-Z][a-zA-Z0-9-]*',tok);tag=m.group() if m else '*';part=tok[len(tag):] if m else tok;cond=[]
    while part:
      m=re.match(r'^([.#])([a-zA-Z0-9_-]+)',part)
      if m:
        kind,v=m.groups();cond.append('@id="'+v+'"' if kind=='#' else 'contains(concat(" ",normalize-space(@class)," ")," '+v+' ")');part=part[m.end():];continue
      m=re.match(r'^\[([a-zA-Z0-9_-]+)="([a-zA-Z0-9_-]+)"\]',part)
      if m:
        k,v=m.groups();cond.append('@'+k+'="'+v+'"');part=part[m.end():];continue
      raise ValueError(part)
    xp+='//'+tag+''.join('['+c+']' for c in cond)
  return xp
t=html.fromstring(src);count=0
for i in range(2**len(groups)):
 enabled=[k for j,k in enumerate(groups) if i&(1<<j)]
 selected=set()
 for k in enabled:
  for s in groups[k]: selected.update(x.get('id') for x in t.xpath(compile_selector('#activity-detail '+s)))
 assert selected==set(sum((expected[k] for k in enabled),[])),(enabled,selected);count+=1
real=[]
for path in sys.argv[1:]:
 t=html.parse(path);counts={}
 for key,selectors in groups.items():
  nodes=set(e for s in selectors for e in t.xpath(compile_selector('#activity-detail '+s)))
  counts[key]=len(nodes)
  assert not any(e.get('id') in ['js_content','js_article_bottom_bar','js_bar_like_btn','js_bar_comment_btn','js_bar_share_btn'] for e in nodes)
 assert len(t.xpath('//*[@id="js_content"]'))==1
 real.append(counts)
print(json.dumps({'static_selector_combinations':count,'real_static_match_counts':real,'rendering':'not tested in browser/phone'}))
