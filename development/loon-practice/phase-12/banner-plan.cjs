'use strict';
// Synthetic presentation decisions only: no Loon, transport, actual route, or business data.
const MAX_NODES=2048, MAX_WRITERS=128, EMPTY=Object.freeze([]);
const plain=x=>x!==null&&typeof x==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
function value(o,k){const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;}
const ID=/^mock-[a-z0-9-]{1,50}$/;
const LAYOUTS=new Set(['phone','duo-folded','duo-expanded']);
const COLD=new Set(['cold','loading','error','incomplete','recovery','transition']);
const SLOTS=new Set(['reader-header','library-banner']);
const SAFE_FIELDS=['category','source','version'];
function badge(x){
 if(!plain(x)||Reflect.ownKeys(x).length!==SAFE_FIELDS.length)return false;
 return value(x,'category')==='mock-explicit-banner'&&value(x,'source')==='local-test-registry'&&value(x,'version')===1;
}
function layout(candidate){
 if(!plain(candidate))return false;
 const l=value(candidate,'layout');
 if(!LAYOUTS.has(l)||value(candidate,'steady')!==true)return false;
 const panes=value(candidate,'panes');
 return Number.isSafeInteger(panes)&&panes===(l==='duo-expanded'?2:1);
}
const validID=x=>typeof x==='string'&&ID.test(x);
function plan(scene,opts){
 const pass=reason=>({hide:EMPTY,reason});
 try{
   if(!plain(opts)||value(opts,'hideMockPromotionalOverlay')!==true)return pass('off');
   if(!plain(scene)||value(scene,'fixture')!=='stage12-local-display'||value(scene,'schema')!==1)
     return pass('scope');
   if(COLD.has(value(scene,'state'))||value(scene,'state')!=='first-stable-frame')return pass('startup');
   if(!layout(value(scene,'view')))return pass('layout');
   if(value(value(scene,'view'),'layout')!=='phone'&&value(opts,'enableFoldableFixture')!==true)return pass('foldable-off');
   const nodes=value(scene,'nodes'),writers=value(scene,'overlayClaims');
   if(!Array.isArray(nodes)||nodes.length>MAX_NODES||!Array.isArray(writers)||writers.length>MAX_WRITERS)return pass('bounds');
   const anchors=new Map(),rows=[];
   for(let i=0;i<nodes.length;i++){
     const n=value(nodes,i);if(!plain(n))return pass('unknown-row');
     const id=value(n,'id'),kind=value(n,'kind');
     if(!validID(id)||typeof kind!=='string'||anchors.has(id))return pass('ambiguous-row');
     anchors.set(id,{row:n,idx:i});rows.push(n);
   }
   const claims=new Map(),occ=new Set();
   for(let i=0;i<writers.length;i++){
     const w=value(writers,i);if(!plain(w))return pass('unknown-writer');
     const name=value(w,'name'),slot=value(w,'slot'),pane=value(w,'pane'),state=value(w,'state');
     if(!validID(name)||!SLOTS.has(slot)||!Number.isSafeInteger(pane)||pane<0||pane>=value(value(scene,'view'),'panes')||
        !['active','disabled','queued'].includes(state))return pass('unknown-writer');
     const key=slot+':'+pane;
     if(occ.has(key+':'+name))return pass('duplicate-writer');
     occ.add(key+':'+name);
     if(state!=='disabled')claims.set(key,[...(claims.get(key)??[]),[name,state]]);
   }
   const hide=[];
   for(let i=0;i<rows.length;i++){
     const n=rows[i],slot=value(n,'slot'),pane=value(n,'pane'),writer=value(n,'writer');
     if(value(n,'kind')!=='mock-overlay'||value(n,'layer')!=='overlay'||value(n,'visibility')!=='optional'||
        value(n,'protect')!==false||!badge(value(n,'badge'))||!SLOTS.has(slot)||
        !Number.isSafeInteger(pane)||pane<0||pane>=value(value(scene,'view'),'panes'))continue;
     const slotClaims=claims.get(slot+':'+pane);
     if(slotClaims?.length!==1||slotClaims[0][0]!==writer||slotClaims[0][1]!=='active')continue;
     const a=anchors.get(value(n,'anchorId'));
     // Require the exact immediately preceding stable anchor in the same pane and slot.
     if(!a||a.idx!==i-1||value(a.row,'kind')!=='layout-anchor'||value(a.row,'slot')!==slot||
        value(a.row,'pane')!==pane||value(a.row,'stable')!==true||value(a.row,'protect')!==true)continue;
     hide.push(Object.freeze({overlay:value(n,'id'),preservedAnchor:value(a.row,'id'),index:i,pane}));
   }
   return hide.length?{hide:Object.freeze(hide),reason:'local-promo-overlay'}:pass('no-proof');
 }catch{return pass('unrecognized');}
}
module.exports={plan,MAX_NODES,MAX_WRITERS};
