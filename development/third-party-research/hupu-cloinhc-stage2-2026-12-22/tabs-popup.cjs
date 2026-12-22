'use strict';
// Synthetic UI policy only; no adapter or production response writes.
function key(x) { return typeof x==='string' && /^[a-z][a-z0-9_-]{0,47}$/.test(x); }
function dense(a,max){return Array.isArray(a)&&a.length<=max&&Array.from({length:a.length},(_,i)=>Object.hasOwn(a,i)).every(Boolean)}
function stageTabs(body, spec) {
  const pass=()=>({body,changed:false});
  try {
  if (!spec || spec.scope!=='synthetic-match-display-v1' || spec.enabled!==true || !dense(spec.approvedRemovalIds,64) || !spec.approvedRemovalIds.length || spec.approvedRemovalIds.length>64 || !spec.approvedRemovalIds.every(key) || !dense(spec.eligibleDefaultIds,64) || spec.eligibleDefaultIds.length>64 || !spec.eligibleDefaultIds.every(key)) return pass();
  if (!body || !dense(body.items,128) || !body.items.length || body.items.length>128 || !key(body.selected) || !body.items.every(item=>item && key(item.id))) return pass();
  const ids=new Set(body.items.map(item=>item.id));
  const remove=new Set(spec.approvedRemovalIds);
  if (ids.size!==body.items.length || !ids.has(body.selected) || remove.size!==spec.approvedRemovalIds.length || spec.eligibleDefaultIds.some(id=>remove.has(id))) return pass();
  if (body.items.some(item=>remove.has(item.id) && item.displayOnly!==true)) return pass();
  const items=body.items.filter(item=>!remove.has(item.id));
  if (!items.length || items.length===body.items.length) return pass();
  const retained=new Set(items.map(item=>item.id));
  if (retained.has(body.selected)) return {body:{...body,items},changed:true};
  const selected=spec.eligibleDefaultIds.find(id=>retained.has(id));
  return selected ? {body:{...body,items,selected},changed:true} : pass();
  }catch{return pass()}
}
function inspectPopup(body, context) {
  let candidate=false;try{candidate=Boolean(context && context.boundary==='synthetic-renderer-v1' && context.enabled===true && context.role==='reward-ad-promotion' && context.kind==='dialog' && context.entitlementIndependent===true);}catch{}
  return {body,changed:false,candidate};
}
module.exports={stageTabs,inspectPopup};
