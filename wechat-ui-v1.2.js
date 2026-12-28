/* Original response-only Loon UI filter. CSS allowed by observed article CSP.
 * Does not extract tokens, execute page scripts, request external URLs, or change CSP.
 * Only exact /s HTTP200 full article documents. */
(function() {
  "use strict";
  const GROUPS = Object.freeze({
    wx_album: ['.album_read_card'],
    wx_ai: ['#js_ai_summary_entry','.rich_media_meta_ai_summary','.ai-summary-bubble-wrp'],
    wx_related: ['#js_related_news_flow_area','.related_news_flow_root','.related_news_flow_wrapper'],
    wx_more: ['#js_more_wait_nominate_area','.more_wait_nominate_wrapper'],
    wx_reward: ['.reward_area.reward_area_primary'],
    wx_mini: ['#js_content mp-common-miniprogram[data-pluginname="insertminiprogram"][data-miniprogram-type="card"]','#js_content .js_weapp_display_element[data-miniprogram-type="card"][data-pluginname="insertminiprogram"]'],
    wx_ads: ['#js_top_ad_area','#js_tail_video_ad_area','.ad_area','.mpda_bottom_container'],
    wx_identity: ['.praise_guide_popover__outer'],
    wx_reply_guide: ['.discuss_reply_guide'],
    wx_input_guide: ['.js_bottom_input_ph_popover.comment__push__ph_popover']
  });
  const MARKER = 'data-loon-wechat-ui-v12';
  const enabled = v => v === true || v === 1 || v === 'true' || v === '1';
  // Exact source ranges inside the verified author's article; abort on malformed HTML.
  const VOID = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
  function parseBodyRange(body) {
    const start = /<div\b(?=[^<>]*\bid\s*=\s*["']js_content["'])[^<>]*>/i.exec(body);
    if(!start)return null;
    const tags=/<(?:!--[\s\S]*?--|\/?[a-zA-Z][\w:-]*(?:\s+(?:[^<>"']|"[^"]*"|'[^']*')*)?\s*\/?)>/g;
    tags.lastIndex=start.index+start[0].length;
    const root={tag:'div',start:start.index,openEnd:tags.lastIndex,children:[]};
    let stack=[root],m,limit=Math.min(body.length,root.openEnd+2*1024*1024),n=0;
    while((m=tags.exec(body))&&m.index<limit&&++n<25000){
      if(m[0].startsWith('<!--'))continue;
      const k=/^<(\/?)([\w:-]+)/.exec(m[0]);if(!k)return null;
      const tag=k[2].toLowerCase();if(tag==='script'||tag==='style')return null;
      if(k[1]==='/'){
        const node=stack.pop();if(!node||node.tag!==tag)return null;
        node.closeStart=m.index;node.end=tags.lastIndex;
        if(!stack.length)return root;
      }else{
        const node={tag,start:m.index,openEnd:tags.lastIndex,children:[]};stack[stack.length-1].children.push(node);
        if(VOID.has(tag)||/\/\s*>$/.test(m[0])){node.closeStart=node.end=tags.lastIndex;}else stack.push(node);
      }
    }
    return null;
  }
  const textOf = (b,n) => b.slice(n.openEnd,n.closeStart).replace(/<!--[\s\S]*?-->/g,'').replace(/<[^<>]*>/g,'').replace(/&nbsp;|&#160;|&#xA0;/gi,' ').replace(/&quot;|&#34;/gi,'"').replace(/&amp;/gi,'&').replace(/[\s\u200b\ufeff]+/g,'');
  const countTag=(node,tag)=>(node.tag===tag?1:0)+node.children.reduce((s,x)=>s+countTag(x,tag),0);
  function authorRanges(body,args){
    if(!enabled(args.wx_author_promo)&&!enabled(args.wx_author_recap))return [];
    // Exact official page author, never match a mention within article prose.
    if(!/<a\b(?=[^<>]*\bid\s*=\s*["']js_name["'])[^<>]*>\s*(?:如风爱梦幻|如风说梦幻)\s*<\/a>/i.test(body))return [];
    const root=parseBodyRange(body);if(!root||!root.children.length)return [];
    const main=root.children[0];if(main.tag!=='section'||main.children.length<5)return [];
    const nodes=main.children,tx=nodes.map(x=>textOf(body,x)),ranges=[];
    const pureImage=i=>i>=0&&i<nodes.length&&tx[i]===''&&countTag(nodes[i],'img')===1&&countTag(nodes[i],'a')===0;
    const add=i=>{const x=nodes[i];if(x)ranges.push([x.start,x.end]);};
    if(enabled(args.wx_author_promo)){
      // The top graphic is removable only when directly adjacent to both known promotion lines.
      if(pureImage(0)&&/^★?成为如风的VIP读者[:：]$/.test(tx[1]||'')&&(/^点击上方蓝字/.test(tx[2]||'')&&(tx[2]||'').includes('设置星标'))){add(0);add(1);add(2);}
      for(let i=0;i<nodes.length-2;i++){
        if(!/^DY[“"「]?如风说梦幻[”"」]?直播时间[:：]/.test(tx[i])||!pureImage(i+1)||!/^梦幻玩家人人都是分析师/.test(tx[i+2])||!(tx[i+2]||'').includes('50点卡的红包'))continue;
        add(i);add(i+1);add(i+2);
        // A preceding author-announcement and image-only template are also removable together.
        if(i>0&&/^老号《如风说梦幻》被封，全新公众号《如风爱梦幻》重新起航/.test(tx[i-1])&&(tx[i-1]||'').includes('多转发下内容')){
          add(i-1);
          if(i>2&&tx[i-2]===''&&countTag(nodes[i-2],'img')===0&&pureImage(i-3)){add(i-2);add(i-3);}
          else if(i>1&&pureImage(i-2))add(i-2);
        }
      }
    }
    if(enabled(args.wx_author_recap)){
      for(let i=0;i<nodes.length-1;i++){
        if(/^近期头条回顾[，,]?点击直接阅读/.test(tx[i])&&tx[i].length<1400&&countTag(nodes[i],'a')>=3&&countTag(nodes[i],'img')===0&&/^点击左下角[“"「]?阅读原文[”"」]?查看[“"「]?历史内容[”"」]?$/.test(tx[i+1])){add(i);add(i+1);}
      }
    }
    return Array.from(new Map(ranges.map(r=>[r[0],r])).values()).sort((a,b)=>b[0]-a[0]);
  }
  function hideAuthor(body,args){
    if(!args||typeof args!=='object')return body;
    const rs=authorRanges(body,args);
    for(const [start,end] of rs)body=body.slice(0,start)+body.slice(end);
    return body;
  }


  function hidePlatformSeeds(body,args) {
    if(!args||typeof args!=='object')return body;
    // Exact renderer UI-only gate present in both captured article responses.
    // Do not rewrite payment/authorization functions or any security headers.
    if(enabled(args.wx_ai)){
      const lead="function getAiSummaryPermissionAsync(expKey) {";
      if(body.split(lead).length===2 && body.includes("getAiSummaryPermissionAsync('ai_summary_top')") &&
         body.includes("entry.id = 'js_ai_summary_entry'")){
        const patch=lead+"\n      if(expKey==='ai_summary_top') return Promise.resolve(false); /* loon-wx-ai-ui */";
        if(!body.includes('/* loon-wx-ai-ui */'))body=body.replace(lead,patch);
      }
    }
    // Album navigation requires at least one link; remove only the two optional display-link values,
    // on the captured ordinary, non-pay article schema. Retain identity/title/album ID and all paid data.
    if(enabled(args.wx_album) && /\bis_pay_subscribe\s*:\s*['"]0['"]\s*\*\s*1/.test(body)){
      const starts=[...body.matchAll(/\bappmsgalbuminfo\s*:\s*\{/g)];
      if(starts.length===1){
        const st=starts[0].index+starts[0][0].length-1;let depth=0,q='',esc=false,end=-1;
        for(let i=st;i<Math.min(body.length,st+32768);i++){
          const c=body[i];if(q){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===q)q='';continue;}
          if(c==="'"||c==='"'){q=c;continue;}
          if(c==='{')depth++;else if(c==='}'&&--depth===0){end=i+1;break;}
        }
        if(end>st){
          const value=body.slice(st,end);
          // Exclude novel/paid album shapes and reject any ambiguous field count.
          const pattern=/\b(pre_article_link|next_article_link)\s*:\s*'(?:[^'\\]|\\.)*'/g;
          const hits=[...value.matchAll(pattern)];
          if(/\balbum_id_str\s*:/.test(value)&&hits.length===2&&hits[0][1]!==hits[1][1]&&
             !/\b(?:pre_novel_path|next_novel_path|novel_path)\s*:\s*'[^']+'/.test(value)){
             const nv=value.replace(pattern,(_,k)=>k+": ''");
             body=body.slice(0,st)+nv+body.slice(end);
          }
        }
      }
    }
    return body;
  }

  function style(args) {
    if (!args || typeof args !== 'object' || Array.isArray(args)) return '';
    const rules = [];
    for (const name of Object.keys(GROUPS)) if (Object.prototype.hasOwnProperty.call(args,name) && enabled(args[name])) {
      rules.push('/* '+name+' */\n'+GROUPS[name].map(s=>'#activity-detail '+s).join(',\n')+'{display:none!important;}');
    }
    return rules.join('\n');
  }
  function transform(url,status,body,args,headers) {
    if (status !== 200 || typeof url !== 'string' || !/^https:\/\/mp\.weixin\.qq\.com\/s(?:\?|$)/i.test(url) ||
        typeof body!=='string' || body.length>8*1024*1024 || body.includes(MARKER)) return body;
    if (headers && typeof headers==='object') {
      const typeKey=Object.keys(headers).find(k=>k.toLowerCase()==='content-type');
      if(typeKey && !/^text\/html(?:\s*;|$)/i.test(String(headers[typeKey])))return body;
    }
    if (!/^\s*(?:<!doctype\s+html[^>]*>\s*)?<html(?:\s|>)/i.test(body) || !/<\/body\s*>/i.test(body) ||
        !/\bid\s*=\s*(?:"activity-detail"|'activity-detail'|activity-detail(?=\s|>))/i.test(body) ||
        !/\bid\s*=\s*(?:"js_content"|'js_content'|js_content(?=\s|>))/i.test(body))return body;
    // Own previous marker only, never touch original styles. Prevent stale double styling.
    body=body.replace(/\n<style data-loon-wechat-ui-v1="1">[\s\S]*?<\/style>\n/,"");
    const head=/<head(?:\s[^>]*)?>/i.exec(body);
    if (!head || head.index>16384) return body;
    body=hideAuthor(body,args); body=hidePlatformSeeds(body,args); const css=style(args); if (!css) return body;
    // Inject immediately after the real initial head; no JS and no security policy changes.
    const at=head.index+head[0].length;
    return body.slice(0,at)+'\n<style '+MARKER+'="1">\n'+css+'\n</style>\n'+body.slice(at);
  }
  if (typeof module!== 'undefined' && module.exports) {module.exports={GROUPS,MARKER,style,transform,authorRanges,hideAuthor,hidePlatformSeeds};return;}
  if (typeof $done!=='function')return;
  try {
    const body=$response.body, out=transform($request.url,Number($response.status??$response.statusCode),body,$argument,$response.headers);
    $done(out===body?{}:{body:out});
  } catch (_) { $done({}); }
})();
