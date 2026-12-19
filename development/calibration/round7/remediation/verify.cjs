'use strict';
const assert=require('node:assert/strict'),t=require('node:test'),{resolve}=require('node:path');
const {inventory,diagnose,match}=require(resolve(process.argv[2]));
const sources=inventory(process.argv[3]);
const req={url:'https://api.weibo.cn/2/statuses/container_detail?id=offline',method:'GET',status:200};
const trusted=Object.fromEntries(['weibo-v2','weibo-v3'].map(k=>[k,{enabled:true,blob:sources[k].blob,switches:{detail_ad:true}}]));
const base={id:'current',request:req,mitm:true};
const d=x=>diagnose({...base,...x},sources);
t('reviewer unknown profile ID is missing configuration coverage',()=>{
 const v=d({profiles:{missing:{enabled:true}}});
 assert.equal(v.conclusion,'insufficient');assert.equal(v.coverage.state,'partial');
 assert.deepEqual(v.coverage.unverified,['missing']);
});
t('reviewer omitted profiles differs from explicitly empty profiles',()=>{
 const missing=d({}),empty=d({profiles:{}});
 assert.equal(missing.conclusion,'insufficient');assert.equal(missing.coverage.state,'missing');
 assert.equal(empty.conclusion,'no-static-candidate');assert.equal(empty.coverage.state,'explicit-empty');
});
t('reviewer absent or blank IDs never bind shape or log evidence',()=>{
 for(const id of [undefined,'','   ',123]){
  const v=d({id,profiles:trusted,shape:{exchangeId:id,duplicates:true},logs:{exchangeId:id,rewrite:['weibo-v3:11'],scripts:[]}});
  assert.equal(v.conclusion,'insufficient');
  assert.equal(v.structural,null);assert.ok(v.rows.every(q=>q.logged===null));
 }
});
t('explicitly disabled profiles do not expose unknown rules or block a negative',()=>{
 const v=d({profiles:{hupu:{enabled:false},missing:{enabled:false}}});
 assert.equal(v.conclusion,'no-static-candidate'); assert.deepEqual(v.rows,[]);
 assert.equal(v.coverage.state,'complete');assert.deepEqual(v.coverage.disabled,['hupu','missing']);
 assert.equal(match({clauses:null},req,{enabled:false},sources.hupu),'inactive');
});
t('malformed profiles and a known plugin with an unverified version are incomplete',()=>{
 for(const profiles of [null,[],{hupu:null},{'weibo-v3':{enabled:true,blob:'not-pinned'}}]){
  const c=d({request:{...req,url:req.url.replace('container_detail','other')},profiles});
  assert.equal(c.conclusion,'insufficient');assert.ok(['missing','partial'].includes(c.coverage.state));
 }
});
t('absent method, URL or status never produces a negative from empty inventory',()=>{
 for(const request of [{...req,method:undefined},{...req,url:undefined},{...req,status:undefined},{...req,url:'bad'}])
  assert.equal(d({request,profiles:{}}).conclusion,'insufficient');
});
t('a known miss cannot cancel an unknown active profile',()=>{
 const v=d({request:{...req,url:req.url.replace('container_detail','other')},profiles:{...trusted,unknown:{enabled:true}}});
 assert.equal(v.conclusion,'insufficient');assert.deepEqual(v.coverage.unverified,['unknown']);
});
t('cross-exchange structure and log are independently rejected even when one is paired',()=>{
 const one=d({profiles:trusted,shape:{exchangeId:'other',duplicate:true,modifiedResponse:true},logs:{exchangeId:'current',rewrite:['weibo-v3:11'],scripts:[]}});
 assert.equal(one.structural,null);assert.equal(one.conclusion,'potential-competition');
 const two=d({profiles:trusted,shape:{exchangeId:'current',modifiedResponse:true,targetAfter:true},logs:{exchangeId:'other',rewrite:['weibo-v3:11'],scripts:[]}});
 assert.equal(two.structural.targetAfter,true);assert.equal(two.conclusion,'potential-competition');
});
t('bound contradictory logs stay contradictory, version mismatch is not a verified contradiction',()=>{
 const logs={exchangeId:'current',scripts:['weibo-v2:11'],rewrite:[]};
 const opts={...trusted['weibo-v2'],switches:{detail_ad:false}};
 assert.equal(d({profiles:{'weibo-v2':opts},logs}).conclusion,'inconsistent-logs');
 assert.equal(d({profiles:{'weibo-v2':{...opts,blob:'old'}},logs}).conclusion,'insufficient');
 assert.equal(d({profiles:{'weibo-v2':{...opts,enabled:false}},logs}).conclusion,'inconsistent-logs');
});
t('positive control: fully bound evidence still supports exact body conflict',()=>{
 assert.equal(d({profiles:trusted,logs:{exchangeId:'current',rewrite:['weibo-v3:11'],scripts:[]},
  shape:{exchangeId:'current',modifiedResponse:true}}).conclusion,'body-conflict-supported');
});
