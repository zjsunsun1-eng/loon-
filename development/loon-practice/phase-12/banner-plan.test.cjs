'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {plan,MAX_NODES,MAX_WRITERS}=require('./banner-plan.cjs');
const OPTIONS={hideMockPromotionalOverlay:true,enableFoldableFixture:true};
const anchor=(slot='reader-header',pane=0)=>({id:'mock-anchor-'+slot+'-'+pane,kind:'layout-anchor',pane,slot,stable:true,protect:true});
const overlay=(a,id='mock-overlay-'+a.pane)=>({id,kind:'mock-overlay',slot:a.slot,pane:a.pane,anchorId:a.id,writer:'mock-preview-owner',
  layer:'overlay',visibility:'optional',protect:false,badge:{category:'mock-explicit-banner',source:'local-test-registry',version:1}});
const claim=(slot='reader-header',pane=0,extra={})=>({slot,pane,name:'mock-preview-owner',state:'active',...extra});
const regular=(kind,pane=0)=>({id:'mock-'+kind+'-'+pane,kind,pane,protect:true});
const build=(nodes,writers,extra={})=>({fixture:'stage12-local-display',schema:1,state:'first-stable-frame',
  view:{layout:'phone',panes:1,steady:true},nodes,overlayClaims:writers,...extra});
const a=anchor(),o=overlay(a),base=build([a,o],[claim()]);
const nope=(x,opts=OPTIONS)=>assert.deepEqual(plan(x,opts).hide,[]);

