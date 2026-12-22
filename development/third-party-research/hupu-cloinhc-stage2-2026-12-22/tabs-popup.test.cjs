const assert=require('node:assert/strict');
const {stageTabs,inspectPopup}=require('./tabs-popup.cjs');
const overview={id:'overview'},community={id:'community'},promo={id:'promo',displayOnly:true},odds={id:'odds'},tail={note:'unchanged'};
const make=(selected='promo',items=[community,promo,overview,odds])=>({items,selected,tail});
const cfg={scope:'synthetic-match-display-v1',enabled:true,approvedRemovalIds:['promo'],eligibleDefaultIds:['overview','community']};
let groups=0;
function run(f) {f();groups++;}
function no(body,spec=cfg){const actual=stageTabs(body,spec);assert.equal(actual.body,body);assert.equal(actual.changed,false);}
run(()=>{const b=make(),a=stageTabs(b,cfg);assert.equal(a.changed,true);assert.equal(a.body.selected,'overview');assert.deepEqual(a.body.items,[community,overview,odds]);assert.equal(a.body.items[0],community);assert.equal(a.body.items[2],odds);assert.equal(a.body.tail,tail);assert.equal(b.selected,'promo');});
run(()=>{const a=stageTabs(make('community'),cfg);assert.equal(a.body.selected,'community');});
run(()=>{const a=stageTabs(make('promo',[promo,community]),cfg);assert.equal(a.body.selected,'community');});
run(()=>no(make('unknown')));
run(()=>no(make('promo',[promo])));
run(()=>no(make('promo',[promo,odds])));
run(()=>no(make('promo',[promo,promo,overview])));
run(()=>no(make('overview',[overview,odds])));
run(()=>no(make('promo',[{id:'promo'},overview])));
run(()=>no(make('promo',[promo,overview,null])));
run(()=>no(make(),{...cfg,enabled:false}));
run(()=>no(make(),{...cfg,scope:'unknown'}));
run(()=>no(make(),{...cfg,eligibleDefaultIds:['promo','overview']}));
run(()=>no(make(),{...cfg,approvedRemovalIds:['promo','promo']}));
run(()=>no(make('overview',Array.from({length:129},(_,i)=>({id:'row_'+i})))));
run(()=>no(make('promo',[])));
const b=Object.freeze({data:Object.freeze({showPopup:true,adpid:7,hours:12,account:'synthetic-protected'})});
const c={boundary:'synthetic-renderer-v1',enabled:true,role:'reward-ad-promotion',kind:'dialog',entitlementIndependent:true};
function popup(context,candidate){const a=inspectPopup(b,context);assert.equal(a.body,b);assert.equal(a.changed,false);assert.equal(a.candidate,candidate);assert.equal(a.body.data.hours,12);assert.equal(a.body.data.adpid,7);assert.equal(a.body.data.showPopup,true);}
run(()=>popup(c,true));
for(const patch of [{boundary:'server-response'},{enabled:false},{role:'security-notice'},{role:'reward-status'},{kind:'banner'},{entitlementIndependent:false},{entitlementIndependent:undefined}])run(()=>popup({...c,...patch},false));
run(()=>popup(undefined,false));
console.log(JSON.stringify({groups,engine:process.version,platform:process.platform,arch:process.arch}));
const src=make();
const n=40000,t0=performance.now();let edits=0;
for(let i=0;i<n;i++) {const p=stageTabs(src,i%2?cfg:{...cfg,enabled:false});edits+=p.changed;inspectPopup(b,c);}
assert.equal(edits,n/2);console.log(JSON.stringify({iterations:n,edits,elapsedMs:+(performance.now()-t0).toFixed(2),rssBytes:process.memoryUsage().rss,scope:'hot synthetic only'}));
