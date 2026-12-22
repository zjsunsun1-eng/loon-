'use strict';
// Isolated synthetic end-to-end lab. Trusted local fixtures; never speaks to Loon or network.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{gzipSync}=require('node:zlib');
const G=require('./guarded-display.js');
const D=require('../phase-13/data/data-policy.cjs'),E=require('../phase-13/base/exchange.cjs');
const P16=require('../phase-16/prototype.cjs'),S17=require('../phase-17/settings-core.cjs'),A18=require('../phase-18/parameter-adapter.js');
const B19=require('../phase-19/binary-text.js'),Z19=require('../phase-19/compression-pipeline.cjs'),L20=require('../phase-20/async-lifecycle.js');
const P25=require('../phase-25/loon-rule-parser.js'),T25=require('../phase-25/rule-trace.cjs');
const ROUTE=P16.ROUTE;
const defs={feed:{type:'boolean',default:true},side:{type:'boolean',default:true}};
const typed=A18.create(defs,defs,{});
const settings=S17.createSettings({flags:{'display.feed':{type:'boolean',default:true,remote:true},'display.side':{type:'boolean',default:true,remote:true}},v1Keys:{feed:'display.feed',side:'display.side'}});
const contracts=[{flag:'feed',target:['cards']},{flag:'side',target:['side','cards']}].map(x=>({...x,evidence:[{path:['kind'],value:'demo-promo'},{path:['placement'],value:'lab-paid'}],protect:[['pinned'],['essential']]}));
const cond='${url} ~= /^https:\\/\\/display\\.example\\/lab\\/feed$/ && ${request.method} == "GET" && ${response.status} == 200';
const parsedScript=P25.parse('response if '+cond+' && (${feed} == true || ${side} == true) then script("isolated-display.js", {${feed}, ${side}})',{dialect:'script-v2',types:{feed:'boolean',side:'boolean'}});
const parsedRewrite=P25.parse('response if '+cond+' then response.json.delete("fixture-only")',{dialect:'rewrite-v2'});
const paths=['./guarded-display.js','./system-lab.cjs','../phase-13/base/exchange.cjs','../phase-13/data/data-policy.cjs','../phase-16/prototype.cjs','../phase-17/settings-core.cjs','../phase-18/parameter-adapter.js','../phase-19/binary-text.js','../phase-19/compression-pipeline.cjs','../phase-20/async-lifecycle.js','../phase-25/loon-rule-parser.js','../phase-25/rule-trace.cjs','../phase-25/url-rule-proof.cjs'];
function digest(){const h=crypto.createHash('sha256');for(const p of paths){h.update(p+'\x00');const b=fs.readFileSync(path.resolve(__dirname,p));h.update(String(b.length)+'\x00');h.update(b)}return h.digest('hex')}
const loadedDigest=digest();
function expectedManifestDigest(){return loadedDigest}
function flags(snapshot){
 const a=settings.effective(settings.importState(snapshot));
 const r=typed.effective(typed.decode({feed:a['display.feed'],side:a['display.side']},'typed-v2'));
 if(!r.ok)throw Error('settings');return r.values;
}
const explicit=row=>row!==null&&typeof row==='object'&&!Array.isArray(row)&&Object.hasOwn(row,'kind')&&row.kind==='demo-promo'&&Object.hasOwn(row,'placement')&&row.placement==='lab-paid'&&Object.hasOwn(row,'pinned')&&row.pinned===false&&Object.hasOwn(row,'essential')&&row.essential===false;
// Independent old lexical scanner compares exact survivor text, outer bytes and counts.
// Does not allow any arbitrary executable selector supplied by caller.
function validateEdit(before,result,target){
 const old=D.nodeAt(D.scanJSON(before),target);
 if(!old?.entries||!result.ok)return false;
 if(result.reason==='all-removal')return false;
 const survivors=old.entries.filter(r=>!explicit(JSON.parse(before.slice(r.start,r.end))));
 if(old.entries.length===survivors.length)return !result.changed&&result.body===before&&result.removed===0;
 if(!survivors.length||!result.changed||result.removed!==old.entries.length-survivors.length)return false;
 const next=D.nodeAt(D.scanJSON(result.body),target);
 if(!next?.entries||next.entries.length!==survivors.length)return false;
 if(before.slice(0,old.start+1)!==result.body.slice(0,next.start+1)||before.slice(old.end-1)!==result.body.slice(next.end-1))return false;
 return survivors.every((r,i)=>before.slice(r.start,r.end)===result.body.slice(next.entries[i].start,next.entries[i].end));
}
function apply(input,config){
 const original=input?.bytes, pass=reason=>({changed:false,bytes:original,reason,removed:0});
 try{
  if(!input||!config||!Buffer.isBuffer(original)||original.length>262144||
     input.writer!=='sole-verified'||input.url!==ROUTE||input.method!=='GET'||input.status!==200||
     input.mediaType!=='application/json'||!['identity','gzip'].includes(input.encoding))return pass('input-guard');
  if(config.manifestDigest!==loadedDigest||config.generation!==config.expectedGeneration||
     !Number.isSafeInteger(config.generation)||config.generation<0||typeof config.bodyRewrite!=='boolean')return pass('version-or-generation');
  const f=flags(config.snapshot);
  const plan=T25.trace(config.bodyRewrite?[parsedRewrite,parsedScript]:[parsedScript],{url:input.url,method:input.method,status:input.status,args:f,defaults:{}});
  if(plan.status!=='known'||plan.trace.length!==1||plan.trace[0].kind!=='script')return pass('no-sole-script');
  let decoded=original;
  if(input.encoding==='gzip'){
   const z=Z19.decodeObserved(original,{representation:'wire',contentEncoding:'gzip'},{maxDecodedBytes:524288,maxTotalDecodedBytes:524288});
   if(z.status!=='decoded')return pass('encoding');decoded=z.body;
  }
  const text=B19.decodeUTF8(decoded);
  // Synthetic HAR selector from P16, not a real HAR replay.
  const synthetic={log:{entries:[{request:{url:input.url,method:input.method},response:{status:input.status,content:{mimeType:input.mediaType,text}}}]}};
  const projection=P16.select(synthetic);
  if(projection.length!==1)return pass('projection');
  let failReason=null;
  const result=E.runLocal(projection[0],{enabled:true,method:'GET',acceptRoute:u=>u===ROUTE},body=>{
   let current=body,removed=0;
   for(const c of contracts){
    if(!f[c.flag])continue;
    const r=G.edit(current,{enabled:true,target:c.target,evidence:c.evidence,protect:c.protect});
    if(!validateEdit(current,r,c.target)){failReason='contract-rollback';return {body,removed:0,reason:failReason}}
    current=r.body;removed+=r.removed;
   }
   return {body:current,removed,reason:'safe-plan'};
  });
  if(!result.changed)return pass(failReason||result.reason);
  const bytes=Buffer.from(B19.encodeUTF8(result.body));
  const wire=input.encoding==='gzip'?gzipSync(bytes):bytes;
  if(wire.length>262144)return pass('output-budget');
  return {changed:true,bytes:wire,reason:'verified-model-edit',removed:result.removed};
 }catch{return pass('transaction-rollback')}
}
function applyAsync(input,config,options={}){
 return new Promise(resolve=>{
  const start=performance.now(), original={changed:false,bytes:input?.bytes,reason:'async-original',removed:0};
  const complete=out=>resolve(out.kind==='replace'?out.value:{...original,reason:out.reason});
  try{
   if(!options||Object.getPrototypeOf(options)!==Object.prototype||Reflect.ownKeys(options).some(k=>typeof k!=='string'||!['readGeneration','deadlineMs','delayMs'].includes(k)||!Object.hasOwn(Object.getOwnPropertyDescriptor(options,k),'value')))throw Error('invalid options');
   const delay=Object.hasOwn(options,'delayMs')?options.delayMs:0, deadline=Object.hasOwn(options,'deadlineMs')?options.deadlineMs:100;
   if(!Number.isSafeInteger(delay)||delay<0||delay>60000||!Number.isSafeInteger(deadline)||deadline<0||deadline>60000||(Object.hasOwn(options,'readGeneration')&&typeof options.readGeneration!=='function'))throw Error('invalid options');
   L20.start({original,generation:config.generation,readGeneration:options.readGeneration||(()=>config.expectedGeneration),
   deadlineMs:deadline,scheduler:{now:()=>performance.now()-start,set:(ms,f)=>setTimeout(f,ms),clear:id=>clearTimeout(id)},
   transport:(_,reply)=>{const t=setTimeout(()=>{const r=apply(input,config);reply(null,r.changed?{kind:'replace',value:r}:{kind:'noop'});reply(null,{kind:'replace',value:r})},delay);return ()=>clearTimeout(t)},complete});}catch{resolve({...original,reason:'async-invalid-options'})}
 });
}
module.exports={apply,applyAsync,expectedManifestDigest,ROUTE};
