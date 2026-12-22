'use strict';
// Local response wrapper. It never issues a request, sets headers, or writes a file.
const MAX_BODY=512*1024;
function runLocal(exchange,policy,transform){
 let body;
 const pass=reason=>({body,changed:false,reason});
 try{
  if(!exchange||!policy||typeof transform!=='function')return pass('bad-contract');
  body=exchange.body;
  if(policy.enabled!==true)return pass('disabled');
  if(exchange.phase!=='response'||typeof exchange.method!=='string'||exchange.method!==policy.method||exchange.status!==200)return pass('phase-method-status');
  if(typeof exchange.url!=='string'||exchange.url.length>1024||typeof policy.acceptRoute!=='function'||policy.acceptRoute(exchange.url)!==true)return pass('route');
  if(typeof body!=='string'||body.length>MAX_BODY||Buffer.byteLength(body)>MAX_BODY)return pass('body-budget');
  if(typeof exchange.mediaType!=='string'||!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(exchange.mediaType))return pass('media');
  if(exchange.contentEncoding!==undefined&&exchange.contentEncoding!=='identity')return pass('encoding-unverified');
  if(exchange.writer!=='sole-verified')return pass('writer-unverified');
  const value=transform(body);
  if(!value||typeof value.body!=='string'||value.body.length>MAX_BODY||Buffer.byteLength(value.body)>MAX_BODY)return pass('bad-return');
  if(value.body===body)return pass(value.reason??'unchanged');
  try{JSON.parse(value.body)}catch{return pass('invalid-return');}
  return {body:value.body,changed:true,reason:'render-transform',removed:Number.isSafeInteger(value.removed)&&value.removed>0?value.removed:0};
 }catch{return pass('handler-error');}
}
module.exports={runLocal,MAX_BODY};
