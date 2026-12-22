'use strict';
const assert=require('node:assert/strict'),{replay,scoreIdentity}=require('./historical-replay.cjs');
const R='https://bbs.mobileapi.hupu.com/3/8.9.0/bbsallapi/recommend/v2/getRecommendList';
const S='https://games.mobileapi.hupu.com/3/8.9.0/bplbffapi/device/v1/nav/content';
const mk=(url,body,ext={})=>({scope:'private-historical-replay',url,body,method:'GET',status:200,mime:'application/json',complete:true,coding:'identity',writers:1,...ext});
const promo={ad_type:'2000032',position:'32',is_ad:1},normal={ad_type:'2000042',position:'42',is_ad:0};
const feed=(a,p={})=>JSON.stringify({result:{ad_flow:a,ad_page_id:'bbs.recommend',data:[{id:'normal',large:'9007199254740993'}],ad_poster:{is_ad:1},ad_inside_pop:{is_ad:1},nextPage:true,...p}});
const row=(title='fictional promotion',desc='fictional sponsored activity',inner='https://activity-static.hupu.com/shaper/published/fictional/page?foo=1')=>({title,desc,jumpLink:'huputiyu://webview/openencodeurl?url='+encodeURIComponent(inner),prefixIcon:null,prefixNightIcon:null});
const score=(items,page='nba.news',matchInfo=[{score:'10:12',id:'normal'}])=>JSON.stringify({result:{adPageId:page,components:[{code:'match',data:{eventInfo:items,matchInfo}},{code:'ordinary',data:{eventInfo:[{normal:true}]}}]}});
const a=row(),n=row('community event','ordinary matchup'),approved=new Set([scoreIdentity('nba.news',a)]);
let groups=0;function t(f){f();groups++}
function pass(x,flags={recommend:true,score:true},rev=approved){const r=replay(x,flags,rev);assert.equal(r.body,x.body);assert.equal(r.changed,false)}
t(()=>{const b=feed([promo,normal]);const r=replay(mk(R,b),{recommend:true});assert.equal(r.body,feed([normal]));assert.equal(r.removed,1)});
t(()=>{const b=feed([promo]);const r=replay(mk(R,b),{recommend:true});assert.equal(r.body,feed([]));assert.equal(r.removed,1)});
t(()=>{const b=feed([promo,normal]);pass(mk(R,b),{});pass(mk(R,b),{score:true});pass(mk(R,b),{recommend:'true'});pass(mk(R,b),{recommend:true,wet_list_passthrough:false})});
t(()=>{const b=feed([promo],{data:[]});pass(mk(R,b));pass(mk(R,feed([promo],{ad_page_id:'other'})))});
t(()=>{for(const bad of [{...promo,position:'42'},{...promo,is_ad:'1'},{...promo,ad_type:'9999999'},{...promo,newField:true},null,42])pass(mk(R,feed([bad,normal])))});
t(()=>{for(const patch of [{status:500},{method:'POST'},{complete:false},{coding:'gzip'},{mime:'text/html'},{writers:2},{scope:'production'}])pass(mk(R,feed([promo]),patch))});
t(()=>{for(const u of [R+'/other',R.replace('hupu.com','hupu.com.evil.example'),R.replace('https:','http:'),R.replace('https://','https://evil@'), 'https://bbs.mobileapi.hupu.com/3/8.9.0/topics/getTopicThreads?topic_id=177'])pass(mk(u,feed([promo])))});
t(()=>{const b=feed([promo]).replace('"nextPage":true','"nextPage":true,"next\\u0050age":false');pass(mk(R,b));pass(mk(R,feed([promo]).slice(0,-1)));pass(mk(R,' '.repeat(300000)+feed([promo])))});
t(()=>{const b=feed([promo,normal]);const r=replay(mk(R,b),{recommend:true});pass(mk(R,r.body))});
t(()=>{const b=score([a,n]);const r=replay(mk(S,b),{score:true},approved);assert.equal(r.body,score([n]));assert.equal(r.removed,1)});
t(()=>{const b=score([a,n]);pass(mk(S,b),{score:true},new Set());pass(mk(S,score([a,n],'football.fifa.news')));pass(mk(S,score([a,n],'wet.177')));pass(mk(S,score([a,n], 'nba.news',[])))});
t(()=>{const b=score([row(a.title,a.desc,'https://activity-static.hupu.com/shaper/published/fictional/page?foo=2'),n]);pass(mk(S,b))});
t(()=>{for(const u of ['https://activity-static.hupu.com.evil.example/shaper/published/fake/page','https://normal.example/shaper/published/fake/page','https://activity-static.hupu.com/community/event','http://activity-static.hupu.com/shaper/published/fake/page'])pass(mk(S,score([row(a.title,a.desc,u)])))});
t(()=>{pass(mk(S,score([{...a,prefixIcon:{unknown:true}},n])));pass(mk(S,score([{...a,unknown:1},n])));pass(mk(S,score([row('AI工坊','ordinary news'),n])))});
t(()=>{const b=score([a,n]);const next=replay(mk(S,b),{score:true},approved).body;pass(mk(S,next))});
t(()=>{const b=feed([promo]).replace('"large":"9007199254740993"','"large":9007199254740993123');const r=replay(mk(R,b),{recommend:true});assert.ok(r.body.includes('"large":9007199254740993123'));assert.ok(!r.body.includes('"ad_type":"2000032"'))});
console.log(JSON.stringify({groups,engine:process.version,platform:process.platform,scope:'independent synthetic negative/positive fixtures; actual historical evidence is separate'}));

