const assert=require('node:assert/strict');
const A='https://example.test';
function transform(url,body){
 let u;try{u=new URL(url)}catch{return body}
 if(u.origin!==A)return body;
 let d;try{d=JSON.parse(body)}catch{return body}
 if(!d||typeof d!=='object'||Array.isArray(d)||d.ok!==true)return body;
 let changed=false;
 switch(u.pathname){
 case '/promo/list':
  if(d.payload&&Array.isArray(d.payload.items)&&Number.isInteger(d.payload.total)){
   const v=d.payload.items.filter(x=>!x||x.kind!=='promotion');
   if(v.length!==d.payload.items.length){d.payload.items=v;d.payload.total=v.length;changed=true}
  }break;
 case '/promo/optional':
  if(Array.isArray(d.payload)&&d.payload.length){d.payload=[];changed=true}
  break;
 case '/promo/lookup':
  if(d.payload&&typeof d.payload==='object'&&!Array.isArray(d.payload)&&Object.keys(d.payload).length){d.payload={};changed=true}
  break;
 default:break;
 }
 return changed?JSON.stringify(d):body;
}
const enc=JSON.stringify;
const sample={ok:true,payload:{items:[{kind:'normal',id:1},{kind:'promotion',id:2},{kind:'order',id:3}],total:3,marker:'x'},trace:'safe'};
const s=enc(sample),t=transform(A+'/promo/list?q=1',s),parsed=JSON.parse(t);
assert.deepEqual(parsed.payload.items,[sample.payload.items[0],sample.payload.items[2]]);
assert.equal(parsed.payload.total,2);
assert.equal(parsed.payload.marker,'x');
assert.equal(parsed.trace,'safe');
assert.equal(transform(A+'/promo/list',t),t);
for(const [url,b] of [[A+'/promo/list/extra',s],['https://other.test/promo/list',s],[A+'/promo/list','bad'],[A+'/promo/list','null'],[A+'/promo/list','{"ok":false,"payload":{"items":[{"kind":"promotion"}],"total":1}}'],[A+'/promo/list','{"ok":true,"payload":{"items":"unknown","total":1}}'],[A+'/promo/list','{"ok":true,"payload":{"items":[{"kind":"promotion"}]}}'],[A+'/order/list',s],[A+'/promo/optional','{"ok":true,"payload":{"unexpected":1}}'],[A+'/promo/lookup','{"ok":true,"payload":[1]}']])assert.equal(transform(url,b),b);
assert.deepEqual(JSON.parse(transform(A+'/promo/optional','{"ok":true,"payload":[1],"t":1}')),{ok:true,payload:[],t:1});
assert.deepEqual(JSON.parse(transform(A+'/promo/lookup','{"ok":true,"payload":{"foo":1},"t":1}')),{ok:true,payload:{},t:1});
function replay(cache,now,context,recognizedEmpty){
 return recognizedEmpty&&cache&&cache.namespace===context&&cache.expires>now&&cache.safe===true?cache.value:null;
}
let c={namespace:'A',expires:100,safe:true,value:'only synthetic presentation data'};
assert.equal(replay(c,50,'A',true),c.value);
assert.equal(replay(c,100,'A',true),null);
assert.equal(replay(c,50,'B',true),null);
assert.equal(replay({...c,safe:false},50,'A',true),null);
assert.equal(replay(c,50,'A',false),null);
console.log('22/22 independent synthetic contract assertions passed');
