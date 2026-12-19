'use strict';
const {spawnSync}=require('node:child_process');
const {selectRules,replay}=require('../loon-diagnostics.cjs');
const URL4='https://api.weibo.cn/2/statuses/container_detail';
const applies=e=>e.method==='GET'&&e.status===200&&(e.url===URL4||e.url.startsWith(URL4+'?'));
const jq=(body,filter)=>{
  const p=spawnSync('jq',['-c',filter],{input:body,encoding:'utf8',timeout:2000,maxBuffer:1024*1024});
  if(p.error) throw p.error;
  if(p.status!==0) return body;
  const out=p.stdout.trim();
  try{JSON.parse(out);return out;}catch{return body;}
};
const TRENDS='. as $root | try (if (.pageHeader.data.items|type)=="array" then .pageHeader.data.items |= map(select(.itemid!="top_searching")) else . end) catch $root';
const REBUILD='. as $root | try (if (.serverFallback|type)=="array" then .pageHeader.data.items = .serverFallback else . end) catch $root';
// This is synthetic: it does not claim any actual card type or slot is advertising.
const DRIFT='. as $root | try (if (.pageHeader.data.items|type)=="array" then .pageHeader.data.items |= map(select(if type!="object" then true else ((.category=="card" and .data.card_type==237 and .data.is_ad_card==1 and .data.slot=="simulated-ad" and (.data.promotion|type)=="object" and .data.promotion.kind=="simulated-sponsored")|not) end)) else . end) catch $root';
function originalFilter(entry,plugin){
  const r=selectRules(plugin,l=>l.includes('{detail_ad}'));
  if(r.length!==1) throw Error('Expected one scoped V3 rule');
  return replay(entry,r,{detail_ad:true}).body;
}
function phase(e,order,actions){
  if(!applies(e))return e.body;
  return order.reduce((body,n)=>actions[n]({...e,body}),e.body);
}
function work1(e,s,plugin){
  return phase(e,['trend','ad'],{
    trend:x=>s.trend===true?jq(x.body,TRENDS):x.body,
    // V3 jq is a second body Rewrite in this candidate, not a response Script.
    ad:x=>s.ad===true&&s.trend!==true?originalFilter(x,plugin):x.body
  });
}
function orderProbe(e,order,plugin){
  return phase(e,order,{remove:x=>originalFilter(x,plugin),rebuild:x=>jq(x.body,REBUILD)});
}
function work2(e,s,plugin){
  return phase(e,['remove','rebuild'],{
    rebuild:x=>s.rebuild===true?jq(x.body,REBUILD):x.body,
    remove:x=>s.ad===true?originalFilter(x,plugin):x.body
  });
}
function work3(e,s){
  // Do not parse and stringify using JS Number before jq.
  return applies(e)&&s.ad===true?jq(JSON.stringify(JSON.parse(e.body)),DRIFT.replace(' and .data.slot=="simulated-ad"','')):e.body;
}
function work4(observations){
  return observations.map(o=>{
    if(o.status===304)return {id:o.id,conclusion:'cache-body-unverified',next:'inspect-validator-and-observed-reused-entity'};
    if(o.mode==='delta'&&o.empty===true)return {id:o.id,conclusion:'empty-delta-only',next:'capture-fresh-full-response'};
    if(o.status!==200||o.mode!=='full')return {id:o.id,conclusion:'payload-role-unknown',next:'capture-mode-and-page-cursor'};
    if(o.scriptVersionVerified!==true)return {id:o.id,conclusion:'script-cache-caused-ad',next:'publish-replacement'};
    if(o.sameResponsePair!==true||typeof o.afterTarget!=='boolean')return {id:o.id,conclusion:'output-unverified',next:'pair-original-and-rewritten-body-by-exchange'};
    return {id:o.id,conclusion:o.afterTarget?'target-present-in-paired-output':'target-absent-in-paired-output',
      next:o.afterTarget?'compare-rule-guard-and-chosen-action':'if-ui-persists-compare-other-responses-and-local-state'};
  });
}
module.exports={work1,work2,work3,work4,orderProbe};
