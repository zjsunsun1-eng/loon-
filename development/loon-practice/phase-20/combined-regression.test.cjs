'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const L=require('./async-lifecycle.js'),B=require('./mock-host-bridge.js');
const root=process.env.PREVIOUS_PHASES||path.join(__dirname,'..');
const A=require(path.join(root,'phase-18','parameter-adapter.js'));
const T=require(path.join(root,'phase-19','binary-text.js'));
const P=require(path.join(root,'phase-19','wire-proto.js'));
const schema={enabled:{type:'boolean',default:false}};
const adapter=A.create(schema,schema,{});
const scheduler={now:()=>performance.now(),set:(ms,fn)=>setTimeout(fn,Math.ceil(ms)+2),clear:clearTimeout};
const original='synthetic original display';
const normal=Buffer.from('22020802488100','hex'),promo=Buffer.from('220408011200','hex'),wire=Buffer.concat([normal,promo]),encoded=wire.toString('base64');
function task(setting,body,{defer=false}={}){
 let result=[],cb,release,gen=1;
 const completed=new Promise(r=>release=r);
 const valid=adapter.decode(setting,'typed-v2');
 const host={get(req,f){cb=f;if(!defer)f(null,{status:200},body);},done(x){result.push(x);release();}};
 const bridge=B.create('loon',host,30,data=>{
  if(!valid.ok||adapter.effective(valid).values.enabled!==true)return {kind:'noop'};
  try{
   const r=P.removeDemoPromo(T.decodeBase64(data));
   if(!r.ok||!r.changed)return {kind:'noop'};
   return {kind:'replace',value:T.encodeBase64(r.bytes)};
  }catch{return {kind:'noop'};}
 });
 L.start({original,generation:1,readGeneration:()=>gen,deadlineMs:80,scheduler,transport:bridge.transport,complete:bridge.complete});
 return {completed,result,finish(){cb(null,{status:200},body);},change(){gen=2;}};
}
test('prior v18 and v19 reused on explicitly enabled synthetic response',async()=>{
 const t=task({enabled:true},encoded);await t.completed;assert.deepEqual(t.result,[{body:normal.toString('base64')}]);
});
test('false, missing and invalid settings preserve original host body',async()=>{
 for(const a of [{enabled:false},{},{enabled:'true'}]){const t=task(a,encoded);await t.completed;assert.deepEqual(t.result,[{}]);}
});
test('malformed encoding and unknown protocol do not modify',async()=>{
 for(const a of ['AB==',Buffer.from('0b0c','hex').toString('base64')]){const t=task({enabled:true},a);await t.completed;assert.deepEqual(t.result,[{}]);}
});
test('outdated generation ignores valid target body',async()=>{
 const t=task({enabled:true},encoded,{defer:true});t.change();t.finish();await t.completed;assert.deepEqual(t.result,[{}]);
});
test('already clean body preserves original rather than re-encoding',async()=>{
 const t=task({enabled:true},normal.toString('base64'));await t.completed;assert.deepEqual(t.result,[{}]);
});
