const test=require('node:test'),assert=require('node:assert/strict');
// Independent synthetic fixtures, not upstream source or real Meituan protocol.
const safeSwitch=(a,k,d)=>{let v=a?.[k];if(typeof v==='boolean')return v;if(v===0||v==='0'||v==='false')return false;if(v===1||v==='1'||v==='true')return true;return d};
function filter(raw,opts){try{let root=JSON.parse(raw);if(!Array.isArray(root.cards))return raw;let old=root.cards;let next=old.filter(card=>{if(!card||card.kind!=='promo')return true;let inner;try {inner=typeof card.payload==='string'?JSON.parse(card.payload):card.payload}catch{return true}return !(safeSwitch(opts,'hide',true)&&inner?.explicitAd===true)});if(next.length===old.length)return raw;root.cards=next;return JSON.stringify(root)}catch{return raw}}
const fixture=JSON.stringify({cards:[{kind:'promo',payload:'{"explicitAd":true}'},{kind:'order',payload:'{"explicitAd":true}'},{kind:'medicine',payload:{explicitAd:true}},{kind:'promo',payload:'broken'},{kind:'promo',payload:{explicitAd:false}},{kind:'coupon',payload:{explicitAd:true}}],pay:{enabled:true}});
for(const [v,expected] of [[undefined,true],[false,false],['false',false],[true,true],['true',true],[0,false],['0',false],['{hide}',true],[{},true]])test('switch '+JSON.stringify(v),()=>assert.equal(safeSwitch({hide:v},'hide',true),expected));
test('target only',()=>assert.equal(JSON.parse(filter(fixture,{})).cards.length,5));
test('order medicine coupon preserved',()=>assert.deepEqual(JSON.parse(filter(fixture,{})).cards.slice(0,2),JSON.parse(fixture).cards.slice(1,3)));
test('payment preserved',()=>assert.deepEqual(JSON.parse(filter(fixture,{})).pay,{enabled:true}));
test('disabled unchanged bytewise',()=>assert.equal(filter(fixture,{hide:false}),fixture));
test('bad body passthrough',()=>assert.equal(filter('bad',{}),'bad'));
test('unknown shape passthrough',()=>assert.equal(filter(' { "a": 1 } ',{}),' { "a": 1 } '));
test('idempotence',()=>assert.equal(filter(filter(fixture,{}),{}),filter(fixture,{})));
test('malformed nested and legitimate coupon retained',()=>{let a=JSON.parse(filter(fixture,{})).cards;assert.ok(a.some(c=>c.payload==='broken'));assert.ok(a.some(c=>c.kind==='coupon'))});
