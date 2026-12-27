const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const old=require('./before-adapter.js').transform,newf=require('./candidate.js').transform;
const route='https://api.weibo.cn/2/profile/me?test=offline';
const candidates=new Set(['100505_-_diamond','100505_-_wbti2026','100505_-_wbzy','100505_-_knkh2026']);
let count=0;
function check(a,b){assert.deepEqual(a,b);count++}
function apply(body,bits,enabled=true){return newf(route,200,body,null,...bits,enabled)}
for(const body of [fs.readFileSync('original-141.json','utf8'),fs.readFileSync('response-141.json','utf8')]){
 for(let mask=0;mask<32;mask++){
  const bits=Array.from({length:5},(_,i)=>!!(mask&(1<<i)));
  const before=old(route,200,body,null,...bits);
  check(apply(body,bits,false),before);
  const expected=JSON.parse(before);
  expected.items=expected.items.filter(c=>!candidates.has(c?.itemId));
  const result=apply(body,bits);
  check(JSON.parse(result),expected);
  check(apply(result,bits),result);
 }
}
const src=JSON.parse(fs.readFileSync('response-141.json','utf8'));
const card=src.items[1];
const fixture={items:[{itemId:'profileme_mine'},JSON.parse(JSON.stringify(card))],preserve:1};
fixture.items[1].itemId='100505_-_future_campaign';fixture.items[1].header.title.content='完全不同活动';
const b=JSON.stringify(fixture).replace('"preserve":1','"preserve":9223372036854775807');
const out=apply(b,[false,false,false,false,false]);
check(JSON.parse(out).items.length,1);check(out.includes('9223372036854775807'),true);
for(const alter of [x=>x.itemId='profileme_mine',x=>x.itemId='100505_-_xb',x=>x.itemId='100505_-_aibanliao',x=>x.itemId='100505_-_top8',x=>x.type='grid',x=>x.category='other',x=>x.style.grid=false,x=>x.canEdit='0',x=>x.display=0,x=>x.header.type='pageComponent2',x=>x.header.desc=undefined,x=>x.body.type='pageComponent5',x=>x.body.image.iconUrl='https://d.sinaimg.cn/common/avatar.png',x=>x.footer.items=[],x=>x.header.click.modules[0].scheme='sinaweibo://profile',x=>x.footer.items[0].click.modules[0].scheme='sinaweibo://profile']){
 let x=JSON.parse(JSON.stringify(fixture));alter(x.items[1]);const s=JSON.stringify(x);check(apply(s,[false,false,false,false,false]),s);
}
for(const [u,status,body] of [['https://api.weibo.cn/2/statuses/container_detail',200,b],[route,304,b],[route,200,'{malformed'],[route,200,'{"items":[]}']])check(newf(u,status,body,null,false,false,false,false,false,true),body);
const vmInput=fs.readFileSync('response-141.json','utf8');let done;
vm.runInNewContext(fs.readFileSync('candidate.js','utf8'),{$argument:{weibo_profile_campaign:true},$request:{url:route},$response:{status:200,body:vmInput},$done:x=>done=x});
check(JSON.parse(done.body).items.length,1);
console.log('PASS',count,'assertions; 64 real-input option combinations × 3 checks; synthetic controls; route, exact integer, VM');
