'use strict';
const test=require('node:test');
const a=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {selectRules,replay,execution}=require('./loon-diagnostics.cjs');
const [w,z,h]=process.argv.slice(2);
if (!w || !z || !h) throw Error('Pass pinned Weibo, LiveBar and Hupu plugin file paths');
const read=(p,f)=>selectRules(readFileSync(p,'utf8'),f);
const weibo=read(w,l=>l.includes('{detail_ad}'));
const live=read(z,l=>l.includes('{fangroup}'));
const hupu=read(h,l=>l.includes('{wet_list_passthrough}')||l.includes('def player23:'));
a.deepEqual([weibo.length,live.length,hupu.length],[1,1,3]);
function run(r,opts,url,body,extra={}){return replay({url,method:'GET',status:200,body:JSON.stringify(body),...extra},r,opts);}
const W='https://api.weibo.cn/2/statuses/container_detail';
const L='https://dingshi2.qiumibao.com/livetext/data/cache/livetext/12/34/';
const H='https://bbs.mobileapi.hupu.com/3/8.2.77/';
const promo={is_ad_card:1,is_detail:true,promotion:{}};
const wA={category:'card',data:{...promo,card_type:222,feedback_button:{}}};
const wB={category:'wboxcard',data:{...promo,card_type:236,wboxParam:{cardData:{ad_video:{}}}}};
const normal={category:'card',data:{...promo,is_ad_card:0,card_type:222,feedback_button:{}}};
const trend={itemid:'top_searching',data:{}};
const page=items=>({pageHeader:{data:{items,other:'keep'}},article:'normal',comments:[1,2]});
const full=page([normal,trend,wA,wB]);
const ad={live_pid:-9,user_chn:'直播',text_url:'https://m.zhibo8.com/appurl/?type=mini_program_type&dest=%2Fpages%2Fcontact%2Fcontact%3Ftype%3Dsiyu'};
const msgs=[{live_pid:-9,user_chn:'直播',text:'normal'}, {...ad,text_url:ad.text_url.replace('siyu','other')}, null, 7, {...ad,user_chn:'其他'}];
const list={data:{ad_flow:[1],list:[{title:'留'}],cursor:'next'}};
const cards={code:'200',success:true,data:{cardList:[{cardType:30},{cardType:31},{cardType:'30'},{cardType:23,title:'unrelated'},{cardType:45}],body:'normal',cursor:'next'}};
const onW={detail_ad:true}, onL={fangroup:true}, onH={forum_ad:true,wet_list_passthrough:true,article_tags:true};
test('已知正文 Rewrite 有记录、Script 明确为空',()=>a.equal(execution({rewrite:[1],script:[],modifiedResponse:true,knownBodyRewrite:true}),'body-rewrite-recorded-script-empty'));
test('未拿到 Script 日志不等于 Script 为空',()=>a.equal(execution({rewrite:[1],modifiedResponse:true,knownBodyRewrite:true}),'script-evidence-missing'));
test('普通 Rewrite 命中不能归因为正文竞争',()=>a.equal(execution({rewrite:[1],script:[],modifiedResponse:true}),'script-empty-cause-unconfirmed'));
test('有 Script 日志不等于 UI 生效',()=>a.equal(execution({rewrite:[1],script:[1]}),'script-recorded'));
test('微博两种广告结构均去除，正文、热搜及正常卡片保留',()=>a.deepEqual(JSON.parse(run(weibo,onW,W+'?id=1',full).body),page([normal,trend])));
test('微博错误 host、路径、尾缀、失败状态及 POST 均不触碰',()=>{
  for(const u of [W.replace('api.weibo.cn','api.weibo.cn.example'),W+'_other',W.replace('/container_detail','/comments')]) a.equal(run(weibo,onW,u,full).matched,0);
  a.equal(run(weibo,onW,W,full,{status:403}).matched,0);
  a.equal(run(weibo,onW,W,full,{method:'POST'}).matched,0);
});
test('微博关闭开关返回原始字节',()=>a.equal(run(weibo,{detail_ad:false},W,full,{body:' '+JSON.stringify(full)+'\n'}).body,' '+JSON.stringify(full)+'\n'));
test('微博异常 JSON、缺路径、缺结构 fail-open',()=>{
  a.equal(run(weibo,onW,W,full,{body:'{not-json'}).body,'{not-json');
  a.deepEqual(JSON.parse(run(weibo,onW,W,{unrelated:1}).body),{unrelated:1});
  const almost={category:'card',data:{...promo,card_type:222}};
  a.deepEqual(JSON.parse(run(weibo,onW,W,page([almost])).body),page([almost]));
});
test('微博与移除热搜的同型 jq 两种顺序一致；重复应用不再变化',()=>{
  const hot={...weibo[0],jq:'.pageHeader.data.items |= map(select(.itemid != "top_searching"))'};
  const before=run([hot,...weibo],onW,W,full).body;
  const after=run([...weibo,hot],onW,W,full).body;
  a.equal(before,after); a.deepEqual(JSON.parse(after),page([normal]));
  a.equal(run([...weibo,hot],onW,W,full,{body:after}).body,after);
});
test('直播吧 page 与 lit_page 均仅去掉 1 条；-9 普通消息与近谐条目保留',()=>{
  for(const p of ['page_10/20.json','lit_page_10/20.json?test=1']) a.deepEqual(JSON.parse(run(live,onL,L+p,[...msgs,ad]).body),msgs);
});
test('直播吧开关关闭、错误路径及非数组不改内容',()=>{
 a.equal(run(live,{fangroup:false},L+'page_10/20.json',[ad]).body,JSON.stringify([ad]));
 a.equal(run(live,onL,L+'pages_10/20.json',[ad]).matched,0);
 a.deepEqual(JSON.parse(run(live,onL,L+'page_10/20.json',{msgs:[ad]}).body),{msgs:[ad]});
});
test('湿乎乎 177，不论 query 位置，列表正文均放行',()=>{
 for(const q of ['topic_id=177','page=1&topic_id=177','topic_id=177&page=1','page=1&topic_id=177&tab_type=2']) a.equal(run(hupu,onH,H+'topics/getTopicThreads?'+q,list).matched,0);
});
test('1770/192/缺参数继续既有规则；关放行开关恢复原规则',()=>{
 for(const [q,s] of [['?topic_id=1770',onH],['?topic_id=192',onH],['',onH],['?topic_id=177',{...onH,wet_list_passthrough:false}]]){
   const x=run(hupu,s,H+'topics/getTopicThreads'+q,list);
   a.equal(x.matched,1); a.deepEqual(JSON.parse(x.body),{data:{...list.data,ad_flow:[]}});
 }
});
test('虎扑 refactor 只去除数字 30/31，保留字符串 30、普通 23、正文与游标',()=>{
 const x=run(hupu,onH,H+'threads/refactor/100',cards);
 a.deepEqual(JSON.parse(x.body),{...cards,data:{...cards.data,cardList:cards.data.cardList.slice(2)}});
});
test('虎扑标签关闭、失败 JSON、非 refactor 一律不执行删除',()=>{
 const url=H+'threads/refactor/100';
 a.equal(run(hupu,{...onH,article_tags:false},url,cards).matched,0);
 const bad={...cards,success:false};
 a.deepEqual(JSON.parse(run(hupu,onH,url,bad).body),bad);
 a.equal(run(hupu,onH,H+'threads/100',cards).matched,0);
});
