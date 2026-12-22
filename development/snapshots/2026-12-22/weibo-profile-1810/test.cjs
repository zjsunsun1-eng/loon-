const {transform:old}=require("./rollback.js"),{transform:next}=require("./candidate.js");
const assert=require("node:assert/strict");
const url="https://api.weibo.cn/2/profile/me?x=1";
const profile={itemId:"profileme_mine",type:"grid",header:{vipView:{id:"x"},title:{content:"账户"}},items:[{itemId:"mainnums_friends",click:{modules:[{scheme:"231093_-_selfrecomm"}]}}]};
const ai={itemId:"100505_-_aibanliao",type:"whatever",header:{title:{content:"not a fixed title"}},body:{items:[{title:"新活动"}]},display:1};
const normal={itemId:"100505_-_other",header:{title:{content:"AI角色伴聊"}},body:{}};
const incomplete={itemId:"100505_-_aibanliao",header:{},body:null};
const base=JSON.stringify({items:[profile,ai,normal,incomplete,{itemId:"100505_-_manage",type:"cardEditor",title:{type:"text",content:"更多功能"},images:[],click:{type:"group",modules:[{type:"scheme"}]}}],unknown:{x:1}});
let count=0;
for(let mask=0;mask<16;mask++){const p=!!(mask&1),cir=!!(mask&2),more=!!(mask&4),a=!!(mask&8);const before=p?old(url,200,base,null,p,cir,more):base;const out=next(url,200,base,null,p,cir,more,a);const expected=JSON.parse(before);if(a)expected.items=expected.items.filter(x=>!(x.itemId==="100505_-_aibanliao"&&x.header&&x.body));assert.deepEqual(JSON.parse(out),expected);if(!a)assert.equal(out,before);assert.equal(next(url,200,out,null,p,cir,more,a),out);count+=3}
for(const [u,st,body] of [[url,500,base],["https://api.weibo.cn/2/profile/me2",200,base],["https://evil.test/2/profile/me",200,base],[url,200,"broken"],[url,200,'{"items":[]}'],[url,200,'{"items":[{"itemId":"profileme_mine"}], "__loon_exact_decimal_v1__":"x"}']]){assert.equal(next(u,st,body,null,false,true,true,true),body);count++}
const large='{"items":[{"itemId":"profileme_mine","id":12345678901234567890},{"itemId":"100505_-_aibanliao","header":{},"body":{}}],"value":1.234567890123456789}';const out=next(url,200,large,null,false,false,true,true);assert(out.includes('12345678901234567890')&&out.includes('1.234567890123456789')&&!out.includes("aibanliao"));count++;
console.log(count+" synthetic checks; not native Loon");
