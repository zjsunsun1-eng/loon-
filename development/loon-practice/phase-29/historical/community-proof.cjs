'use strict';
// Independent complete body receipt: P13 scanner and separate typed business oracle; no primary imports.
const P13=require('../phase-13/data/data-policy.cjs');
const MAX=512*1024, MAX_NDJSON_LINE=32768, MAX_NDJSON_LINES=4096;
const names=['events','archives'];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function matches(o,required,allowed=[]){
 if(!o||Object.getPrototypeOf(o)!==Object.prototype)return false;
 const ks=Object.keys(o);
 return required.every(k=>own(o,k))&&ks.every(k=>required.includes(k)||allowed.includes(k));
}
function paid(x){
 if(!matches(x,['kind','placement','campaign','safety','navigation','images','comments'],['id','title']))return false;
 if((own(x,'id')&&typeof x.id!=='string')||(own(x,'title')&&typeof x.title!=='string'))return false;
 if(x.kind!=='partner-offer'||x.placement!=='partner-rail'||x.navigation!==null||x.comments!==null||
    !Array.isArray(x.images)||x.images.length!==0)return false;
 const m=x.campaign,s=x.safety;
 return matches(m,['disclosure','source'])&&m.disclosure==='paid-placement'&&m.source==='community-board'&&
        matches(s,['official','emergency'])&&s.official===false&&s.emergency===false;
}
function safe(x){
 return typeof x==='string'&&x.length<=MAX&&Buffer.byteLength(x)<=MAX&&Buffer.from(x,'utf8').toString('utf8')===x;
}
function v1(before,after,f){
 const src=P13.scanJSON(before), dst=P13.scanJSON(after);
 let removed=0,oldCursor=0,newCursor=0;
 const comparisons=[];
 for(const name of names.filter(n=>f[n]===true)){
  const a=P13.nodeAt(src,[name]),z=P13.nodeAt(dst,[name]);
  if(!a?.entries||!z?.entries)return null;
  const surviving=a.entries.filter(x=>!paid(JSON.parse(before.slice(x.start,x.end))));
  if(!surviving.length&&a.entries.length!==0)return null;
  const count=a.entries.length-surviving.length;
  if(!count)continue; // Unchanged target remains outside all permitted ranges.
  if(surviving.length!==z.entries.length||!surviving.every((x,i)=>
     before.slice(x.start,x.end)===after.slice(z.entries[i].start,z.entries[i].end)))return null;
  removed+=count; comparisons.push([a,z]);
 }
 comparisons.sort((x,y)=>x[0].start-y[0].start);
 for(const [a,z] of comparisons){
  if(z.start<newCursor||before.slice(oldCursor,a.start+1)!==after.slice(newCursor,z.start+1))return null;
  oldCursor=a.end-1;newCursor=z.end-1;
 }
 if(before.slice(oldCursor)!==after.slice(newCursor))return null;
 return removed;
}
function v2(before,after,f){
 if(before&&!before.endsWith('\n'))return null;
 const lines=before.split('\n');lines.pop();
 if(lines.length>MAX_NDJSON_LINES)return null;
 const records=Object.fromEntries(names.map(k=>[k,0])), hits=Object.fromEntries(names.map(k=>[k,0]));
 const kept=[];
 let nodes=0;
 const count=n=>{
  if(++nodes>16384)throw Error('aggregate nodes');
  if(n.entries)n.entries.forEach(count);
  if(n.fields)n.fields.forEach(count);
 };
 for(const original of lines){
  const line=original.endsWith('\r')?original.slice(0,-1):original;
  if(line.length>MAX_NDJSON_LINE||line.includes('\r'))return null;
  if(/^[ \t]*$/.test(line)){kept.push(original);continue;}
  count(P13.scanJSON(line));
  const o=JSON.parse(line);
  if(matches(o,['stream','record'])&&names.includes(o.stream)&&f[o.stream]===true&&o.record&&Object.getPrototypeOf(o.record)===Object.prototype){
   records[o.stream]++;
   if(paid(o.record)){hits[o.stream]++;continue;}
  }
  kept.push(original);
 }
 if(names.some(k=>hits[k]>0&&hits[k]===records[k]))return null;
 if((kept.length?kept.join('\n')+'\n':'')!==after)return null;
 return hits.events+hits.archives;
}
function verify(before,result,f){
 try{
  if(!f||(f.version!==1&&f.version!==2)||!names.every(n=>!own(f,n)||typeof f[n]==='boolean')||
     !result||result.ok!==true||result.changed!==true||!Number.isSafeInteger(result.removed)||result.removed<=0||
     !safe(before)||!safe(result.body)||before===result.body)return false;
  const n=(f.version===1?v1:v2)(before,result.body,f);
  return n===result.removed;
 }catch{return false;}
}
module.exports=Object.freeze({verify});
