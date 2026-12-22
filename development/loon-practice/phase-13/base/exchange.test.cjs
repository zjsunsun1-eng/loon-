'use strict';
const t=require('node:test'),a=require('node:assert/strict'),{runLocal,MAX_BODY}=require('./exchange.cjs'),{checkPreflight,digest}=require('./preflight.cjs');
const q={body:'{ "n":1 }',url:'https://fixture.invalid/feed',phase:'response',method:'GET',status:200,mediaType:'application/json; charset=UTF-8',writer:'sole-verified'};
const policy={method:'GET',enabled:true,acceptRoute:url=>url===q.url};
t('exact context or untouched malformed, close variants, phase, encoding, MIME and writer',()=>{
 for(const patch of [{url:q.url+'/more'},{status:502},{status:'200'},{phase:'request'},{method:'POST'},{mediaType:'text/plain'},{contentEncoding:'br'},{writer:'unknown'}]){
  const x={...q,...patch};a.equal(runLocal(x,policy,()=>{a.fail('handler called');}).body,q.body);
 }
});
t('exceptions, invalid output, budget all preserve original',()=>{
 for(const fn of [()=>{throw Error('private payload')},()=>({body:'{invalid}'}),()=>({body:' '.repeat(MAX_BODY+1)}),()=>null])
  a.equal(runLocal(q,policy,fn).body,q.body);
 a.deepEqual(runLocal(q,policy,()=>({body:'{}',removed:1})),{body:'{}',changed:true,reason:'render-transform',removed:1});
 a.equal(runLocal(q,policy,b=>({body:b})).changed,false);
});
t('preflight enforces version, frozen artifact SHA and development only',()=>{
 const b=Buffer.from('fixture');const p={build:1028,expectedBuild:1028,developmentPrefix:'development/loon-practice/phase-13/',baseline:{'safe.plugin':digest(b)},files:{'safe.plugin':b},changed:['development/loon-practice/phase-13/t.cjs']};
 a.equal(checkPreflight(p).ok,true);
 for(const change of [{changed:['safe.plugin']},{changed:[p.developmentPrefix+'../t']},{files:{'safe.plugin':Buffer.from('changed')}},{build:1033},{baseline:{}}])a.equal(checkPreflight({...p,...change}).ok,false);
});
