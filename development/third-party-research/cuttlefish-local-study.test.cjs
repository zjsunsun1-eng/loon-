const fs=require('fs'),vm=require('vm'),a=require('assert/strict');
const scripts=[0,1].map(i=>new vm.Script(fs.readFileSync('s'+i+'.js','utf8')));
let count=0;function t(name,fn){fn();console.log('PASS '+name);count++}
function run(i,url,body){let n=0,out;scripts[i].runInNewContext({$request:{url},$response:{body},$done(x){out=x;n++},console:{log(){}}},{timeout:1000});a.equal(n,1);return out.body}
const host='https://app.bilibili.com/x/v2/splash/';
for(const [path,field] of [['show','show'],['list','list'],['event/list','event_list'],['event/list2','event_list'],['brand/list','list']])t(path,()=>{let x=JSON.parse(run(0,host+path,'{}'));a.equal(x.code,0);a.deepEqual(x.data[field],[])});
t('list frequency and cache fields',()=>{let x=JSON.parse(run(0,host+'list','{}'));a.deepEqual(x.data.keep_ids,[]);a.equal(x.data.pull_interval,86400)});
t('brand preloads empty',()=>a.deepEqual(JSON.parse(run(0,host+'brand/list','{}')).data.preload,[]));
let feed='https://app.bilibili.com/x/v2/feed/index';
t('ordinary siblings preserved',()=>{let normal={card_goto:'av',title:'创作推广',unknown:{a:2}};let x={data:{items:[normal,{card_goto:'ad_av'},{card_goto:'ad_web_s'},{card_goto:'ad_web_gif'},{card_type:'cm_v2',badges:[{text:'会员购'}]}],next:27},code:0};let y=JSON.parse(run(1,feed,JSON.stringify(x)));a.deepEqual(y,{...x,data:{...x.data,items:[normal]}})});
t('unknown card not deleted based on text',()=>{let x={data:{items:[{card_type:'unknown',badges:[{text:'会员购'}]}]}};a.deepEqual(JSON.parse(run(1,feed,JSON.stringify(x))),x)});
t('invalid JSON unchanged',()=>a.equal(run(1,feed,'broken-json'),'broken-json'));
t('missing items unchanged',()=>a.equal(run(1,feed,'{"code":0}'),'{"code":0}'));
console.log('TOTAL '+count);
