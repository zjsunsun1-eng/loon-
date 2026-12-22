'use strict';
const U = require('./url-rule-proof.cjs');
const UNKNOWN=Symbol('unknown'), own=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k);
function value(v,c){
 if(!v||typeof v!=='object')return UNKNOWN;
 if(v.kind==='literal')return v.value;
 if(v.kind==='bindings'){const a=Object.create(null);for(const item of v.items){const x=value(item,c);if(x===UNKNOWN)return UNKNOWN;a[item.name]=x}return a}
 if(v.kind==='array'){const a=v.items.map(x=>value(x,c));return a.includes(UNKNOWN)?UNKNOWN:a}
 if(v.kind==='template'){const a=v.parts.map(x=>typeof x==='string'?x:value(x,c));return a.some(x=>x===UNKNOWN||x===null||typeof x==='object')?UNKNOWN:a.join('')}
 if(v.kind==='var'){
  const n=v.name;
  if(v.scope==='argument'){const x=own(c.args,n)?c.args[n]:c.defaults?.[n];return typeof x===v.type?x:UNKNOWN}
  if(v.scope==='builtin'){if(n==='url')return c.url;if(n==='request.method')return c.method;if(n==='response.status')return c.status}
 }
 return UNKNOWN;
}
function condition(n,c){
 if(!n)return UNKNOWN;
 if(n.kind==='and'||n.kind==='or'){
  const a=condition(n.left,c),b=condition(n.right,c);
  if(a===UNKNOWN||b===UNKNOWN)return UNKNOWN;
  return n.kind==='and'?a&&b:a||b;
 }
 if(n.kind!=='compare'||n.capture)return UNKNOWN;
 const a=value(n.left,c);
 if(a===UNKNOWN)return UNKNOWN;
 if(n.op==='=='){const b=value(n.right,c);return b===UNKNOWN?UNKNOWN:a===b}
 if(n.op==='~='&&n.left.name==='url'&&n.right.kind==='regex'&&!n.right.flags){
  const p=U.parseRule(n.right.source);
  if(p.status!=='supported')return UNKNOWN;
  const q=c.url.indexOf('?'), path=q<0?c.url:c.url.slice(0,q);
  return p.routes.some(r=>path==='https://'+r.host+r.path&&(q<0?r.query!=='required':r.query!=='none'));
 }
 return UNKNOWN;
}
function contextOK(c){
 // profile excludes alternate URL encodings, noncanonical ports, fragments, and non-ASCII.
 return c&&typeof c.url==='string'&&c.url.length<=4096&&!/[\r\n\u2028\u2029]/.test(c.url)&&/^https:\/\/[a-z0-9.-]+\/[a-z0-9/-]*(?:\?[A-Za-z0-9._~%=&+\-]*)?$/.test(c.url)&&
 typeof c.method==='string'&&/^[A-Z]+$/.test(c.method)&&Number.isInteger(c.status)&&c.status>=100&&c.status<=599;
}
function normalizeAction(a,c){
 const args=a.args.map(v=>value(v,c));
 if(args.includes(UNKNOWN))return UNKNOWN;
 // Flatten documented batch actions to the same ordered scalar action sequence.
 if(args.some(Array.isArray)){
   if(!args.every(Array.isArray)||args.some(x=>x.length!==args[0].length||!x.length))return UNKNOWN;
   return args[0].map((_,i)=>({action:a.name,args:args.map(x=>x[i])}));
 }
 return [{action:a.name,args}];
}
function trace(rules,c){
 const unknown=reason=>({status:'unknown',reason});
 if(!Array.isArray(rules)||rules.length>128||!contextOK(c))return unknown('context/profile');
 const ast=rules.map(x=>x?.ok===true?x.ast:x);
 if(ast.some(x=>!x||!['rewrite','script'].includes(x.kind)||!['request','response'].includes(x.phase)))return unknown('unknown grammar');
 const out=[];
 for(const phase of ['request','response']){
  let block=false,terminal=false;
  for(const r of ast){
   if(r.kind!=='rewrite'||r.phase!==phase)continue;
   const hit=condition(r.condition,c);if(hit===UNKNOWN)return unknown('unsupported condition');if(!hit)continue;
   for(const a of r.actions){
    if(a.name==='url.replace'||a.name==='redirect'||/\.body\.mock(?:_file)?$/.test(a.name))return unknown('URL/mock changes require separate model');
    if(!/^(?:reject(?:_img|_array|_dict|_video)?|(?:request|response)\.(?:header\.(?:set|add|del)|json\.(?:add|delete|replace)))$/.test(a.name))return unknown('unsupported action');
    const vals=normalizeAction(a,c);if(vals===UNKNOWN)return unknown('unsupported action values');
    for(const v of vals)out.push({phase,kind:'rewrite',...v});
    if(a.name.includes('.json.'))block=true;
    if(a.name.startsWith('reject')){if(phase!=='request')return unknown('terminal phase');terminal=true;break;}
   }
   if(terminal)break;
  }
  if(terminal)return {status:'known',trace:out,scope:'fixed-context-plan'};
  if(block)continue;
  for(const r of ast){
   if(r.kind!=='script'||r.phase!==phase)continue;
   const options=[];
   for(const o of r.options||[]){const v=value(o.value,c);if(v===UNKNOWN)return unknown('unsupported option');options.push([o.name,v]);}
   if(options.some(([k,v])=>k==='enable'&&v===false))continue;
   const hit=condition(r.condition,c);if(hit===UNKNOWN)return unknown('unsupported script condition');if(!hit)continue;
   const actions=r.actions.flatMap(a=>{const v=normalizeAction(a,c);return v===UNKNOWN?[UNKNOWN]:v});
   if(actions.includes(UNKNOWN)||actions.length!==1||actions[0].action!=='script')return unknown('unsupported script args');
   out.push({phase,kind:'script',...actions[0],options:options.sort((a,b)=>a[0].localeCompare(b[0]))});break;
  }
 }
 return {status:'known',trace:out,scope:'fixed-context-plan'};
}
function compareTraces(before,after,contexts){
 if(!Array.isArray(contexts)||contexts.length<1||contexts.length>4096)return {status:'unknown',reason:'invalid contexts'};
 let unknown=0;
 for(let i=0;i<contexts.length;i++){const a=trace(before,contexts[i]),b=trace(after,contexts[i]);if(a.status!=='known'||b.status!=='known'){unknown++;continue}if(JSON.stringify(a.trace)!==JSON.stringify(b.trace))return {status:'different',index:i,witness:contexts[i],before:a.trace,after:b.trace,unknown};}
 return unknown?{status:'unknown',unknown,checked:contexts.length}:{status:'sampled-equivalent',checked:contexts.length};
}
module.exports={trace,compareTraces};
