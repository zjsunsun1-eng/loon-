'use strict';
const T=require('node:test'),A=require('node:assert/strict');
const path=require('node:path'),d=process.env.HUPU_LAB||__dirname;
const {replay,selectRoute,scoreIdentity}=require(path.join(d,'historical-replay.cjs'));
const {stageTabs,inspectPopup}=require(path.join(d,'tabs-popup.cjs'));
const rec='https://bbs.mobileapi.hupu.com/1/1.2/bbsallapi/recommend/v2/getRecommendList';
const score='https://games.mobileapi.hupu.com/1/1.2/bplbffapi/device/v1/nav/content';
const env=(url,body)=>({scope:'private-historical-replay',url,body,method:'GET',status:200,mime:'application/json',complete:true,coding:'identity',writers:1});
const spot={ad_type:'2000032',is_ad:1,position:'32'};
const row=link=>({title:'synthetic secondary title',desc:'synthetic descriptive heading',prefixIcon:null,prefixNightIcon:null,jumpLink:'huputiyu://webview/openencodeurl?url='+encodeURIComponent(link)});
const dest='https://activity-static.hupu.com/shaper/published/synthetic/index.html?v=demo';
const body=(events,page='nba.news')=>JSON.stringify({result:{adPageId:page,components:[{code:'match',data:{matchInfo:[{id:'synthetic'}],eventInfo:events}}]}});
const orig=(r,b)=>{A.equal(r.changed,false);A.equal(r.body,b);};
const tabs={selected:'drop',items:[{id:'drop',displayOnly:true},{id:'keep'}]};
const spec={scope:'synthetic-match-display-v1',enabled:true,approvedRemovalIds:['drop'],eligibleDefaultIds:['keep']};
T('raw route aliases refused across both profiles',()=>{for(const u of [rec,score]){
 for(const bad of ['\r\n'+u,u.replace('.com/','.com:443/'),u.replace('/1.2/','/./1.2/'),u+'#',u.replace('/1.2/','/1..2/'),u.replace('https:','HTTPS:')]) A.equal(selectRoute(bad),null);
}});
T('approved slot removal retains lexical precision and unknown shape',()=>{
 const b='{"result":{"ad_page_id":"bbs.recommend","data":[{"id":90071992547409931234,"char":"\\u0041","amt":1.23000}],"ad_flow":['+JSON.stringify(spot)+','+JSON.stringify({...spot,field:'😀'})+','+JSON.stringify({...spot,position:'42'})+']}}';
 const r=replay(env(rec,b),{recommend:true});A.equal(r.removed,1);for(const s of ['90071992547409931234','\\u0041','1.23000','😀','"position":"42"'])A.ok(r.body.includes(s));
});
T('unknown config/route envelope keeps original',()=>{
 const b=JSON.stringify({result:{ad_page_id:'bbs.recommend',data:[{}],ad_flow:[spot]}});
 for(const x of [{...env(rec,b),coding:'gzip'},{...env(rec,b),writers:2},{...env(rec,b),scope:'live'}])orig(replay(x,{recommend:true}),b);
 for(const f of [{recommend:'true'},{Recommend:true},{},Object.create({recommend:true})])orig(replay(env(rec,b),f),b);
});
T('score approval exact identity and query plus real-shaped index.html',()=>{
 const x=row(dest),y=row(dest.replace('demo','other')),z={...x,title:x.title+' revised'};
 const id=scoreIdentity('nba.news',x);A.match(id,/^[a-f0-9]{64}$/);
 A.equal(selectRoute(rec+'?foo=1&other=2'),'recommend');A.equal(selectRoute(score+'?cid=01'),'score');
 const r=replay(env(score+'?cid=01',body([x,y,z])),{score:true},new Set([id]));
 A.equal(r.removed,1);A.deepEqual(JSON.parse(r.body).result.components[0].data.eventInfo,[y,z]);
 const w=body([x],'football.fifa.news');orig(replay(env(score,w),{score:true},new Set([id])),w);
});
T('ambiguous nested destination aliases refused',()=>{
 for(const u of [dest.replace('.com/','.com:443/'),dest.replace('/synthetic/','/synthetic/../synthetic/'),dest.replace('activity-static.hupu.com','example.invalid'),dest+'#','\r\n'+dest]) A.equal(scoreIdentity('nba.news',row(u)),null);
 const x=row(dest);A.equal(scoreIdentity('nba.news',{...x,jumpLink:x.jumpLink+'&url='+encodeURIComponent(dest)}),null);
});
T('sparse body/approval/default arrays never compact or change selection',()=>{
 for(const [a,s] of [[{...tabs,items:[tabs.items[0],,tabs.items[1]]},spec],[tabs,{...spec,approvedRemovalIds:['drop',,]}],[tabs,{...spec,eligibleDefaultIds:[,'keep']}]]){
  const r=stageTabs(a,s);A.equal(r.changed,false);A.equal(r.body,a);
 }
});
T('missing eligible default and unsafe entitlement popup preserve body',()=>{
 A.equal(stageTabs(tabs,{...spec,eligibleDefaultIds:['fallback']}).body,tabs);
 A.deepEqual(inspectPopup(tabs,{boundary:'synthetic-renderer-v1',enabled:true,role:'reward-ad-promotion',kind:'dialog',entitlementIndependent:false}),{body:tabs,changed:false,candidate:false});
});
T('throwing getters in request envelope/UI policy do not publish partial changes',()=>{
 const x={...env(rec,'{"x":1}'),get method(){throw Error('synthetic');}};
 orig(replay(x,{recommend:true}),x.body);
 A.deepEqual(stageTabs(tabs,{...spec,get approvedRemovalIds(){throw Error('synthetic');}}),{body:tabs,changed:false});
 A.deepEqual(inspectPopup(tabs,{get boundary(){throw Error('synthetic');}}),{body:tabs,changed:false,candidate:false});
});
T('compatibility probe: a throwing body accessor must fail closed rather than escape',()=>{
 const x={scope:'private-historical-replay',get body(){throw Error('synthetic');}};
 A.doesNotThrow(()=>replay(x,{recommend:true}));
});
