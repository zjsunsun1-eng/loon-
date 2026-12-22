'use strict';
const A=require('node:assert/strict');
const I=require(process.argv.at(-1));
const T=I.CausalAssessment??I;
const c=(f,extra={})=>({context:'golden-window',changed:[f],baseline:'pass',variant:'fail',reversal:'pass',...extra});
const x=(factor,kind,controls=[c(factor),c(factor)])=>({factor,kind,controls});
const ask=(observations=[],experiments=[],scope='synthetic-lab')=>T.assess({scope,observations,experiments});
const o=(stage,state)=>({stage,state});
let count=0,fail=[];
function test(name,fn){count++;try{fn()}catch(e){fail.push({name,message:e.message})}}
function ok(r){A.equal(r.ok,true)}
function none(r){ok(r);A.deepEqual(r.causal,[]);A.notEqual(r.status,'verified-in-model')}
function held(r,f){none(r);A.ok(r.uncertain.some(x=>x.factor===f))}
test('observations keep five faults separate and causal list empty',()=>{let r=ask([o('trigger','not-observed'),o('transport','error'),o('response','non2xx'),o('schema','drift'),o('rules','overlap')]);none(r);A.deepEqual([...r.signals].sort(),['request-not-observed','transport-error','response-status','schema-drift','rule-overlap'].sort());A.equal(r.status,'correlated')});
test('failure-sensitive promo, resource and protected signals stay observations',()=>{let r=ask([o('output','protected-diff'),o('resource','error'),o('promo','confirmed-retained')]);none(r);A.deepEqual([...r.signals].sort(),['protected-regression','resource-error','confirmed-promo-retained'].sort())});
test('unknown/unseen-neutral observations do not assert cause',()=>{let r=ask([o('trigger','unknown'),o('transport','unknown'),o('response','ok'),o('schema','same'),o('rules','clear'),o('output','same'),o('resource','ok'),o('promo','not-confirmed')]);none(r);A.deepEqual(r.signals,[]);A.equal(r.status,'unknown')});
test('test loop plus rollback verifies only model labeled explicit variable',()=>{let r=ask([o('trigger','seen')],[x('alternate-card-rewrite','rule')]);ok(r);A.equal(r.status,'verified-in-model');A.deepEqual(r.causal,[{factor:'alternate-card-rewrite',kind:'rule',status:'verified-in-model'}])});
test('historical archive with same favorable shape cannot verify model or device',()=>held(ask([o('rules','overlap')],[x('alternate-card-rewrite','rule')],'historical-archive'),'alternate-card-rewrite'));
test('one clear cycle insufficient',()=>held(ask([],[x('slot-data','interface',[c('slot-data')])]),'slot-data'));
test('same probable factor with distinct context never treated as independent matched proof',()=>held(ask([],[x('slot-data','interface',[c('slot-data'),c('slot-data',{context:'fresh-window'})])]),'slot-data'));
test('both conditions changed, even when reversal succeeds',()=>held(ask([],[x('ui-branch','client',[c('ui-branch'),c('ui-branch',{changed:['ui-branch','schema-branch']})])]),'ui-branch'));
test('contradictory variant success blocks inference',()=>held(ask([],[x('fixture-tail','script',[c('fixture-tail'),c('fixture-tail',{variant:'pass'})])]),'fixture-tail'));
test('failed reversal blocks inference',()=>held(ask([],[x('fixture-tail','script',[c('fixture-tail'),c('fixture-tail',{reversal:'fail'})])]),'fixture-tail'));
test('indeterminate reversal blocks inference',()=>held(ask([],[x('fixture-tail','script',[c('fixture-tail'),c('fixture-tail',{reversal:'unknown'})])]),'fixture-tail'));
test('same factor listed twice cannot manufacture independent controls',()=>held(ask([],[x('fixture-tail','script'),x('fixture-tail','script')]),'fixture-tail'));
test('two verified factors not collapsed to one when both rigorously controlled',()=>{const r=ask([o('schema','drift'),o('resource','error')],[x('branch-parser','script'),x('latency-window','resource')]);ok(r);A.deepEqual(r.causal.map(y=>y.factor).sort(),['branch-parser','latency-window']);A.deepEqual([...r.signals].sort(),['resource-error','schema-drift'])});
test('free-text stage, unknown stage-state pairing and invalid scope rejected',()=>{for(const r of [ask([o('unsupported-private-note','unknown')]),ask([o('schema','error')]),ask([],[],'actual-device'),ask([],[x('raw / comment <payload>','script')])]){A.equal(r.ok,false);A.ok(!JSON.stringify(r).includes('payload'));}});
console.log(JSON.stringify({node:process.version,suite:'p23-independent-causal',count,passed:count-fail.length,fail}));
if(fail.length)process.exitCode=1;
