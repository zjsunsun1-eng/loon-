'use strict';
// Pure synthetic fixture presentation decisions. This module does not rewrite a response.
const LIMIT=2048, EMPTY=Object.freeze([]);
const POP='https://app-cdn.2q10.com/app/idays/popups';
const HON='https://app-cdn.2q10.com/app/idays/honored';
const SLOTS=Object.freeze({page_popups:'hideMockPopup',apps:'hideMockApp',grids:'hideMockGrid',
  banner_popups:'hideMockBannerPopup',banner:'hideMockBanner'});
const plain=x=>x!==null&&typeof x==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
function own(o,k){const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;}
const route=url=>typeof url!=='string'?null:
  (url===POP||url.startsWith(POP+'?'))?'popups':(url===HON||url.startsWith(HON+'?'))?'honored':null;
function matches(row,slot){
  if(Reflect.ownKeys(row).length!==7||own(row,'slot')!==slot||own(row,'component')!=='toy-promo-card'||
     own(row,'purpose')!=='optional-display'||own(row,'attention')!=='decorative'||
     own(row,'preserve')!==false)return false;
  const m=own(row,'marker');
  return plain(m)&&Reflect.ownKeys(m).length===3&&own(m,'source')==='synthetic-sponsored-registry'&&
    own(m,'kind')==='toy-sponsor'&&own(m,'version')===1;
}
function plan(meta,fixture,opts){
 const pass=reason=>({hidden:EMPTY,reason});
 try{
   if(!plain(meta))return pass('metadata');
   const hit=route(own(meta,'url')),status=own(meta,'status');
   if(!hit||(status!==200&&status!=='200')||own(meta,'mediaType')!=='application/json')return pass('scope');
   if(!plain(opts))return pass('off');
   const names=hit==='popups'?['page_popups']:['apps','grids','banner_popups','banner'];
   if(!names.some(k=>own(opts,SLOTS[k])===true))return pass('off');
   if(!plain(fixture)||own(fixture,'fixture')!=='stage11-local-fixture'||own(fixture,'schema')!==1||
      own(fixture,'surface')!==hit||own(fixture,'writer')!=='settled-preview')return pass('unrecognized');
   const ids=new Set(), hidden=[];
   let total=0;
   for(const slot of names){
     const data=own(fixture,slot);
     if(!Array.isArray(data)||!Number.isSafeInteger(data.length)||((total+=data.length)>LIMIT))return pass('rows');
     const here=[];
     for(let i=0;i<data.length;i++){
       const row=own(data,i),id=plain(row)?own(row,'id'):undefined;
       if(typeof id!=='string'||!/^toy-[a-z0-9-]{1,48}$/.test(id)||ids.has(id))return pass('collision');
       ids.add(id);
       if(own(opts,SLOTS[slot])===true&&matches(row,slot))here.push(Object.freeze({slot,id}));
     }
     // Keep the entire lane rather than result in an empty required presentation slot.
     if(here.length<data.length)hidden.push(...here);
   }
   return hidden.length?{hidden:Object.freeze(hidden),reason:'explicit-mock-promo'}:pass('no-match');
 }catch{return pass('unrecognized');}
}
module.exports={plan,POP,HON,SLOTS,LIMIT};
