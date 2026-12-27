const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const old=require('./before.js').transform, now=require('./candidate.js').transform;
const url='https://api.weibo.cn/2/profile/me?test=offline';
const raws=['original-141.json','response-141.json'].map(x=>fs.readFileSync(x,'utf8'));
const call=(fn,b,bits,c)=>fn(url,200,b,null,...bits,c);
let n=0; const check=(a,b)=>{assert.deepEqual(a,b);n++};
const annual='100505_-_wbndtj';
for(const b of raws)for(let mask=0;mask<32;mask++){
 const bits=Array.from({length:5},(_,i)=>!!(mask & (1<<i)));
 check(call(now,b,bits,false),call(old,b,bits,false));
 const prev=JSON.parse(call(old,b,bits,true));
 prev.items=prev.items.filter(x=>x?.itemId!==annual);
 const result=call(now,b,bits,true);
 check(JSON.parse(result),prev);
 check(call(now,result,bits,true),result);
}
const src=JSON.parse(raws[0]);
const card=src.items.find(x=>x.itemId===annual);
const clone=x=>JSON.parse(JSON.stringify(x));
function fixture(mut){const x=clone(card);x.itemId='100505_-_future';x.header.title.content='不同名称';mut?.(x);return JSON.stringify({pageData:{businessId:'mine'},items:[{itemId:'profileme_mine'},x],count:1}).replace('"count":1','"count":9223372036854775807')}
const allOff=[false,false,false,false,false];
let b=fixture();
check(JSON.parse(call(now,b,allOff,true)).items.length,1);
check(call(now,b,allOff,true).includes('9223372036854775807'),true);
for(const mut of [
 x=>x.type='card5_1',x=>x.type='card6',x=>x.type='card6_1',
 x=>x.category='other',x=>x.itemId='profileme_mine',x=>x.itemId='100505_-_xb',x=>x.itemId='100505_-_aibanliao',x=>x.itemId='100505_-_top8',
 x=>x.style.grid=false,x=>x.display=0,x=>x.header.type='pageComponent2',
 x=>x.body.image.iconUrl='https://d.sinaimg.cn/common/avatar.png',
 x=>x.header.click.modules[0].scheme='sinaweibo://profile',
 x=>x.body.click.modules[0].scheme='sinaweibo://browser?url=x',
 x=>x.footer.items.pop(),x=>x.footer.items.push(clone(x.footer.items[0])),
 x=>x.footer.items[0].click.modules[0].scheme='sinaweibo://wbox?id=unrelated',
 x=>x.footer.items[1].click.modules[0].scheme=x.body.click.modules[0].scheme,
 x=>x.footer.items[1].click.modules[0].scheme='http://t.cn/short',
 x=>x.footer.items[1].title.type='icon',
 x=>x.header.click.modules.push({type:'scheme',scheme:'sinaweibo://profile'})
]){let x=fixture(mut);check(call(now,x,allOff,true),x)}
for(const [u,status,s] of [['https://api.weibo.cn/2/statuses/container_detail',200,b],[url,304,b],[url,200,'{malformed'],[url,200,'{"items":[]}']])check(now(u,status,s,null,...allOff,true),s);
const r=JSON.parse(call(now,raws[0],allOff,true));
check(r.items.some(x=>x.itemId==='100505_-_renwu'),true);
check(r.items.some(x=>x.itemId===annual),false);
check(r.items.length,8);
let done;vm.runInNewContext(fs.readFileSync('candidate.js','utf8'),{$argument:{weibo_profile_campaign:true},$request:{url},$response:{status:200,body:raws[1]},$done:x=>done=x});check(JSON.parse(done.body).items.length,1);
check(JSON.parse(call(now,raws[1],allOff,true)).items.length,1);
console.log('PASS',n,'assertions; raw and rewritten HAR: 64 switch combinations × three; protected UI, template boundaries, exact large int, VM');
