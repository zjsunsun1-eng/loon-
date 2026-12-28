const f=require('./wechat-ui-v1.2.js'),assert=require('node:assert/strict'),fs=require('node:fs');
const url='https://mp.weixin.qq.com/s?x=1',hdr={'content-type':'text/html; charset=utf-8'};
const synthetic='<html><head></head><body id="activity-detail"><a id="js_name">如风爱梦幻</a><div id="js_content"><section><section><img src="top"></section><p>★成为如风的VIP读者：</p><p>点击上方蓝字 设置星标</p><p>大家好，正常内容</p><section><img src="normal">正文</section><section><img src="qr"></section><p></p><p>老号《如风说梦幻》被封，全新公众号《如风爱梦幻》重新起航，多转发下内容</p><p>DY“如风说梦幻”直播时间：周一至周五</p><section><img src="promo"></section><section>梦幻玩家人人都是分析师，送上了50点卡的红包！</section><section>近期头条回顾，点击直接阅读<a href="1">甲</a><a href="2">乙</a><a href="3">丙</a></section><p>点击左下角“阅读原文”查看“历史内容”</p></section></div><button id="js_bar_like_btn">点赞</button></body></html>';
let count=0;const ok=(x,m)=>{assert.ok(x,m);count++};const keys=[...Object.keys(f.GROUPS),'wx_author_promo','wx_author_recap'];
for(let i=0;i<4096;i++){
 const a=Object.fromEntries(keys.map((k,j)=>[k,!!(i&(1<<j))])),r=f.transform(url,200,synthetic,a,hdr);
 ok(r.includes('正常内容')&&r.includes('正文')&&r.includes('点赞'),'normal preserved');
 ok(r.includes('VIP读者')===!a.wx_author_promo,'promo switch');
 ok(r.includes('近期头条回顾')===!a.wx_author_recap,'recap switch');
 for(const k of Object.keys(f.GROUPS))ok(r.includes('/* '+k+' */')===a[k],k);
 ok(f.transform(url,200,r,a,hdr)===r,'idempotent');
}
const all=Object.fromEntries(keys.map(k=>[k,true]));
for (const s of [synthetic.replace('如风爱梦幻','other author'),synthetic.replace('id="js_name"','id="author"')]){
 const a=f.transform(url,200,s,{wx_author_promo:true,wx_author_recap:true},hdr);ok(a===s,'author guard');
}
for(const i of [211,587]){
 let s=fs.readFileSync('/tmp/har1501/article'+i+'.html','utf8').replace(/\n<style data-loon-wechat-ui-v1="1">[\s\S]*?<\/style>\n/,'');
 for(const [p,r] of [[false,false],[true,false],[false,true],[true,true]]){
  const a={wx_author_promo:p,wx_author_recap:r};
  const rs=f.authorRanges(s,a);const out=f.transform(url,200,s,a,hdr);ok(rs.length===(p?9:0)+(r?2:0),'actual ranges '+i);
  const sourceWithout=s;const expected=rs.reduce((b,[a,e])=>b.slice(0,a)+b.slice(e),s);ok(out===expected,'exact range removal only');ok(f.transform(url,200,out,a,hdr)===out,'real idempotent');
 }
 fs.writeFileSync('/tmp/wx12/article'+i+'.out',f.transform(url,200,s,all,hdr));
}
const har=JSON.parse(fs.readFileSync('/tmp/har1501/latest.har','utf8')).log.entries;let changed=0;
for (const e of har){
 const c=e.response.content,b=c.encoding==='base64'?Buffer.from(c.text||'','base64').toString('utf8'):c.text||'';
 const h=Object.fromEntries(e.response.headers.map(x=>[x.name,x.value]));
 const out=f.transform(e.request.url,e.response.status,b,all,h);if(out!==b)changed++;else ok(out===b,'unchanged');}
ok(changed===2,'only real /s responses');
console.log(JSON.stringify({assertions:count,combos:4096,real_requests:har.length,changed,unmodified:har.length-changed}));
