const assert=require('assert'), vm=require('vm'),{transform,hideArticleModules}=require('./article-ui.js');
let count=0;function eq(a,b){assert.deepStrictEqual(a,b);count++;}
class El{
 constructor(tag,t='',children=[],attrs={}){this.tag=tag;this.t=t;this.children=children;this.attrs=attrs;this.style={setProperty:(k,v)=>{this.hidden=k==='display'&&v==='none'}};for(const c of children)c.parentElement=this;}
 get textContent(){return this.t+this.children.map(x=>x.textContent).join('')}
 matches(s){return s.split(',').some(x=>x.trim()===this.tag||x.trim()==='[role=button]'&&this.attrs.role==='button')}
 querySelectorAll(s){return this.children.flatMap(x=>[...(x.matches(s)?[x]:[]),...x.querySelectorAll(s)])}
 querySelector(s){return s==="#js_content"?this.children.find(x=>x.attrs.id==="js_content")||null:this.querySelectorAll(s)[0]||null}
 contains(x){return this===x||this.children.some(y=>y.contains(x))}
 closest(s){return this.matches(s)?this:this.parentElement?.closest(s)||null}
 hasAttribute(k){return k in this.attrs}
 setAttribute(k,v){this.attrs[k]=v}
}
function fixture(){const e=(...x)=>new El(...x),normal=e('p','正文正常段落'),promo1=e('p','DY“如风说梦幻”直播时间：周一'),img=e('p','',[e('img')]),promo2=e('p','梦幻玩家人人都是分析师，送上了50点卡'),h=e('p','',[e('strong','近期头条回顾，点击直接阅读 ▼')]),links=e('p','',[e('a','文章标题')]),f=e('p','点击左下角“阅读原文”查看“历史内容”'),body=e('div','',[normal,promo1,img,promo2,h,links,f],{id:'js_content'}),reward=e('button','',[e('span','喜欢作者')]),album=e('div','',[e('span','梦幻大事件·目录'),e('span','上一篇文章'),e('span','下一篇文章')]),ai=e('button','AI摘要'),reply=e('div','留言10'),doc=e('html','',[body,reward,album,ai,reply]);return{doc,normal,promo1,img,promo2,h,links,f,body,reward,album,ai,reply};}
for(const flag of ['recap','promo','reward','album','ai']){
 let x=fixture();hideArticleModules(x.doc,{[flag]:true});
 const groups={recap:['h','links','f'],promo:['promo1','img','promo2'],reward:['reward'],album:['album'],ai:['ai']};
 for(const [k,names] of Object.entries(groups))for(const name of names)eq(Boolean(x[name].hidden),k===flag);
 eq(Boolean(x.normal.hidden),false);eq(Boolean(x.reply.hidden),false);eq(Boolean(x.body.hidden),false);
}
let x=fixture();x.f.t='结束段落';hideArticleModules(x.doc,{recap:true});eq(Boolean(x.h.hidden),false);eq(Boolean(x.links.hidden),false);
let base='<html><body><div id="js_content">样本正文</div></body></html>',url='https://mp.weixin.qq.com/s?x=1',a={wechat_html_recap:true};
let result=transform(url,200,base,a,{});eq(result.includes('data-loon-wx-ui-v2'),true);eq(transform(url,200,result,a,{}),result);eq(transform(url,200,base,{},{}),base);eq(transform(url,403,base,a,{}),base);eq(transform(url.replace('/s?','/mp/author?'),200,base,a,{}),base);eq(transform(url,200,'BSDIFF40',a,{}),'BSDIFF40');eq(transform(url,200,'<html><body>no article</body></html>',a,{}),'<html><body>no article</body></html>');
let injected=result.match(/<script data-loon-wx-ui-v2>([\s\S]*?)<\/script>/)[1];new vm.Script(injected);count++;
console.log('HTML simulated assertions',count);
