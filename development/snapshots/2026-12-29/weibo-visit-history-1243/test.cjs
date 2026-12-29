const fs=require('fs'),assert=require('assert'),vm=require('vm');
const old=require('./prod/old.js'),ne=require('./new/weibo-profile-compat-v202612291243.js');
const raw=fs.readFileSync('raw.json','utf8'),observed=fs.readFileSync('after.json','utf8'),url='https://api.weibo.cn/2/profile/me?test=1';
const id='100505_-_recentlyuser',parse=JSON.parse;
const remove=x=>{x.items=x.items.filter(i=>i?.itemId!==id);return x};
let assertions=0;const eq=(a,b)=>{assert.deepStrictEqual(a,b);assertions++},same=(a,b)=>{assert.strictEqual(a,b);assertions++};
const oldReal=old.wb4Filter(old.transform(url,200,raw,null,true,true,true,true,true,true),true);
eq(parse(oldReal),parse(observed));
const newReal=ne.wb4Filter(ne.transform(url,200,raw,null,true,true,true,true,true,true,true),true);
eq(parse(newReal),remove(parse(observed)));eq(parse(newReal).items.map(x=>x.itemId),['profileme_mine']);
fs.writeFileSync('new-after.json',newReal);
for(let mask=0;mask<128;mask++){
 const flags=Array.from({length:7},(_,i)=>!!(mask&(1<<i)));let base=old.wb4Filter(old.transform(url,200,raw,null,...flags.slice(0,6)),flags[6]);
 const off=ne.wb4Filter(ne.transform(url,200,raw,null,...flags.slice(0,6),false),flags[6]);
 same(off,base);
 const on=ne.wb4Filter(ne.transform(url,200,raw,null,...flags.slice(0,6),true),flags[6]);
 eq(parse(on),remove(parse(base)));
 const re=ne.wb4Filter(ne.transform(url,200,on,null,...flags.slice(0,6),true),flags[6]);eq(parse(re),parse(on));
}
const account={itemId:'profileme_mine',category:'group',type:'grid',items:[]};
const target={itemId:id,category:'group',type:'horizontal',header:{title:{content:'UI text irrelevant'}},items:[{a:1}]};
const protect=[
 {...target,itemId:'another_card',header:{title:{content:'我的访问记录'}}},
 {...target,itemId:id+'_longer'}, {...target,category:'feed'}, {...target,type:'grid'}, {...target,items:null},
 {itemId:'100505_-_top8',category:'group',type:'grid',items:[]},
 {itemId:'normal_history',category:'group',type:'horizontal',items:[]},null,1
];
const run=(x,on=true)=>parse(ne.transform(url,200,JSON.stringify(x),null,false,false,false,false,false,false,on));
eq(run({items:[account,...protect,target]}).items,[account,...protect]);
for(const t of ['我最近看过的人','我的访问记录','任意未来文案','']){const x={...target,header:{title:{content:t}}};eq(run({items:[account,x]}).items,[account]);eq(run({items:[account,x]},false).items,[account,x])}
const oldTitle={...target,header:{title:{content:'我最近看过的人'}}};let oldBody=JSON.stringify({items:[account,oldTitle]});
same(ne.transform(url,200,oldBody,null,true,true,true,true,true,true),old.transform(url,200,oldBody,null,true,true,true,true,true,true));
eq(parse(ne.transform(url,200,oldBody,null,true,true,true,true,true,true,false)).items,[account,oldTitle]);
for(const bad of ['https://api.weibo.cn/2/profile/me_more','https://evil.example/2/profile/me','http://api.weibo.cn/2/profile/me'])same(ne.transform(bad,200,raw,null,false,false,false,false,false,false,true),raw);
same(ne.transform(url,403,raw,null,false,false,false,false,false,false,true),raw);
for(const b of ['bad JSON','{"items":[]}','{"items":[{"itemId":"100505_-_recentlyuser"}]}'])same(ne.transform(url,200,b,null,false,false,false,false,false,false,true),b);
const exact='{"items":[{"itemId":"profileme_mine","uid":9223372036854775807,"value":1.20e+33},'+JSON.stringify(target)+']}';
const exactOut=ne.transform(url,200,exact,null,false,false,false,false,false,false,true);
same(exactOut,'{"items":[{"itemId":"profileme_mine","uid":9223372036854775807,"value":1.20e+33}]}');
const code=fs.readFileSync('new/weibo-profile-compat-v202612291243.js','utf8');
for(const flag of [true,'true',1,'1',false,'false',0,'0',undefined]){
 let out;
 vm.runInNewContext(code,{$request:{url},$response:{status:200,body:raw},$argument:{weibo_profile_visit_history:flag},$done:r=>out=r});
 if([true,'true',1,'1',undefined].includes(flag))eq(parse(out.body),remove(parse(raw)));else eq(Object.keys(out),[]);
}
const org=fs.readFileSync('prod/weibo-profile-compat.plugin','utf8'),curr=fs.readFileSync('new/weibo-profile-compat.plugin','utf8');
same(org.split('[Rewrite]')[1],curr.split('[Rewrite]')[1]);
same(org.split('\n').find(x=>x.includes('container_detail_comment')&&x.includes('then script(')),curr.split('\n').find(x=>x.includes('container_detail_comment')&&x.includes('then script(')));
same(org.split('\n').find(x=>x.startsWith('#!icon=')),curr.split('\n').find(x=>x.startsWith('#!icon=')));
console.log(JSON.stringify({assertions,realOriginalModules:parse(raw).items.length,observedModules:parse(observed).items.length,newModules:parse(newReal).items.length,realConfigurations:128,legacyObservedExact:true,negativeCases:protect.length}));
