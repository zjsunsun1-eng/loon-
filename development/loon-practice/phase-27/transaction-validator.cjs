'use strict';
// The independent scanner/predicate must be trusted inputs. No network or cache outside one transaction.
const immutable=Object.freeze, rootLimit=512*1024, targetCap=32;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function value(o,k){
 const d=o&&Object.getOwnPropertyDescriptor(o,k);
 return d?.enumerable&&own(d,'value')?d.value:undefined;
}
function dataList(a,max){
 if(!Array.isArray(a)||Object.getPrototypeOf(a)!==Array.prototype||a.length>max||Reflect.ownKeys(a).length!==a.length+1)throw Error('list');
 const out=[];
 for(let i=0;i<a.length;i++){
  const x=value(a,String(i));if(x===undefined)throw Error('list');
  out.push(x);
 }
 return out;
}
function path(p){
 return immutable(dataList(p,16).map(k=>{
  if(typeof k==='string'&&k.length<=128&&!['__proto__','prototype','constructor'].includes(k)&&!/[\x00-\x1f\x7f]/.test(k))return k;
  if(Number.isSafeInteger(k)&&k>=0&&!Object.is(k,-0))return k;
  throw Error('path');
 }));
}
const prefix=(a,b)=>a.length<=b.length&&a.every((k,i)=>k===b[i]);
function approved(result){
 if(!result||typeof result!=='object'||Object.getPrototypeOf(result)!==Object.prototype)return null;
 const ok=value(result,'ok'),reason=value(result,'reason'),changed=value(result,'changed'),removed=value(result,'removed'),body=value(result,'body');
 if(ok!==true||typeof reason!=='string'||reason==='all-removal'||typeof changed!=='boolean'||
    !Number.isSafeInteger(removed)||removed<0||typeof body!=='string')return null;
 return {ok,reason,changed,removed,body};
}
function deps(opts){
 const scanJSON=value(opts,'scanJSON'),nodeAt=value(opts,'nodeAt'),identify=value(opts,'identify'),maxBytes=value(opts,'maxBytes')??rootLimit;
 if(typeof scanJSON!=='function'||typeof nodeAt!=='function'||typeof identify!=='function'||
    !Number.isSafeInteger(maxBytes)||maxBytes<0||maxBytes>rootLimit)throw Error('dependencies');
 return {scanJSON,nodeAt,identify,maxBytes};
}
function bounded(text,max){return typeof text==='string'&&text.length<=max&&Buffer.byteLength(text)<=max;}
function validateLegacy(before,result,target,options){
 const d=deps(options),old=d.nodeAt(d.scanJSON(before),target),r=approved(result);
 if(!old?.entries||!r)return false;
 const survivors=old.entries.filter(n=>d.identify(JSON.parse(before.slice(n.start,n.end)))!==true);
 if(old.entries.length===survivors.length)return !r.changed&&r.body===before&&r.removed===0;
 if(!survivors.length||!r.changed||r.removed!==old.entries.length-survivors.length||!bounded(r.body,d.maxBytes))return false;
 const next=d.nodeAt(d.scanJSON(r.body),target);
 if(!next?.entries||next.entries.length!==survivors.length)return false;
 if(before.slice(0,old.start+1)!==r.body.slice(0,next.start+1)||before.slice(old.end-1)!==r.body.slice(next.end-1))return false;
 return survivors.every((n,i)=>before.slice(n.start,n.end)===r.body.slice(next.entries[i].start,next.entries[i].end));
}
function createValidator(original,targets,options){
 const d=deps(options),paths=dataList(targets,targetCap).map(path);
 const overlapping=paths.some((p,i)=>paths.some((q,j)=>j!==i&&(prefix(p,q)||prefix(q,p))));
 let plans=null,current=original,cursor=0,poisoned=false;
 function build(){
  if(!bounded(original,d.maxBytes))throw Error('original budget');
  const root=d.scanJSON(original);
  return paths.map(p=>{
   const a=d.nodeAt(root,p);
   if(!a?.entries)return null;
   return {start:a.start,end:a.end,entries:a.entries};
  });
 }
 function proof(before,after,start,end,survivors){
  if(!bounded(after,d.maxBytes))return false;
  const limit=after.length-(before.length-end+1);
  if(limit<start+1||after.slice(0,start+1)!==before.slice(0,start+1)||after.slice(limit)!==before.slice(end-1))return false;
  let at=start+1;
  const space=()=>{while(at<limit&&(' \r\n\t'.includes(after[at])))at++;};
  space();
  for(let i=0;i<survivors.length;i++){
   if(i>0){if(after[at]!==',')return false;at++;space();}
   const exact=survivors[i];
   if(at+exact.length>limit||!after.startsWith(exact,at))return false;
   at+=exact.length;space();
  }
  return at===limit;
 }
 function validate(before,result,target){
  if(poisoned||cursor>=paths.length){poisoned=true;return false;}
  try{
   const p=path(target),selected=paths[cursor];
   if(current!==before||p.length!==selected.length||!prefix(selected,p)){poisoned=true;return false;}
   let accepted=false;
   if(overlapping)accepted=validateLegacy(before,result,p,options);
   else{
    if(!plans)plans=build();
    const plan=plans[cursor],r=approved(result);
    if(plan&&r){
     const survivor=plan.entries.map(n=>original.slice(n.start,n.end))
       .filter(raw=>d.identify(JSON.parse(raw))!==true);
     const removed=plan.entries.length-survivor.length;
     if(!removed)accepted=!r.changed&&r.body===before&&r.removed===0;
     else if(survivor.length&&r.changed&&r.removed===removed){
      accepted=proof(before,r.body,plan.start,plan.end,survivor);
      if(accepted){
       const delta=r.body.length-before.length;
       for(let i=cursor+1;i<plans.length;i++){
        if(plans[i]&&plans[i].start>=plan.end){plans[i].start+=delta;plans[i].end+=delta;}
       }
      }
     }
    }
   }
   if(!accepted){poisoned=true;return false;}
   current=value(result,'body');cursor++;return true;
  }catch(e){poisoned=true;throw e;}
 }
 return immutable({validate,isComplete:()=>!poisoned&&cursor===paths.length});
}
module.exports=immutable({createValidator,validateLegacy});
