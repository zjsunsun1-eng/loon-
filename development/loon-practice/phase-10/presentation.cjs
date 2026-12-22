'use strict';
// A sandbox presentation decision about synthetic components, never a network adapter.
const MAX_ROWS=2048;
const EMPTY=Object.freeze([]);
const ID=/^fixture-[a-z0-9-]{1,50}$/;
const plain=x=>x!==null&&typeof x==='object'&&
  (Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
const own=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
function exact(o, expected){
  if(!plain(o)||Reflect.ownKeys(o).length!==Object.keys(expected).length)return false;
  return Object.entries(expected).every(([k,v])=>own(o,k)===v);
}
function plan(fixture,opts){
  const preserve=reason=>({hidden:EMPTY,reason});
  try{
    if(!plain(opts)||own(opts,'hideFixturePromo')!==true)return preserve('off');
    if(!plain(fixture)||own(fixture,'fixture')!=='stage10-local-fixture'||own(fixture,'schemaVersion')!==1||
       own(fixture,'surface')!=='device-list-preview')return preserve('scope');
    if(own(fixture,'writer')!=='settled-display'||own(fixture,'hasActiveReferences')!==false)return preserve('writer');
    const rows=own(fixture,'components');
    if(!Array.isArray(rows)||rows.length>MAX_ROWS)return preserve('rows');
    const known=new Set(), targets=[];
    for(let i=0;i<rows.length;i++){
      const row=own(rows,i);
      const id=plain(row)?own(row,'id'):undefined;
      if(typeof id!=='string'||!ID.test(id)||known.has(id))return preserve('collision');
      known.add(id);
      // Both independent mock markers plus a narrow typed shape; unknown extra keys fail open.
      if(exact(own(row,'marker'),{catalog:'toy-campaign-slot',source:'mock-promo-registry',revision:1})&&
         exact(own(row,'classification'),{kind:'mock-shop-promo',label:'Fixture promotion',attention:'optional'})&&
         Reflect.ownKeys(row).length===6&&own(row,'component')==='mock-banner'&&
         own(row,'purpose')==='decorative'&&own(row,'important')===false) targets.push(id);
    }
    if(!targets.length)return preserve('no-match');
    // Avoid empty presentation and never mutate the input or write flags/preferences.
    if(targets.length===rows.length)return preserve('nonempty');
    return {hidden:Object.freeze(targets),reason:'mock-promo'};
  }catch{return preserve('unrecognized');}
}
// Abstract contrast only: a policy "hide all children" would conceal every listed subtype.
// This counts collateral on the toy aggregate; it does not expose or alter a real writer.
function contrast(fixture,opts){
  return {abstractAggregateHidden:fixture.components.length, candidateHidden:plan(fixture,opts).hidden.length};
}
module.exports={plan,contrast,MAX_ROWS};
