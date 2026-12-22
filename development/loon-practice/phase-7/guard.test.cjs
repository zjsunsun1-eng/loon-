'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),X=require('./guard.cjs');
const {base,next,L,P,listKeys,postKeys,args,run}=X;
const feed={code:0,nextPage:'keep',listElements:[{type:'news',title:'正常资讯',author:'作者',image:'图',id:'8383'},{adCategory:'fixture-paid'},{title:'近期热销推荐'},{type:'game_topic_list',blockPosition:9}]};
const demoPost={code:0,post:{author:{name:'作者'},commentCount:9,ordinaryPicture:'https://example.test/x.png',comments:[{text:'评论'}],gameInfo:{name:'test'},widgetsName:['正常','游戏卡片'],contentInHtml:'<p>普通正文<img src="https://example.test/x.png"/></p><p class="appGameBuyCardIframe">推广</p><p>欢迎加入《示例》交流群：<a href="https://qm.qq.com/fiction">进群</a></p><video src="https://example.test/v.mp4"></video>'}};
const list=(data=feed,req=JSON.stringify({listName:'1_头条列表'}),url=L)=>({url,req,body:JSON.stringify(data)});
const post=(data=demoPost,url=P)=>({url,body:JSON.stringify(data)});
const eq=(a,b)=>assert.equal(a,b);
test('32 detail switch masks match frozen outputs; preserve author/comment/picture metadata',()=>{
 for(let k=0;k<32;k++){
  const cc=post(),a=run(base,cc,args(postKeys,k)),b=run(next,cc,args(postKeys,k));eq(a,b);
  const p=JSON.parse(b).post;
  assert.deepEqual(p.author,demoPost.post.author);
  assert.deepEqual(p.comments,demoPost.post.comments);
  assert.equal(p.ordinaryPicture,demoPost.post.ordinaryPicture);
  assert.ok(p.contentInHtml.includes('普通正文')&&p.contentInHtml.includes('https://example.test/x.png')&&p.contentInHtml.includes('<video '));
 }
});
test('8 list masks match frozen outputs; ordinary news and metadata retained',()=>{
 for(let k=0;k<8;k++){
  const q=list();const s=run(next,q,args(listKeys,k));eq(s,run(base,q,args(listKeys,k)));
  const p=JSON.parse(s);assert.equal(p.nextPage,'keep');assert.deepEqual(p.listElements[0],feed.listElements[0]);
 }
});
test('comments protected via both independent checks',()=>{
 for(const q of [list({...feed,commentSetting:{} }),list(feed,JSON.stringify({listName:'评论列表'}))])
 eq(run(next,q,args(listKeys,7)),q.body);
});
test('ad-only nonempty fallback',()=>{const q=list({code:0,listElements:[{adCategory:1}]});eq(run(next,q,args(listKeys,4)),q.body);});
test('related emptying is independent and unchanged',()=>{const q=list(feed,JSON.stringify({listName:'相关内容列表',contentUrl:'fixture://post'}));const s=JSON.parse(run(next,q,args(listKeys,1)));assert.deepEqual(s.listElements,[]);eq(s.nextPage,'keep');});
test('Promo iframe removed, ordinary image/video remains',()=>{const q=post(), p=JSON.parse(run(next,q,args(postKeys,4))).post;assert.ok(!p.contentInHtml.includes('appGameBuyCardIframe')&&p.contentInHtml.includes('img src')&&p.contentInHtml.includes('<video '));});
for(const url of ['https://example.test/@/postPage/index/','https://router.gamersky.com.evil.test/@/postPage/index/','https://router2.gamersky.com/foo/@/postPage/index/','https://router.gamersky.com.nope/@/lists/getListElements/','https://router-web.gamersky.com/@/postPage/index/','https://router.gamersky.com/@/postPage/indexx/','file:///router.gamersky.com/@/postPage/index/','https://router.gamersky.com/@/adSystem/ad/getAdInPostPage']){
 test('outside declared scope '+url,()=>{const q=post(demoPost,url);eq(run(next,q,args(postKeys,31)),q.body);});
}
test('captured 200 string accepted and non-200 rejected',()=>{
 const q=post();const s=run(next,{...q,status:'200'},args(postKeys,31));eq(s,run(base,q,args(postKeys,31)));
 for(const status of [204,206,404,503,'other-status'])eq(run(next,{...q,status},args(postKeys,31)),q.body);
});
test('malformed body, missing request context and business error pass unchanged',()=>{
 for(const q of [{url:P,body:'broken'},list(feed),list(feed,'wrong-json'),post({code:1,post:demoPost.post}),post({code:0,post:[]})]){
  if(q.req&&q.req.includes('头条列表'))continue;
  eq(run(next,q,args(postKeys,31)),q.body);
 }
 const q=list();q.req=undefined;eq(run(next,q,args(listKeys,7)),q.body);
});
test('repeat and second-pass idempotence on chosen fixtures only',()=>{
 for(const [q,a] of [[list(),args(listKeys,7)],[post(),args(postKeys,31)]]){
  const s=run(next,q,a);eq(run(next,q,a),s);eq(run(next,{...q,body:s},a),s);
 }
});
test('documented legacy false-marker risk: preserve policy in this candidate',()=>{
 const q=list({code:0,listElements:[{title:'control'},{title:'typed risk',adCategory:false}]});
 const a=run(base,q,args(listKeys,4)),b=run(next,q,args(listKeys,4));eq(a,b);eq(JSON.parse(b).listElements.length,1);
});
if(process.env.RUN_BENCH==='1'){
 const body=JSON.stringify({code:0,post:{contentInHtml:'text'.repeat(260000)}});
 const c={url:'https://example.test/foreign',body}, times=[[],[]];
 for(let i=0;i<20;i++)for(const p of i%2?[1,0]:[0,1]){
   const a=process.hrtime.bigint();eq(run([base,next][p],c,args(postKeys,31)),body);
   if(i>=5)times[p].push(Number(process.hrtime.bigint()-a)/1e6);
 }
 const median=x=>Number(x.sort((a,b)=>a-b)[7].toFixed(3));
 console.log('BENCH',JSON.stringify({bytes:Buffer.byteLength(body),foreign_route_early_rejection_only:true,medians_ms:times.map(median),samples_per_arm:15}));
}
test('statusCode alternate name and missing status use explicit callback contract',()=>{
  const vm=require('node:vm'), candidate=new vm.Script(X.cand),q=post();
  const direct=(actual)=>{
    let n=0,out;
    candidate.runInNewContext({$request:{url:q.url},$response:{...actual,body:q.body},$argument:args(postKeys,31),$done:r=>{n++;out=r.body??q.body;}},{timeout:1000});
    assert.equal(n,1);return out;
  };
  assert.equal(direct({statusCode:200}),run(next,q,args(postKeys,31)));
  assert.equal(direct({}),q.body);
  assert.equal(direct({status:503,statusCode:200}),q.body);
});
