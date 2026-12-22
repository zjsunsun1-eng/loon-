'use strict';
const T=require('node:test'),A=require('node:assert/strict'),path=require('node:path'),{spawnSync}=require('node:child_process');
const {preflight,filterDisplay}=require('./display-filter.cjs');
const jqFile=path.join(__dirname,'display-filter.jq');
const promo={kind:'promo',marker:'demo-ad'},hint={kind:'hint',marker:'demo-hint'};
function jq(input,o={}){
 const r=spawnSync('jq',['-c','--argjson','promo',String(o.promo||false),'--argjson','hint',String(o.hint||false),'-f',jqFile],
 {input,encoding:'utf8',timeout:5000,maxBuffer:16*1024*1024});
 A.equal(r.status,0,r.error?.message||r.stderr);return r.stdout.trim().split('\n').map(JSON.parse);
}
T('actual jq and original JS preserve null/missing/mixed/unknown and target pair',()=>{
 const cases=[null,[],{},true,{items:null},{items:1},{items:{}},{items:[]},{items:[null,[],false,11,'promo',promo,hint,
  {kind:'promo',marker:'other'}, {kind:'promo',marker:2}, {kind:'promo'}, {marker:'demo-ad'}],nested:{items:[promo]}}];
 for(const o of [{},{promo:true},{hint:true},{promo:true,hint:true}]){
  const texts=cases.map(JSON.stringify),j=jq(texts.join('\n'),o);
  A.deepEqual(texts.map(t=>JSON.parse(filterDisplay(t,o).text)),j);
 }
});
T('lexical rejection preserves exact original, including duplicate decoded key',()=>{
 const vectors=[
 ['{"x":1,"x":2}','duplicate-key'],[String.raw`{"a":{"items":[],"\u0069tems":[2]}}`,'duplicate-key'],
 ['{"n":9007199254740992}','unsupported-number'],['{"n":-0}','unsupported-number'],['{"n":1e0}','unsupported-number'],
 ['{"n":1.5}','unsupported-number'],[String.raw`{"s":"\ud800"}`,'unsupported-string'],['{invalid','invalid-json'],
 ['{} {}','invalid-json'],[' '.repeat(262145),'resource-limit'],['['.repeat(34)+'0'+']'.repeat(34),'resource-limit']
 ];
 for(const [input,reason] of vectors){
  A.deepEqual(preflight(input),{status:'rejected',reason});
  A.deepEqual(filterDisplay(input,{promo:true}),{status:'unchanged',text:input,reason});
 }
});
T('actual jq is not a raw-text preserving fallback; duplicate normalized in CLI',()=>{
 const t='{\n "items": [], "note":"\\u4E2D" } ';
 A.equal(filterDisplay(t,{promo:true}).text,t);
 A.deepEqual(jq(t),[{items:[],note:'中'}]);
 const r=spawnSync('jq',['-c','.'],{input:'{"x":1,"x":2}\n{"n":9007199254740993}',encoding:'utf8'});
 A.equal(r.status,0,r.stderr);A.match(r.stdout,/"x":2/);
 A.equal(JSON.parse('{"n":9007199254740993}').n,9007199254740992);
 // The preflight rejects this before debating how this specific jq build renders it.
 A.equal(preflight('{"n":9007199254740993}').reason,'unsupported-number');
});
T('bounded property and metamorphic cross-engine matrix, seeded fixtures',()=>{
 let seed=0x1b873593;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>10)%n;};
 const cases=Array.from({length:256},(_,a)=>{
  const items=Array.from({length:rnd(20)},(_,i)=>[promo,hint,{kind:'promo',marker:'neighbor',uid:i},
    {kind:'post',marker:'demo-ad',uid:i},null,[{kind:'promo',marker:'demo-ad'}],i,'🧪'][rnd(8)]);
  return JSON.stringify({items,cursor:a,other:{items:[promo],keep:true}});
 });
 for(let mask=0;mask<4;mask++){
  const o={promo:!!(mask&1),hint:!!(mask&2)};
  const j=jq(cases.join('\n'),o);
  for(let i=0;i<cases.length;i++){
   const raw=cases[i],r=filterDisplay(raw,o),v=JSON.parse(raw);
   const wanted=v.items.filter(x=>!(o.promo&&x?.kind==='promo'&&x?.marker==='demo-ad')&&!(o.hint&&x?.kind==='hint'&&x?.marker==='demo-hint'));
   A.deepEqual(JSON.parse(r.text),{...v,items:wanted});A.deepEqual(JSON.parse(r.text),j[i]);
   const twice=filterDisplay(r.text,o);A.equal(twice.status,'unchanged');A.equal(twice.text,r.text);
   if(wanted.length===v.items.length)A.equal(r.text,raw);
   const ab=filterDisplay(filterDisplay(raw,{promo:o.promo}).text,{hint:o.hint});
   const ba=filterDisplay(filterDisplay(raw,{hint:o.hint}).text,{promo:o.promo});
   A.deepEqual(JSON.parse(ab.text),j[i]);A.deepEqual(JSON.parse(ba.text),j[i]);
  }
 }
});
T('minimizes overbroad kind-only candidate to one non-target survivor',()=>{
 const wrong=v=>({...v,items:v.items.filter(x=>x?.kind!=='promo')});
 const correct=v=>JSON.parse(filterDisplay(JSON.stringify(v),{promo:true}).text);
 const unequal=v=>JSON.stringify(wrong(v))!==JSON.stringify(correct(v));
 let v={items:[null,promo,{kind:'promo',marker:'ordinary',extra:7},hint],ignored:1};
 for(const k of Object.keys(v))if(k!=='items'){const less={...v};delete less[k];if(unequal(less))v=less;}
 for(let i=v.items.length-1;i>=0;i--){const less={items:v.items.filter((_,j)=>i!==j)};if(unequal(less))v=less;}
 for(const k of Object.keys(v.items[0])){const row={...v.items[0]};delete row[k];if(unequal({items:[row]}))v={items:[row]};}
 A.deepEqual(v,{items:[{kind:'promo'}]});
 A.deepEqual(jq(JSON.stringify(v),{promo:true}),[v]);
});
T('invalid options preserve input and do not execute accessor',()=>{
 const input='{"items":[{"kind":"promo","marker":"demo-ad"}]}';
 let invoked=0;
 for(const o of [{promo:1},{extra:false},{get promo(){invoked++;return true;}},null]){
  A.deepEqual(filterDisplay(input,o),{status:'unchanged',text:input,reason:'invalid-options'});
 }
 A.equal(invoked,0);
});
T('display filtering does not commute with a separately specified positional limit',()=>{
 const normal={kind:'post',title:'normal'}, input={items:[promo,normal]};
 const first=v=>({...v,items:v.items.slice(0,1)});
 const filter=v=>JSON.parse(filterDisplay(JSON.stringify(v),{promo:true}).text);
 A.deepEqual(first(filter(input)).items,[normal]);
 A.deepEqual(filter(first(input)).items,[]);
});
