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
  const MARKER = 'data-loon-wechat-ui-v1';
  const enabled = v => v === true || v === 1 || v === 'true' || v === '1';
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
    const head=/<head(?:\s[^>]*)?>/i.exec(body);
    if (!head || head.index>16384) return body;
    const css=style(args); if (!css) return body;
    // Inject immediately after the real initial head; no JS and no security policy changes.
    const at=head.index+head[0].length;
    return body.slice(0,at)+'\n<style '+MARKER+'="1">\n'+css+'\n</style>\n'+body.slice(at);
  }
  if (typeof module!== 'undefined' && module.exports) {module.exports={GROUPS,MARKER,style,transform};return;}
  if (typeof $done!=='function')return;
  try {
    const body=$response.body, out=transform($request.url,Number($response.status??$response.statusCode),body,$argument,$response.headers);
    $done(out===body?{}:{body:out});
  } catch (_) { $done({}); }
})();
