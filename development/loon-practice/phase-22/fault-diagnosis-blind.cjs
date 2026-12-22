'use strict';
const A=require('node:assert/strict');
const I=require(process.argv.at(-1));const diagnose=I.diagnose??I;
const rt={id:'main',host:'demo.test',path:'/lab/garden-wall',method:'GET',kind:'rewrite',enabled:true};
const mx={...rt,id:'other-writer',kind:'script'};
const url='https://demo.test/lab/garden-wall';
const har=(u,s=200)=>JSON.stringify({log:{entries:[{request:{url:u,method:'GET'},response:{status:s}}]}});
const m={route:'garden/wall',version:'d98',businessTag:'original-garden-evidence'};
const promo={rowKey:'train-promotion-04',style:'board-feature',issuer:'catalog-board-2'};
const normal={rowKey:'train-clean-79',style:'board-feature',issuer:'editorial',slot:12};
const body=(rows=[normal,promo],tail={kind:'a'})=>({feed:{rows,overflow:[],tail}});
const base=body();
const drift=body(undefined,{kind:{newSlot:'a'}});
function side(o={}){const {u=url,status=200,routes=[rt],b=base,meta=m}=o;return {har:har(u,status),status,routeOptions:{routes,expected:'main'},shape:{samples:[b],meta:{route:meta.route,version:meta.version}}}}
const report=(o,n,more={})=>diagnose({old:side(o),new:side(n),...more});
function only(r,names){A.equal(r.ok,true);A.deepEqual([...r.signals].sort(),[...names].sort());A.equal(r.primary,names.length===1?names[0]:'multiple')}
const first={path:['feed','rows'],idKey:'rowKey',markers:[{key:'style',value:'board-feature'},{key:'issuer',value:'catalog-board-2'}]};
const second={...first,path:['feed','overflow']};
const evidence={...m,candidates:[first,second],samples:[{body:base,promos:['train-promotion-04'],normals:['train-clean-79']}]};
let count=0,fail=[];
function t(label,fn){count++;try{fn()}catch(e){fail.push({label,message:e.message})}}
t('new exact-host unmatched route classification; no evidence means no accepted candidate',()=>{const r=report({}, {u:url+'-extension'});only(r,['route-drift']);A.notEqual(r.candidate?.ok,true)});
t('different host is not in-scope route drift',()=>only(report({}, {u:'https://unrelated-fixture.test/lab/garden-wall'}),['unresolved']));
t('overlapping writers veto candidate despite additional schema drift',()=>{const r=report({}, {routes:[rt,mx],b:drift},{candidateEvidence:evidence});only(r,['rule-overlap','schema-drift']);A.notEqual(r.candidate?.ok,true)});
t('HTTP error and structural shape drift remain two independent signals',()=>{const r=report({}, {status:429,b:drift},{candidateEvidence:evidence});only(r,['response-status','schema-drift']);A.notEqual(r.candidate?.ok,true)});
t('protected changes distinguish missing from modified, regression vetoes otherwise eligible repair',()=>{const other={rowKey:'explicit-protected-two',style:'ordinary',issuer:'field-notes'};const shadow={rowKey:'explicit-protected-three',style:'ordinary',issuer:'field-notes'};const protect={before:body([normal,other,shadow,promo]),after:body([{...normal,slot:73},shadow,promo]),path:['feed','rows'],idKey:'rowKey',normalIds:[normal.rowKey,other.rowKey,shadow.rowKey]};const r=report({}, {b:drift},{protection:protect,candidateEvidence:evidence});only(r,['schema-drift','protected-regression']);A.equal(r.protection.checked,3);A.equal(r.protection.missing,1);A.equal(r.protection.modified,1);A.equal(r.protection.ok,false);A.notEqual(r.candidate?.ok,true)});
t('clean controls allow one independently labeled repair path',()=>{const protect={before:base,after:drift,path:['feed','rows'],idKey:'rowKey',normalIds:[normal.rowKey]};const r=report({}, {b:drift},{protection:protect,candidateEvidence:evidence});only(r,['schema-drift']);A.equal(r.protection.checked,1);A.equal(r.protection.missing,0);A.equal(r.protection.modified,0);A.equal(r.protection.ok,true);A.equal(r.candidate.ok,true);A.ok(r.candidate.plan)});
t('two candidate paths and wrong new scope each withhold repair',()=>{let double=body();double.feed.overflow=double.feed.rows.slice();const ev={...evidence,samples:[{...evidence.samples[0],body:double}]};const ambiguous=report({}, {b:drift},{candidateEvidence:ev}),wrong=report({}, {b:drift},{candidateEvidence:{...evidence,version:'d99'}});for(const r of [ambiguous,wrong]){only(r,['schema-drift']);A.notEqual(r.candidate?.ok,true)}});
t('malformed capture yields explicit unresolved error, no accepted candidate',()=>{const r=diagnose({old:side(),new:{...side(),har:'{"bad":'},candidateEvidence:evidence});A.equal(r.ok,false);A.deepEqual(r.signals,['unresolved']);A.equal(r.primary,'unresolved');A.notEqual(r.candidate?.ok,true)});
console.log(JSON.stringify({node:process.version,suite:'p22-independent-diagnosis',count,passed:count-fail.length,fail}));
if(fail.length)process.exitCode=1;
