'use strict';
// Synthetic display prototype; not a Loon subscription or network request.
const {editList}=require('../phase-13/data/data-policy.cjs');
const {runLocal}=require('../phase-13/base/exchange.cjs');
const ROUTE='https://display.example/lab/feed';
const matches=u=>u===ROUTE;
const isPromo=r=>r!==null&&typeof r==='object'&&!Array.isArray(r)&&
 Object.hasOwn(r,'kind')&&r.kind==='lab-promo'&&
 Object.hasOwn(r,'placement')&&r.placement==='synthetic-feed'&&
 Object.hasOwn(r,'pinned')&&r.pinned===false;
const select=(har)=> {
 if(!Array.isArray(har?.log?.entries)||har.log.entries.length>128)throw Error('fixture shape');
 return har.log.entries.flatMap(e=>{
   const q=e?.request,r=e?.response;
   if(!matches(q?.url)||q?.method!=='GET'||r?.status!==200||
      r?.content?.mimeType!=='application/json'||typeof r.content.text!=='string'||
      r.content.encoding!==undefined)return [];
   return [{url:q.url,status:r.status,mediaType:r.content.mimeType,body:r.content.text,
      method:q.method,phase:'response',writer:'sole-verified'}];
 });
};
const handle=(response,enabled)=>runLocal(response,{enabled,method:'GET',acceptRoute:matches},
 body=>editList(body,['cards'],isPromo));
module.exports={ROUTE,select,handle};
