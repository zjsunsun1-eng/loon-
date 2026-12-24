/* WeChat public article HTML only. No network requests or credential access. */
(function(){
"use strict";
function hideArticleModules(doc,opts) {
  const norm=s=>String(s||"").replace(/\s+/g,"").trim();
  const text=e=>norm(e.textContent);
  const hide=e=>{if(e && !e.hasAttribute("data-loon-wx-hidden")){e.setAttribute("data-loon-wx-hidden","1"); e.style.setProperty("display","none","important");}};
  const content=doc.querySelector("#js_content");
  if(!content)return;
  function blocks(marker,finish,eligible){
    const candidates=Array.from(content.querySelectorAll("p,div,section,span,strong"));
    const starts=candidates.filter(e=>marker(text(e))&&!Array.from(e.children).some(c=>marker(text(c))));
    const ends=candidates.filter(e=>finish(text(e))&&!Array.from(e.children).some(c=>finish(text(c))));
    for(const start of starts) for(const end of ends){
      if(start===end)continue;
      let parent=start.parentElement;
      for(let depth=0;parent&&content.contains(parent)&&depth<8;depth++,parent=parent.parentElement){
        if(!parent.contains(end))continue;
        let a=start,b=end;
        while(a.parentElement!==parent&&a.parentElement)a=a.parentElement;
        while(b.parentElement!==parent&&b.parentElement)b=b.parentElement;
        if(a===b)continue;
        const kids=Array.from(parent.children),i=kids.indexOf(a),j=kids.indexOf(b);
        if(i<0||j<i||j-i>20)continue;
        const range=kids.slice(i,j+1),joined=range.map(text).join("");
        if(joined.length>2200||!eligible(range,joined))continue;
        range.forEach(hide);return;
      }
    }
  }
  if(opts.recap)blocks(t=>/^近期头条回顾[，,]?点击直接阅读[▼▽]?$/.test(t),t=>/^点击左下角[“"「]?阅读原文[”"」]?查看[“"「]?历史内容[”"」]?$/.test(t),
    (range,joined)=>range.slice(1,-1).some(e=>e.querySelectorAll("a,mp-common-profile").length>0||e.matches("a,mp-common-profile"))&&joined.includes("头条回顾"));
  if(opts.promo)blocks(t=>/^DY[“"「]?如风说梦幻[”"」]?直播时间[:：]/.test(t),t=>t.includes("梦幻玩家人人都是分析师")&&t.includes("50点卡"),
    (range,joined)=>range.some(e=>e.matches("img")||e.querySelector("img"))&&joined.includes("直播时间"));
  // Locate the smallest matching node; do not hide body text or interaction rows.
  const outside=Array.from(doc.querySelectorAll("button,a,div,section,span,[role=button]")).filter(e=>!content.contains(e)&&!e.contains(content));
  if(opts.reward)for(const e of outside){
    if(text(e)==="喜欢作者"&&!Array.from(e.children).some(c=>text(c)==="喜欢作者")) {
      const parent=e.closest("button,[role=button],a")||e;
      if(text(parent)==="喜欢作者")hide(parent);
    }
  }
  if(opts.album)for(const e of outside){
    const t=text(e);
    const match=x=>x.length<350&&x.includes("梦幻大事件")&&x.includes("目录")&&(x.includes("上一篇")||x.includes("下一篇"));
    if(match(t)&&!Array.from(e.children).some(c=>match(text(c))))hide(e);
  }
  if(opts.ai)for(const e of outside){
    if(text(e)==="AI摘要"&&!Array.from(e.children).some(c=>text(c)==="AI摘要"))hide(e.closest("button,[role=button],a")||e);
  }
}
function enabled(x){return x===true||x===1||x==="1"||x==="true";}
function transform(url,status,body,args,headers){
  if(status!==200||!/^https:\/\/mp\.weixin\.qq\.com\/s(?:\?|$)/.test(url)||typeof body!=="string"||body.length>8*1024*1024)return body;
  if(!/<html(?:\s|>)/i.test(body)||!/<\/body\s*>/i.test(body)||!/(?:id\s*=\s*["']js_content["']|id\s*=\s*js_content\b)/i.test(body))return body;
  if(body.includes("data-loon-wx-ui-v2"))return body;
  const opts={recap:enabled(args.wechat_html_recap),promo:enabled(args.wechat_html_promo),reward:enabled(args.wechat_html_reward),album:enabled(args.wechat_html_album),ai:enabled(args.wechat_html_ai)};
  if(!Object.values(opts).some(Boolean))return body;
  // Do not weaken CSP or change request headers; if inline JS is forbidden the browser safely ignores it.
  const script="<script data-loon-wx-ui-v2>(function(){const f="+hideArticleModules.toString()+";const o="+JSON.stringify(opts)+";function run(){try{f(document,o)}catch(e){}}run();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});let timer;const mo=new MutationObserver(function(){clearTimeout(timer);timer=setTimeout(run,120)});try{mo.observe(document.documentElement,{childList:true,subtree:true});setTimeout(function(){mo.disconnect();clearTimeout(timer)},30000)}catch(e){};})();<\/script>";
  return body.replace(/<\/body\s*>/i,match=>script+match);
}
if(typeof module!=="undefined"&&module.exports){module.exports={transform,hideArticleModules};return;}
if(typeof $done!=="function")return;
try{
  const b=$response.body, a=typeof $argument==="object"&&$argument!==null?$argument:{};
  const out=transform($request.url,Number($response.status??$response.statusCode),b,a,$response.headers);
  $done(out===b?{}:{body:out});
}catch(e){$done({});}
})();