test('ordinary reading and account-related UI rows retained at original indices',()=>{
 const ordinary=['reader','visible-purchase-history-entry','library','favorites','progress','image','error'].map(k=>regular(k));
 const d=build([ordinary[0],a,o,...ordinary.slice(1)],[claim()]), before=JSON.stringify(d);
 assert.deepEqual(plan(d,OPTIONS).hide,[{overlay:o.id,preservedAnchor:a.id,index:2,pane:0}]);
 assert.equal(JSON.stringify(d),before);
 assert.deepEqual(d.nodes.slice(3),ordinary.slice(1));
});
test('sole typed opt-in and no accessor read',()=>{
 for(const q of [{},null,{hideMockPromotionalOverlay:1},{hideMockPromotionalOverlay:'true'},Object.create(OPTIONS)])nope(base,q);
 let calls=0;nope(base,{get hideMockPromotionalOverlay(){calls++;return true;}});assert.equal(calls,0);
});
test('startup/loading/recovery/failed or changing frames cannot hide',()=>{
 for(const state of ['cold','loading','error','incomplete','recovery','transition',null])nope({...base,state});
 nope({...base,view:{...base.view,steady:false}});
});
test('unknown rules, source, shape, conditions or marker all fail conservative',()=>{
 for(const change of [
   {kind:'ordinary-banner'},{visibility:'required'},{layer:'layout'},{protect:true},{protect:'false'},
   {badge:{...o.badge,version:'1'}},{badge:{...o.badge,unknown:true}},{badge:{...o.badge,source:'other'}},
   {pane:'0'},{pane:1},{slot:'unrecognized'}
 ]) nope({...base,nodes:[a,{...o,...change}]});
 for(const d of [null,{},[],{...base,fixture:'capture'},{...base,schema:2},{...base,nodes:[null,o]}])nope(d);
});
test('anchor must be exact, immediately previous, stable, protected and same pane',()=>{
 const cases=[
   [o,a],[a,regular('reader'),o],[{...a,stable:false},o],[{...a,protect:false},o],
   [{...a,kind:'ordinary'},o],[{...a,slot:'library-banner'},o],[a,{...o,anchorId:'mock-unknown'}]
 ];
 for(const nodes of cases)nope({...base,nodes});
});
test('duplicate node ids block otherwise eligible overlay',()=>{
 nope({...base,nodes:[a,o,{...regular('reader'),id:a.id}]});
 nope({...base,nodes:[a,o,{...regular('reader'),id:o.id}]});
});
test('same slot-pane two writers and queued collision are ambiguous',()=>{
 for(const state of ['active','queued'])nope({...base,overlayClaims:[claim(),claim('reader-header',0,{name:'mock-other',state})]});
 nope({...base,overlayClaims:[claim(),claim('reader-header',0,{state:'disabled'})]});
});
test('disabled independent claim does not conflict; unknown/queued sole writers preserve',()=>{
 assert.equal(plan({...base,overlayClaims:[claim(),claim('reader-header',0,{name:'mock-other',state:'disabled'})]},OPTIONS).hide.length,1);
 for(const state of ['disabled','queued','unknown'])nope({...base,overlayClaims:[claim('reader-header',0,{state})]});
 nope({...base,overlayClaims:[claim('reader-header',0,{name:'mock-other'})]});
});
test('different slot is not a competing writer',()=>{
 assert.equal(plan({...base,overlayClaims:[claim(),claim('library-banner',0,{name:'mock-other'})]},OPTIONS).hide.length,1);
});
test('Duo folded and expanded require opt-in, correct number of panes and stable view',()=>{
 for(const [l,p] of [['duo-folded',1],['duo-expanded',2]]){
   const f={...base,view:{layout:l,panes:p,steady:true}};
   assert.equal(plan(f,OPTIONS).hide.length,1);
   nope(f,{hideMockPromotionalOverlay:true});
   nope({...f,view:{...f.view,panes:p===1?2:1}});
 }
});
test('two-pane writer collision confined to affected slot; pane+anchor geometry preserved',()=>{
 const ar=anchor('reader-header',1),ord=regular('library',1), or=overlay(ar);
 const d=build([a,o,ord,ar,or],[claim(),claim('reader-header',0,{name:'mock-colliding'}),
   claim('reader-header',1)],{view:{layout:'duo-expanded',panes:2,steady:true}});
 assert.deepEqual(plan(d,OPTIONS).hide,[{overlay:or.id,preservedAnchor:ar.id,index:4,pane:1}]);
 assert.equal(d.nodes[2],ord);
 nope({...d,nodes:[a,or]});
});
test('does not consult business, media, or protected row payload',()=>{
 let accesses=0;
 const r={...regular('reader'),get data(){accesses++;return {fixture:1};}};
 const d={...base,nodes:[r,a,o],get login(){accesses++;},get history(){accesses++;},get rights(){accesses++;}};
 assert.equal(plan(d,OPTIONS).hide.length,1);assert.equal(accesses,0);
});
test('fixed output and stable second-render visibility projection',()=>{
 const first=plan(base,OPTIONS);assert.deepEqual(plan(base,OPTIONS),first);
 assert.ok(Object.isFrozen(first.hide)&&Object.isFrozen(first.hide[0]));
 const suppressed=new Set(first.hide.map(x=>x.overlay));
 const projection={...base,nodes:base.nodes.filter(x=>!suppressed.has(x.id))};
 nope(projection);assert.equal(base.nodes.length,2);
});
test('large/invalid lists fail open, no persistent or asynchronous work',()=>{
 nope({...base,nodes:Array(MAX_NODES+1)});
 nope({...base,overlayClaims:Array(MAX_WRITERS+1)});
 const malformed=[a,,o];
 nope({...base,nodes:malformed});
});
if(process.env.BENCH==='1'){
 const tail=Array.from({length:MAX_NODES-2},(_,i)=>regular('filler-'+i));
 const d={...base,nodes:[a,o,...tail]},aTimes=[];
 for(let i=0;i<36;i++){
   const t=process.hrtime.bigint();assert.equal(plan(d,OPTIONS).hide.length,1);
   if(i>=6)aTimes.push(Number(process.hrtime.bigint()-t)/1e6);
 }
 aTimes.sort((x,y)=>x-y);
 console.log('BENCH',JSON.stringify({rows:MAX_NODES,samples:30,median_ms:(aTimes[14]+aTimes[15])/2,scope:'synthetic Node presentation decisions only'}));
}
