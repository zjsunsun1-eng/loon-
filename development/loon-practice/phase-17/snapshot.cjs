'use strict';
// Synthetic Phase 17 setup: models parameter precedence, no remote I/O or Loon settings access.
const own=(o,k)=>Object.getOwnPropertyDescriptor(o,k);
const base=Object.freeze({epoch:0,flags:Object.freeze({banner:false,badge:false})});
const allowed=new Set(Object.keys(base.flags));
function object(value){
 if(!value||typeof value!=='object'||![null,Object.prototype].includes(Object.getPrototypeOf(value)))throw Error('shape');
}
function flags(value,defaults){
 object(value);const out=Object.create(null);
 for(const name of allowed)out[name]=defaults[name];
 for(const k of Reflect.ownKeys(value)){
  const d=own(value,k);
  if(!allowed.has(k)||!d||!Object.hasOwn(d,'value')||typeof d.value!=='boolean')throw Error('flag');
  out[k]=d.value;
 }
 return Object.freeze(out);
}
function update(previous,envelope){
 try{
  object(envelope);const keys=Reflect.ownKeys(envelope);
  if(keys.length!==2||!keys.includes('epoch')||!keys.includes('flags'))return previous;
  const r=own(envelope,'epoch'),f=own(envelope,'flags');
  if(!Object.hasOwn(r,'value')||!Object.hasOwn(f,'value')||!Number.isSafeInteger(r.value)||r.value<=previous.epoch)return previous;
  return Object.freeze({epoch:r.value,flags:flags(f.value,previous.flags)});
 }catch{return previous;}
}
function session(snapshot,local){try{return flags(local,snapshot.flags);}catch{return snapshot.flags;}}
module.exports={base,update,session};
