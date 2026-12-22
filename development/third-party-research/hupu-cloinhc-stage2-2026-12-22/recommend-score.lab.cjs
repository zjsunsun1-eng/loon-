'use strict';
// Hupu comparison stage 2: OFFLINE SYNTHETIC ONLY. No active plugin or network adapter.
const {scanJSON,parseFlags}=require('../../loon-practice/phase-13/data/data-policy.cjs');
const spec=Object.freeze({
 feed:{url:'https://hupu-lab.example/feed',slot:'recommend-feed'},
 score:{url:'https://hupu-lab.example/score',slot:'score-below'}
});
const defaults=Object.freeze({feed:false,score:false});
const pages=new Set(['nba.news','football.fifa.news']);
const max=256*1024;
function exact(o,required,optional=[]){
 return o!==null && typeof o==='object' && !Array.isArray(o) &&
  required.every(k=>Object.hasOwn(o,k)) &&
  Object.keys(o).every(k=>required.includes(k)||optional.includes(k));
}
function knownPaid(row,slot){
 return exact(row,['kind','slot','proof','safety'],['id','title']) &&
  ['id','title'].every(k=>!Object.hasOwn(row,k)||typeof row[k]==='string') &&
  row.kind==='paid_placement' && row.slot===slot &&
  exact(row.proof,['seller','paid','disclosure']) &&
  row.proof.seller==='lab-sponsor' && row.proof.paid===true &&
  row.proof.disclosure==='sponsored-placement' &&
  exact(row.safety,['officialEvent','communityEvent','required']) &&
  row.safety.officialEvent===false && row.safety.communityEvent===false && row.safety.required===false;
}
function asText(body,n){return n?JSON.parse(body.slice(n.start,n.end)):undefined;}
function sourceCuts(rows,remove){
 const cuts=[];
 for(let i=0;i<rows.length;){
  if(!remove[i]){i++;continue;}
  let j=i+1;while(j<rows.length&&remove[j])j++;
  cuts.push(j<rows.length?[rows[i].start,rows[j].start]:[rows[i-1].end,rows[j-1].end]);
  i=j;
 }
 return cuts;
}
function run(input, flags={}){
 const body=input?.body;
 const pass=(reason)=>({body,changed:false,removed:0,reason});
 const mode=Object.keys(spec).find(k=>spec[k].url===input?.url);
 if(!mode||input?.scope!=='offline-synthetic')return pass('non-lab');
 const enabled=parseFlags(defaults,flags);
 if(!enabled||!enabled[mode])return pass('off');
 if(input.method!=='GET'||input.status!==200||input.complete!==true||
    input.writers!==1||input.coding!=='identity'||input.mime!=='application/json')return pass('envelope');
 if(typeof body!=='string'||body.length>max||Buffer.byteLength(body)>max||
    /[\uD800-\uDFFF]/u.test(body))return pass('body');
 try{
  const root=scanJSON(body), result=root.fields?.get('result');
  if(asText(body,root.fields?.get('schema'))!=='synthetic-hupu-v1'||
     asText(body,root.fields?.get('success'))!==true)return pass('schema');
  const lists=[];
  if(mode==='feed'){
   const n=result?.fields?.get('ad_flow');
   if(!n?.entries)return pass('shape');
   lists.push(n.entries);
   // ad_poster and ad_inside_pop never touched: semantics are unproved.
  } else {
   if(!pages.has(asText(body,result?.fields?.get('adPageId'))))return pass('page');
   const components=result?.fields?.get('components');
   if(!components?.entries)return pass('shape');
   for(const n of components.entries){
    if(asText(body,n.fields?.get('code'))!=='match')continue;
    const rows=n.fields.get('data')?.fields?.get('eventInfo')?.entries;
    if(!rows)return pass('shape');
    lists.push(rows);
   }
  }
  let removed=0;
  const cuts=[];
  for(const rows of lists){
   const selected=rows.map(n=>knownPaid(asText(body,n),spec[mode].slot));
   const count=selected.filter(Boolean).length;
   if(count && count===rows.length)return pass('all-removal');
   if(count){removed+=count;cuts.push(...sourceCuts(rows,selected));}
  }
  if(!removed)return pass('unverified');
  let next='',offset=0;
  for(const [start,end] of cuts){next+=body.slice(offset,start);offset=end;}
  next+=body.slice(offset);
  scanJSON(next);
  return {body:next,changed:true,removed,reason:'synthetic-confirmed'};
 }catch{return pass('invalid');}
}
module.exports={run};

