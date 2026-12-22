'use strict';
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),test=require('node:test');
const stable=fs.readFileSync('heybox_store.js','utf8');
const mark='if(JSON.stringify(old)===JSON.stringify(out))return $done({});';
const patch='if(old.length===out.length&&(old.every((item,i)=>item===out[i])||JSON.stringify(old)===JSON.stringify(out)))return $done({});';
if (stable.split(mark).length!==2) throw Error('wrong source anchor');
const engines=[stable,stable.replace(mark,patch)].map(code=>new vm.Script(code));
const nav='https://api.xiaoheihe.cn/game/all_recommend/v2';
const keys=['store_header','store_shortcuts','store_single','store_recommend','store_upcoming','store_more','store_steam','store_hot','store_wall','store_other'];
const args=mask=>Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask&(1<<i))]));
const i=(type,name)=>({type,name,value:"稿件"});
const payload=JSON.stringify({result:{cursor:7,all_list:[i('header'),i('space'),i('mini_app_v2'),i('title','为你推荐'),i('game_card'),i('space'),false,i('space'),i('title','即将上线'),i('middle_game_card_video'),i('title','为你推荐更多'),i('game'),i('title','Steam促销'),i('game'),i('title','黑盒热销'),i('game'),i('title','安利墙'),i('game'),i('title','未知'),i('game_card_single_with_tab'),i('space'),null]}});
function run(engine,body,url,a){
 let result,count=0;
 engine.runInNewContext({$request:{url},$response:{body},$argument:a,$done(x){count++;result=x.body;}},{timeout:1000});
 assert.equal(count,1);return result??body;
}
for (const offset of [0,3,6])test('exact A/B on all 1024 switches, offset '+offset,()=>{
 for(let mask=0;mask<1024;mask++){
  const a=args(mask),url=nav+'?offset='+offset;
  const first=run(engines[0],payload,url,a), second=run(engines[1],payload,url,a);
  assert.equal(second,first);
  assert.equal(run(engines[1],payload,url,a),second);
 }
});
test('invalid/non-array/wrong route fail open on both versions',()=>{
 for(const raw of ['broken','{"result":{"all_list":8}}','null','[]','  {"result":{"all_list":[]} }  '])for(const eng of engines){
  assert.equal(run(eng,raw,nav,args(1023)),raw);
  assert.equal(run(eng,payload,nav+'/unrelated',args(1023)),payload);
 }
});
test('default recommendations and unknown section behavior deliberately unchanged',()=>{
 const defaultValues={...args(1023),store_recommend:false,store_upcoming:false,store_more:false};
 const r=JSON.parse(run(engines[1],payload,nav,defaultValues)).result;
 assert.equal(r.cursor,7);
 assert.ok(r.all_list.some(x=>x?.name==='为你推荐'));
 assert.ok(r.all_list.some(x=>x?.name==='即将上线'));
 assert.ok(!r.all_list.some(x=>x?.name==='未知'));
});
test('an unchanged request leaves exact raw body, and calls callback once',()=>{
 const raw=' { "result": { "all_list": [{"type":"game_card","id":9007199254740993123}] } } ';
 for(const eng of engines)assert.equal(run(eng,raw,nav,args(0)),raw);
});
if(process.env.RUN_BENCH==='1'){
 const long=JSON.stringify({result:{all_list:Array.from({length:4000},(_,id)=>({type:"game_card",id,extra:"x".repeat(90)}))}});
 const bigArgs={store_recommend:true};
 const times=[[],[]];
 for(let n=0;n<16;n++)for(const idx of (n%2===0?[0,1]:[1,0])){
  const t=process.hrtime.bigint();
  assert.equal(run(engines[idx],long,nav,bigArgs),long);
  if(n>=4)times[idx].push(Number(process.hrtime.bigint()-t)/1e6);
 }
 const m=a=>{a.sort((x,y)=>x-y);return +((a[5]+a[6])/2).toFixed(3)};
 console.log('BENCH',JSON.stringify({bytes:Buffer.byteLength(long),retained:4000,iterations:12,medians_ms:times.map(m),runtime:'Node VM only; includes VM overhead'}));
}
