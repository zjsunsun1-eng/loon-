'use strict';
const assert=require('node:assert/strict');
const {run}=require('./recommend-score.lab.cjs');
const a=(mode='feed',patch={})=>({url:'https://hupu-lab.example/'+mode,scope:'offline-synthetic',method:'GET',status:200,complete:true,writers:1,coding:'identity',mime:'application/json',...patch});
const paid=(slot='recommend-feed',p={})=>({kind:'paid_placement',slot,proof:{seller:'lab-sponsor',paid:true,disclosure:'sponsored-placement'},safety:{officialEvent:false,communityEvent:false,required:false},...p});
const j=JSON.stringify;
const feed=(rows,p={})=>j({schema:'synthetic-hupu-v1',success:true,result:{ad_flow:rows,ad_poster:{is_ad:1},ad_inside_pop:{is_ad:1},cursor:'c',...p}});
const comp=(rows,code='match')=>({code,data:{eventInfo:rows}});
const score=(components,page='nba.news')=>j({schema:'synthetic-hupu-v1',success:true,result:{adPageId:page,components}});
const apply=(mode,body,flags={[mode]:true},opts={})=>run(a(mode,{body,...opts}),flags);
const keep={id:'normal',kind:'game'};
let groups=0;
function t(name,f){f();groups++;console.log('ok '+name);}
function same(r,body){assert.equal(r.body,body);assert.equal(r.changed,false);assert.equal(r.removed,0);}
t('feed positive preserves poster, popup, metadata',()=>{const b=feed([paid(),keep]);const r=apply('feed',b);assert.equal(r.body,feed([keep]));assert.equal(r.removed,1);});
t('score NBA and football only; exact scope',()=>{for(const page of ['nba.news','football.fifa.news','football.fifa.news-v2','wet.177']){const b=score([comp([paid('score-below'),keep])],page),r=apply('score',b);if(page.endsWith('.news'))assert.equal(r.body,score([comp([keep])],page));else same(r,b);}});
t('unknown extra row/nested fields and shape stays',()=>{const rows=[paid('recommend-feed',{future:true}),paid('recommend-feed',{proof:{...paid().proof,newField:true}}),paid('recommend-feed',{title:17}),paid('recommend-feed',{safety:null}),paid('score-below'),null,[paid()]];const b=feed(rows);same(apply('feed',b),b);});
t('ordinary sports and community markers protected',()=>{for(const k of ['officialEvent','communityEvent','required']){const row=paid('score-below',{safety:{...paid().safety,[k]:true}});const b=score([comp([row,keep])]);same(apply('score',b),b);}});
t('keyword/title/URL alone does not classify',()=>{const b=score([comp([{title:'皮卡丘 AI 工坊',jumpLink:'https://activity-static.hupu.com/shaper/a'},{kind:'paid_placement',type:'community'}])]);same(apply('score',b),b);});
t('explicit settings only; existing options and unrelated module inert',()=>{for(const f of [{},{feed:false},{score:true},{feed:'true'},{feed:true,wet_list_passthrough:false},Object.defineProperty({},'feed',{get(){throw Error('getter');}})]){const b=feed([paid(),keep]);same(apply('feed',b,f),b);}});
t('wet, actual Hupu routes and suffix query never active',()=>{const b=feed([paid(),keep]);for(const url of ['https://bbs.mobileapi.hupu.com/1/1/bbsallapi/recommend/v2/getRecommendList','https://bbs.mobileapi.hupu.com/1/1/topics/getTopicThreads?topic_id=177','https://games.mobileapi.hupu.com/1/1/bplbffapi/device/v1/nav/content','https://hupu-lab.example/feed?extra=x'])same(apply('feed',b,{feed:true},{url}),b);});
t('envelope rejects method/status/partial/writer/codec/MIME/scope',()=>{const b=feed([paid(),keep]);for(const q of [{method:'POST'},{status:201},{complete:false},{writers:2},{coding:'gzip'},{mime:'text/html'},{scope:'live'}])same(apply('feed',b,{feed:true},q),b);});
t('all-removal or malformed match component both roll back first',()=>{for(const c of [comp([paid('score-below')]),comp({unknown:1})]){const b=score([comp([paid('score-below'),keep]),c]);same(apply('score',b),b);}});
t('untouched sibling component and unchanged lexemes',()=>{const b=score([comp([paid('score-below'),keep],'normal'),comp([paid('score-below'),keep]),comp([paid('score-below'),keep])]);assert.equal(apply('score',b).body,score([comp([paid('score-below'),keep],'normal'),comp([keep]),comp([keep])]));});
t('exact separator, order, exponent, negative zero and big int',()=>{const h=' { "schema":"synthetic-hupu-v1", "success":true, "result":{"ad_flow": [ '; const z=' ] ,"next":1e+400},"large":9007199254740993123 } '; const s='{"x":-0} ,  {"y": 9007199254740993123}';const ad=j(paid());assert.equal(apply('feed',h+ad+', '+s+z).body,h+s+z);assert.equal(apply('feed',h+s+', '+ad+z).body,h+s+z);});
t('duplicate alias, reserved keys, malformed, unicode and size',()=>{const b=feed([paid(),keep]);for(const bad of [b.replace('"success":true','"success":true,"succ\\u0065ss":true'),b.replace('"success":true','"success":true,"__proto__":0'),b.slice(0,-1),b.replace('"normal"','"\uD800"'),' '.repeat(262145)+b])same(apply('feed',bad),bad);const good=b.replace('"normal"','"🏀"');assert.equal(apply('feed',good).removed,1);});
t('idempotence fails safe',()=>{const b=feed([paid(),keep]);const r=apply('feed',b);same(apply('feed',r.body),r.body);});
t('all nonempty removal masks 2–8',()=>{for(let n=2;n<=8;n++)for(let m=1;m<2**n-1;m++){const rows=Array.from({length:n},(_,i)=>m>>i&1?paid('recommend-feed',{id:'ad'+i}):{id:'k'+i});const b=feed(rows);assert.equal(apply('feed',b).body,feed(rows.filter((_,i)=>!(m>>i&1))));}});
const body=feed(Array.from({length:900},(_,i)=>i%19===0?paid('recommend-feed',{id:'ad'+i}):{id:'v'+i,title:'sports match '.repeat(8)}));
const expect=apply('feed',body); assert.equal(expect.removed,48);
const elapsed=[];
for(let i=0;i<150;i++){const begin=process.hrtime.bigint(),r=apply('feed',body),ms=Number(process.hrtime.bigint()-begin)/1e6;assert.equal(r.body,expect.body);if(i>=30)elapsed.push(ms);}
elapsed.sort((a,b)=>a-b);
console.log(JSON.stringify({groups,node:process.version,platform:process.platform,bytes:Buffer.byteLength(body),runs:elapsed.length,p50:elapsed[59],p95:elapsed[113],p99:elapsed[118],processMaxRSSKiB:process.resourceUsage().maxRSS}));

