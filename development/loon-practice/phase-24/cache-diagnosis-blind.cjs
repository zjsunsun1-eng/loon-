'use strict';
const A=require('node:assert/strict');
const I=require(process.argv.at(-1)); const C=I.CacheDiagnosis??I;
const dest='https://cache.example.invalid/assets/exercise.js?v=freeze27';
const h='a1'.repeat(32),old='d8'.repeat(32),e={url:dest,digest:h};
const ins=(o)=>C.inspect(e,{requestUrl:dest,...o});
const pack={url:dest,digest:h,etag:'"ash-27"'};
const valid304={status:304,cached:pack,ifNoneMatch:'W/"ash-27"',response:{etag:'"ash-27"'}};
const validLoad={digest:h,run:'offline-23'};
const validFun={digest:h,run:'offline-23',passed:true};
let count=0,fail=[];
function t(label,fn){count++;try{fn()}catch(e){fail.push({label,message:e.message})}}
function f(r,o){A.equal(r.ok,true);for(const [k,v] of Object.entries(o)) A.equal(r[k],v);}
t('200 exact digest no load cannot prove end to end',()=>f(ins({status:200,response:{digest:h,etag:'"content"'}}),{download:'matched',cache:'body-200',load:'unknown',function:'unknown',linked:false}));
t('200 matching stale validator but different bytes cannot match download',()=>{const r=ins({status:200,cached:pack,ifNoneMatch:pack.etag,response:{digest:old,etag:pack.etag},loaded:validLoad,functional:validFun});f(r,{download:'mismatch',load:'matched',function:'matched',linked:false})});
t('cross-layer success only with matching digest and same scoped run',()=>f(ins({status:200,response:{digest:h},loaded:validLoad,functional:validFun}),{download:'matched',load:'matched',function:'matched',linked:true}));
t('weak/strong ETag comparison validates observed known 304 cache representation',()=>f(ins(valid304),{download:'matched',cache:'revalidated',linked:false}));
t('304 with missing or unrelated validator remains unproved',()=>{for(const a of [{...valid304,ifNoneMatch:undefined},{...valid304,ifNoneMatch:'"different"'},{...valid304,response:{}},{...valid304,ifNoneMatch:'*'},{...valid304,ifNoneMatch:'"ash-27", "else"'}]){let r=ins(a);if(r.ok)f(r,{download:'unknown',cache:'unproved-304',linked:false});else A.equal(typeof r.reason,'string')}});
t('304 exact validators cannot make wrong cached content current',()=>f(ins({...valid304,cached:{...pack,digest:old}}),{download:'mismatch',cache:'stale-bytes',linked:false}));
t('304 rejects cache representation from other version query',()=>f(ins({...valid304,cached:{...pack,url:dest.replace('freeze27','freeze26')}}),{download:'unknown',cache:'unproved-304',linked:false}));
t('304 no-store not accepted as reusable evidence',()=>f(ins({...valid304,response:{...valid304.response,cacheControl:'no-store, max-age=120'}}),{download:'unknown',cache:'unproved-304',linked:false}));
t('requested version must match exact URL before byte match',()=>f(ins({requestUrl:dest.replace('freeze27','freeze26'),status:200,response:{digest:h}}),{download:'unknown',cache:'url-mismatch',linked:false}));
t('function cannot be linked with absent or different load run',()=>{for(const a of [{},{loaded:{...validLoad,run:'offline-91'}}]){const r=ins({status:200,response:{digest:h},functional:validFun,...a});A.equal(r.linked,false);A.notEqual(r.function,'matched')}});
t('negative functional evidence for aligned load reports fail not success',()=>f(ins({status:200,response:{digest:h},loaded:validLoad,functional:{...validFun,passed:false}}),{download:'matched',load:'matched',function:'failed',linked:false}));
t('device observed other version independent from HTTP 200',()=>f(ins({status:200,response:{digest:h},loaded:{...validLoad,digest:old},functional:{...validFun,digest:old}}),{download:'matched',load:'mismatch',linked:false}));
t('no-cache and observed age do not independently assert staleness',()=>{let r=ins({status:200,response:{digest:h,cacheControl:'no-cache, max-age=89',age:240}});f(r,{download:'matched',cache:'body-200'});A.equal(r.policy.noCache,true);A.equal(r.policy.noStore,false);A.equal(r.policy.ageSeconds,240);A.equal(r.policy.maxAgeSeconds,89)});
t('non-200 response cannot authorize download',()=>{for(const status of [204,404,503]){const r=ins({status,response:{etag:'"ash-27"'}});f(r,{linked:false});A.notEqual(r.download,'matched')}});
t('nonmatching unsafe state not leaked into verdict',()=>{let r=ins({status:200,response:{digest:h},loaded:{digest:h,run:'raw header secret note>'}});A.equal(r.ok,false);A.ok(!JSON.stringify(r).includes('secret note'))});
console.log(JSON.stringify({node:process.version,suite:'p24-cache-evidence-blind',count,passed:count-fail.length,fail}));if(fail.length)process.exitCode=1;
