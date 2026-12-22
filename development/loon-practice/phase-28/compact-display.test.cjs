'use strict';
const assert=require('node:assert/strict');
const A=require('../phase-26/guarded-display.js');
const B=require('./compact-display.cjs');
const config=(target,enabled=true,limits)=>({target,enabled,evidence:[
 {path:['proof',0,'tag'],value:'lab-paid'},{path:['slot'],value:'demo'},{path:['proof',1],value:null}
],protect:[['flags',0],['guard','keep']],...(limits?{limits}:{})});
const promo='{"proof":[{"tag":"lab-paid"},null],"slot":"demo","flags":[false],"guard":{"keep":false}}';
const ordinary='{"n":9007199254740999,"p":-0,"big":1e400,"u":"\\u4e2d","literal":"x[]{}\\\\\\\""}';
let comparisons=0;
function equal(s,c){assert.deepEqual(B.edit(s,c),A.edit(s,c));comparisons++;}
const p='{"show":{"cards":[',q=']},"outside":{"p":[null],"value":8.00e+100}}';
const sources=[
 p+promo+', '+ordinary+q,p+ordinary+', '+promo+q,p+promo+','+promo+q,p+ordinary+',{}'+q,p+']}}',
 p+promo.replace('"tag"','"t\\u0061g"')+','+ordinary+q,
 p+promo.replace('"tag":"lab-paid"','"tag":"lab-p\\u0061id"')+','+ordinary+q,
 p+promo.replace('"tag":"lab-paid"','"tag":"lab-paid","t\\u0061g":"lab-paid"')+','+ordinary+q,
 p+promo.replace('"keep":false','"keep":null')+','+ordinary+q,
 p+promo.replace('"flags":[false]','"flags":{"0":false}')+','+ordinary+q,
 p+promo.replace('{"tag":"lab-paid"},null','{"tag":"lab-paid"},false')+','+ordinary+q,
 p+promo.replace('{"tag":"lab-paid"},null','{"tag":"lab-paid"}')+','+ordinary+q,
 p+promo.replace('"proof"','"__pr\\u006fto__"')+','+ordinary+q,
 p+promo.replace('"slot":"demo"','"slot":"demo\\v"')+','+ordinary+q,
 p+promo.replace('"slot":"demo"','"slot":"demo\\u00zz"')+','+ordinary+q,
 p+promo.replace('"slot":"demo"','"slot":"demo'+String.fromCharCode(31)+'"')+','+ordinary+q,
 '[null,{"cards":['+promo+','+ordinary+']}]', '['+promo+','+ordinary+']','\u0000','null','false','{"show":{"cards":null}}',
 '["'+String.fromCharCode(0xd800)+'"]','{"show":{"cards":[1e]}}','{"show":{"cards":[001]}}',
 '{"show":{"cards":[{},]}}','{"show":{"cards":[1]}}x',' {"show":{"cards":[-0,1e5000,9.09]}} \n',
];
const allTargets=[['show','cards'],['show','unknown'],[],[1,'cards'],['1','cards']];
for(const s of sources)for(const target of allTargets)for(const on of [false,true]){
 equal(s,config(target,on));
 for(const limits of [{maxNodes:12},{maxDepth:3},{maxBytes:32},{maxArray:0}])equal(s,config(target,on,limits));
}
let seed=0x17fc3a1f;const random=()=>seed=(Math.imul(1664525,seed)+1013904223)>>>0;
for(let i=0;i<512;i++){
 const tokens=[promo,ordinary,'{}','[]','null',String(i),'{"novel":[true,{"loc":[]}] }'];
 const rows=Array.from({length:1+random()%24},()=>tokens[random()%tokens.length]);
 const target=i%3?[1,'cards']:['show','cards'];
 const s=i%3?'[{"cards":[{}]},{"cards":['+rows.join(' ,\t')+']}]':p+rows.join(' ,\r\n')+q;
 equal(s,config(target));equal(s,config(target,true,{maxArray:i%26}));
 const candidate=B.edit(s,config(target));
 if(candidate.changed){
  assert.equal(B.edit(candidate.body,config(target)).body,candidate.body);
  assert.doesNotThrow(()=>JSON.parse(candidate.body));
 }
}
console.log(JSON.stringify({mode:'exact lexer and selector parity to P26, generated own synthetic fixtures',comparisons,node:process.version}));
