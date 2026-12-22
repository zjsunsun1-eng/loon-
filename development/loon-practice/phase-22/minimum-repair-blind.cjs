'use strict';
const A=require('node:assert/strict');
const I=require(process.argv.at(-1)); const T=I.RepairCandidate??I;
const ctx={route:'display/gallery/wall',version:'r37-test',businessTag:'fixture-catalog-display'};
const C={path:['payload','catalog','slots'],idKey:'rowKey',markers:[{key:'style',value:'feature-card'},{key:'issuer',value:'fixture-promo-board'}]};
const X={path:['payload','catalog','elsewhere'],idKey:'rowKey',markers:C.markers};
const p=(rowKey,o={})=>({rowKey,style:'feature-card',issuer:'fixture-promo-board',...o});
const regular=(rowKey,o={})=>({rowKey,style:'feature-card',issuer:'event-curator',text:'unchanged!',...o});
const plainAdLanguage=(rowKey)=>({rowKey,style:'editorial',issuer:'fixture-promo-board',salesWords:'ads / promotion / featured'});
const b=(slots,elsewhere=[regular('unrelated-protected')])=>({payload:{catalog:{slots,elsewhere,paging:{cursor:'seed-origin'}},editorial:{x:['status','text']}},stableRoot:[1,2]});
const make=()=>[{body:b([regular('pilot-demo-normal'),p('pilot-demo-promo')]),promos:['pilot-demo-promo'],normals:['pilot-demo-normal']},{body:b([plainAdLanguage('stage-ref-decoy'),p('stage-unseen-promo'),regular('stage-ref-normal')]),promos:['stage-unseen-promo'],normals:['stage-ref-decoy','stage-ref-normal']}];
const learn=(changes={})=>T.learn({...ctx,candidates:[C,X],samples:make(),...changes});
function usable(res){A.equal(res.ok,true);A.ok(res.plan);return res.plan}
function no(res){A.equal(res.ok,false);A.equal(typeof res.reason,'string')}
function untouched(res,input){A.equal(res.changed,false);A.strictEqual(res.body,input);A.equal(res.removed,0)}
let cases=0,fail=[];
function test(name,fn){cases++;try{fn()}catch(e){fail.push({name,msg:e.message})}}
test('two independent training positives, alternate path cannot satisfy',()=>{usable(learn())});
test('unique plan generalizes to novel promo IDs and retains normal references',()=>{let plan=usable(learn());const decoy=plainAdLanguage('novel-7'),normal=regular('clean-3'),actual=b([p('entirely-new-positive'),decoy,normal]);const r=T.apply(plan,actual,ctx);A.equal(r.changed,true);A.equal(r.removed,1);A.deepEqual(actual.payload.catalog.slots.map(x=>x.rowKey),['entirely-new-positive','novel-7','clean-3']);A.strictEqual(r.body.payload.catalog.slots[0],decoy);A.strictEqual(r.body.payload.catalog.slots[1],normal);A.strictEqual(r.body.payload.catalog.elsewhere,actual.payload.catalog.elsewhere);A.strictEqual(r.body.payload.catalog.paging,actual.payload.catalog.paging);A.strictEqual(r.body.payload.editorial,actual.payload.editorial);A.strictEqual(r.body.stableRoot,actual.stableRoot);untouched(T.apply(plan,r.body,ctx),r.body)});
test('same valid structure in two paths stays ambiguous',()=>{const samples=make().map(s=>({...s,body:b(s.body.payload.catalog.slots,s.body.payload.catalog.slots.slice())}));no(learn({samples}))});
test('alternate path correct for only a subset',()=>{const samples=make();samples[0].body.payload.catalog.elsewhere=samples[0].body.payload.catalog.slots.slice();usable(learn({samples}))});
test('route identity is strict',()=>{const a=b([p('novel-r')]);untouched(T.apply(usable(learn()),a,{...ctx,route:ctx.route+'/shadow'}),a)});
test('version identity is strict',()=>{const a=b([p('novel-v')]);untouched(T.apply(usable(learn()),a,{...ctx,version:'r037-test'}),a)});
test('business tag mismatch refuses',()=>{const a=b([p('novel-b')]);untouched(T.apply(usable(learn()),a,{...ctx,businessTag:'fixture-secondary'}),a)});
test('listed positive is unknown/missing',()=>{const samples=make();samples[1].promos=['unknown-needle'];no(learn({samples}))});
test('listed normal is unknown/missing',()=>{const samples=make();samples[1].normals.push('unknown-guard');no(learn({samples}))});
test('unlabeled marker-match must not be learned',()=>{const samples=make();samples[1].body.payload.catalog.slots.push(p('ambiguous-7'));no(learn({samples}))});
test('a labelled normal has both markers, fail closed',()=>{const samples=make();samples[1].body.payload.catalog.slots.push(p('labelled-guard'));samples[1].normals.push('labelled-guard');no(learn({samples}))});
test('zero positive labels across samples do not yield plan',()=>{let rows=[regular('no-target')];no(learn({samples:[{body:b(rows),promos:[],normals:['no-target']}]}))});
test('duplicate target-path row id prevents first commit',()=>{const a=b([p('duplicate-x'),regular('duplicate-x')]);untouched(T.apply(usable(learn()),a,ctx),a)});
test('absent or nonstring application id prevents first commit',()=>{const plan=usable(learn());for(const id of [undefined,711]){const a=b([p('exact-other'),p(id)]);untouched(T.apply(plan,a,ctx),a)}});
test('lookalikes: missing marker, numeric markers, case variants and ad text retained',()=>{const a=b([p('unknown-x',{issuer:undefined}),p('unknown-y',{issuer:498}),p('unknown-z',{issuer:'Fixture-promo-board'}),plainAdLanguage('sales-x')]);untouched(T.apply(usable(learn()),a,ctx),a)});
test('forged plain plan cannot issue a modification',()=>{const plan=usable(learn());const a=b([p('novel-forged')]);untouched(T.apply({...plan},a,ctx),a)});
test('marker keys same / evidence missing refuses',()=>{no(learn({candidates:[{...C,markers:[C.markers[0],C.markers[0]]}]}));no(learn({businessTag:''}))});
console.log(JSON.stringify({node:process.version,suite:'p22-minimum-repair-blind',cases,passed:cases-fail.length,fail}));
if(fail.length)process.exitCode=1;
