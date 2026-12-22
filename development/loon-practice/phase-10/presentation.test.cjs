'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {plan,contrast,MAX_ROWS}=require('./presentation.cjs');
const enabled={hideFixturePromo:true};
const mock=(id='fixture-banner')=>({id,component:'mock-banner',purpose:'decorative',important:false,
  marker:{catalog:'toy-campaign-slot',source:'mock-promo-registry',revision:1},
  classification:{kind:'mock-shop-promo',label:'Fixture promotion',attention:'optional'}});
const notice=(kind,id='fixture-'+kind)=>({id,component:'mock-notification',classification:{kind,attention:'required'},important:true});
const rows=[notice('normal'),notice('expiry'),notice('security'),mock()];
const fixture=(components=rows,extra={})=>({fixture:'stage10-local-fixture',schemaVersion:1,surface:'device-list-preview',
  writer:'settled-display',hasActiveReferences:false,components,...extra});
const snapshot=x=>JSON.stringify(x);
const preserves=(x,opts=enabled)=>assert.deepEqual(plan(x,opts).hidden,[]);
test('hide only independently marked synthetic display banner',()=>{
  const f=fixture(),before=snapshot(f);
  assert.deepEqual(plan(f,enabled),{hidden:['fixture-banner'],reason:'mock-promo'});
  assert.equal(snapshot(f),before);assert.equal(f.components,rows);
});
test('typed opt-in only',()=>{
  for(const opts of [undefined,{},true,{hideFixturePromo:false},{hideFixturePromo:1},{hideFixturePromo:'true'},Object.create(enabled)])preserves(fixture(),opts===undefined?{}:opts);
});
test('ordinary, expiry, and security independent protection',()=>{
  for(const kind of ['normal','expiry','security']) {
    const r={...mock(),classification:notice(kind).classification};
    preserves(fixture([r,notice(kind)]));
  }
});
test('abstract blanket alternative conceals protected fixture siblings',()=>{
  assert.deepEqual(contrast(fixture(),enabled),{abstractAggregateHidden:4,candidateHidden:1});
});
test('wrong or missing independent marker and type variants pass',()=>{
  for(const r of [
    {...mock(),marker:undefined},{...mock(),classification:undefined},
    {...mock(),marker:{...mock().marker,revision:'1'}},{...mock(),marker:{...mock().marker,extra:1}},
    {...mock(),classification:{...mock().classification,label:'Fixture promotion-ish'}},
    {...mock(),component:'mock-warning'},{...mock(),purpose:'actionable'},
    {...mock(),important:'false'},{...mock(),important:true},{...mock(),security:true}
  ])preserves(fixture([r,notice('control')]));
});
test('duplicate ID aborts whole plan including other eligible rows',()=>{
  const f=fixture([mock(),notice('expiry','fixture-banner'),mock('fixture-unique')]);preserves(f);
  assert.equal(plan(f,enabled).reason,'collision');
});
test('active reference or unknown writer always preserve',()=>{
  for(const f of [
    fixture(rows,{writer:'active-update'}),fixture(rows,{writer:'queued'}),fixture(rows,{writer:'collision'}),
    fixture(rows,{writer:'unknown'}),fixture(rows,{writer:null}),fixture(rows,{hasActiveReferences:true}),
    fixture(rows,{hasActiveReferences:0}),fixture(rows,{hasActiveReferences:undefined})
  ])preserves(f);
});
test('unknown version, shape, surface, and non-array pass',()=>{
  for(const f of [
    null,{},[],42,fixture(rows,{schemaVersion:2}),fixture(rows,{schemaVersion:'1'}),
    fixture(rows,{surface:'other'}),fixture(rows,{fixture:'capture'}),fixture(null),fixture({}),fixture('nothing')
  ])preserves(f);
});
test('mixed malformed row aborts plan; empty and all-promotional keep UI',()=>{
  for(const r of [null,{},'ad',{id:'not-fixture'}, {id:0},[],[,mock()]])
    preserves(fixture([mock(),r,notice('control')]));
  preserves(fixture([]));preserves(fixture([mock(),mock('fixture-more')]));
});
test('do not call getters for switches, row fields or index access',()=>{
  let n=0;
  const get={get hideFixturePromo(){n++;return true;}};preserves(fixture(),get);
  const m=mock();Object.defineProperty(m,'marker',{get(){n++;return mock().marker;}});preserves(fixture([m,notice('control')]));
  const a=[];Object.defineProperty(a,0,{get(){n++;return mock();}});preserves(fixture(a));assert.equal(n,0);
});
test('repeat decision deterministic, and projected remaining UI is idempotent',()=>{
  const f=fixture([mock(),...rows.slice(0,3),mock('fixture-extra')]), first=plan(f,enabled);
  assert.deepEqual(first.hidden,['fixture-banner','fixture-extra']);
  assert.deepEqual(plan(f,enabled),first);
  const keep=f.components.filter(x=>!first.hidden.includes(x.id));preserves(fixture(keep));
  assert.equal(f.components.length,5);
});
test('bounded scan, no content changes',()=>{
  const f=fixture(Array.from({length:MAX_ROWS+1},(_,i)=>notice('control','fixture-control-'+i)));preserves(f);
  assert.equal(plan(f,enabled).reason,'rows');
});
if(process.env.BENCH==='1'){
  const f=fixture(Array.from({length:MAX_ROWS},(_,i)=>i===812?mock():notice('control','fixture-control-'+i)));
  const times=[];
  for(let i=0;i<36;i++){
    const t=process.hrtime.bigint();assert.equal(plan(f,enabled).hidden.length,1);
    if(i>=6)times.push(Number(process.hrtime.bigint()-t)/1e6);
  }
  times.sort((a,b)=>a-b);
  console.log('BENCH',JSON.stringify({rows:MAX_ROWS,samples:30,median_ms:(times[14]+times[15])/2,scope:'Node; synthetic UI decisions only'}));
}
