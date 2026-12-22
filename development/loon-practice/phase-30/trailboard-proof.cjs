'use strict';
// Independent Node landing check; separate scanner and row oracle from the producer.
const D=require('../phase-13/data/data-policy.cjs');
const LIMIT=256*1024;
function matches(o,required,optionals=[]){
 if(!o||Object.getPrototypeOf(o)!==Object.prototype)return false;
 return required.every(k=>Object.hasOwn(o,k))&&Object.keys(o).every(k=>required.includes(k)||optionals.includes(k));
}
function remove(r){
 if(!matches(r,['type','channel','proof','safety','navigation','mapTiles','commentThread'],['id','title']))return false;
 if(['id','title'].some(k=>Object.hasOwn(r,k)&&typeof r[k]!=='string'))return false;
 const p=r.proof,s=r.safety;
 return r.type==='placement'&&r.channel==='funding-carousel'&&matches(p,['paid','disclosure'])&&
  p.paid===true&&p.disclosure==='trailboard-sponsor'&&matches(s,['closure','emergency'])&&
  s.closure===false&&s.emergency===false&&r.navigation===null&&r.commentThread===null&&
  Array.isArray(r.mapTiles)&&r.mapTiles.length===0;
}
function safe(s){return typeof s==='string'&&s.length<=LIMIT&&Buffer.byteLength(s)<=LIMIT&&Buffer.from(s).toString('utf8')===s;}
function verify(before,proposal,options){
 try{
  if(!safe(before)||!proposal||proposal.ok!==true||proposal.changed!==true||!safe(proposal.body)||
     before===proposal.body||!Number.isSafeInteger(proposal.removed)||proposal.removed<=0||
     !options||!['events','rail'].every(k=>!Object.hasOwn(options,k)||typeof options[k]==='boolean'))return false;
  const root=D.scanJSON(before);
  D.scanJSON(proposal.body);
  const plans=[];
  let removed=0;
  for(const path of [options.events===true?['conditions','events']:null,options.rail===true?['rail']:null]){
   if(!path)continue;
   const target=D.nodeAt(root,path);
   if(!target?.entries)return false;
   const rows=target.entries,survive=[];
   rows.forEach((r,i)=>{if(!remove(JSON.parse(before.slice(r.start,r.end))))survive.push(i);});
   const count=rows.length-survive.length;
   if(!count)continue;
   if(!survive.length)return false;
   const pieces=[before.slice(target.start,rows[0].start)];
   for(let j=0;j<survive.length;j++){
    const index=survive[j],row=rows[index];pieces.push(before.slice(row.start,row.end));
    if(j+1<survive.length)pieces.push(before.slice(row.end,rows[index+1].start));
   }
   pieces.push(before.slice(rows.at(-1).end,target.end));
   plans.push({start:target.start,end:target.end,body:pieces.join('')});
   removed+=count;
  }
  if(removed!==proposal.removed)return false;
  plans.sort((a,b)=>a.start-b.start);
  let old=0,out=0;
  for(const p of plans){
   const outside=before.slice(old,p.start);
   if(!proposal.body.startsWith(outside,out))return false;
   out+=outside.length;
   if(!proposal.body.startsWith(p.body,out))return false;
   out+=p.body.length;old=p.end;
  }
  return proposal.body.slice(out)===before.slice(old);
 }catch{return false;}
}
module.exports=Object.freeze({verify});
