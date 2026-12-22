'use strict';
const assert = require('node:assert/strict');
const importPath = process.argv.at(-1);
const lib = require(importPath);
const create = lib.create ?? lib.LoonParameterAdapter?.create;
const base = { limit: {type:'integer',default:7}, label:{type:'string',default:'catalog',nullable:true} };
const v1 = {...base, compactPanel:{type:'boolean',default:true}, ambiance:{type:'enum',default:'warm',values:['warm','neutral','retro']}, abandoned:{type:'string',default:'unused'}};
const v2 = {...base, limit:{type:'integer',default:11}, quietView:{type:'boolean',default:false}, ambiance:{type:'enum',default:'neutral',values:['warm','neutral','cinema']}, narration:{type:'boolean',default:true}};
const renames = {compactPanel:'quietView'};
const ad = create(v1,v2,renames);
const legacy = x => ad.decode(typeof x==='string'?x:JSON.stringify(x),'legacy-json');
const typed = x => ad.decode(x,'typed-v2');
let n=0; const failed=[];
function t(label,fn){n++;try{fn()}catch(err){failed.push({label,message:err.message})}}
function val(r, k, v){assert.equal(r.ok,true);assert.equal(r.values[k],v)}
function absent(r,k){assert.equal(r.ok,true);assert.equal(Object.hasOwn(r.values,k),false)}
function no(r){assert.equal(r.ok,false);assert.equal(typeof r.code,'string')}
t('typed false survives default',()=>{const d=typed({quietView:false}); val(d,'quietView',false); val(ad.effective(d),'quietView',false)});
t('legacy false upgrades and downgrades',()=>{const d=legacy({compactPanel:false,ambiance:'neutral'}),up=ad.migrate(d,2);val(up,'quietView',false);val(ad.migrate(up,1),'compactPanel',false)});
t('typed numeric string rejects whole input',()=>no(typed({quietView:false,limit:'71'})));
t('legacy numeric string rejects whole input',()=>no(legacy({compactPanel:false,limit:'71'})));
t('strict wrong boolean numeric and string',()=>{for(const q of [0,1,'false','0'])no(typed({quietView:q}))});
t('integer boundary exact, unsafe values reject',()=>{val(typed({limit:Number.MAX_SAFE_INTEGER}),'limit',Number.MAX_SAFE_INTEGER); for(const q of [NaN,Infinity,2.5,2**53,-0])no(typed({limit:q}));no(legacy('{"limit":9007199254740993}'));no(legacy('{"limit":-0}'))});
t('ordinary positive zero roundtrip',()=>{const d=typed({limit:0});val(ad.migrate(d,1),'limit',0)});
t('typed missing and explicit null distinct',()=>{const d=typed({}),nil=typed({label:null});absent(d,'label');val(ad.effective(d),'label','catalog');val(nil,'label',null);val(ad.effective(nil),'label',null)});
t('legacy explicit null preserved through migration',()=>val(ad.migrate(legacy({label:null}),2),'label',null));
t('null in nonnullable key rejects both versions',()=>{no(legacy({compactPanel:null}));no(typed({quietView:null}))});
t('top missing vs null',()=>{for(const m of ['legacy-json','typed-v2']){absent(ad.decode(undefined,m),'label');no(ad.decode(null,m))}no(legacy('null'))});
t('own undefined is neither missing nor null',()=>no(typed({label:undefined})));
t('unknown enum strict, no fallback',()=>{no(legacy({ambiance:'spectrum'}));no(typed({ambiance:'spectrum',quietView:false}));no(typed({ambiance:'Neutral'}))});
t('old-only enum active rejects upgrade',()=>no(ad.migrate(legacy({ambiance:'retro'}),2)));
t('new-only enum active rejects downgrade and encoding',()=>{const d=typed({ambiance:'cinema'});no(ad.migrate(d,1));no(ad.encodeLegacy(d))});
t('new-only present false is considered loss',()=>{const d=typed({narration:false});val(d,'narration',false);no(ad.migrate(d,1));no(ad.encodeLegacy(d));val(d,'narration',false)});
t('legacy retired present refuses loss',()=>no(ad.migrate(legacy({abandoned:'opaque'}),2)));
t('default changes preserve source effective values',()=>{const d=legacy({}); const up=ad.migrate(d,2);for(const [k,v] of [['quietView',true],['limit',7],['ambiance','warm']])val(ad.effective(up),k,v);const down=ad.migrate(typed({}),1);for(const [k,v] of [['compactPanel',false],['limit',11],['ambiance','neutral']])val(ad.effective(down),k,v)});
t('lossless effective round-trip',()=>{const d=legacy({compactPanel:false,label:null,limit:-7,ambiance:'neutral'});const up=ad.migrate(d,2),down=ad.migrate(up,1);for(const [k,v] of Object.entries(ad.effective(d).values))val(ad.effective(down),k,v);const s=ad.encodeLegacy(up);assert.equal(s.ok,true);for(const [k,v] of Object.entries(ad.effective(d).values))val(ad.effective(legacy(s.text)),k,v)});
t('deprecated-new-key conflict (equal and differing) rejects',()=>{for(const x of [true,false]){no(typed({quietView:false,compactPanel:x}));no(legacy({quietView:x,compactPanel:false}))}});
t('rename collision refuses invalid adapter',()=>{assert.throws(()=>create(v1,v2,{compactPanel:'quietView',abandoned:'quietView'}));assert.throws(()=>create(v1,v2,{compactPanel:'limit'}));assert.throws(()=>create(v1,v2,{compactPanel:'compactPanel'}))});
t('unknown protected fields no write or projection',()=>{const source={quietView:false, authState:'keep'};no(typed(source));assert.deepEqual(source,{quietView:false,authState:'keep'});no(legacy('{"compactPanel":false,"backgroundQuota":8}'))});
t('reserved guard rejects and pollution remains absent',()=>{no(legacy('{"__proto__":{"neverInject":true},"compactPanel":false}'));no(legacy('{"co\\u006estructor":"shadow"}'));assert.equal({}.neverInject,undefined)});
t('getters not executed in typed envelope',()=>{let trap=0;let x={get quietView(){trap++;return false}};no(typed(x));assert.equal(trap,0)});
t('unsupported inputs and platforms',()=>{no(ad.decode('', 'not-a-platform'));no(ad.decode('{', 'legacy-json'));no(ad.decode([], 'typed-v2'));no(ad.decode('{}','typed-v2'))});
t('forged and effective and alien states cannot migrate',()=>{const d=typed({quietView:false});no(ad.migrate({ok:true,version:2,values:{quietView:false}},1));no(ad.migrate(ad.effective(d),1));const x=create(v1,v2,renames).decode({quietView:false},'typed-v2');no(ad.migrate(x,1))});
t('canonical output deterministic despite input key order',()=>{const a=ad.encodeLegacy(legacy({limit:5,label:null})),b=ad.encodeLegacy(legacy({label:null,limit:5}));assert.equal(a.ok,true);assert.deepEqual(a,b);assert.ok(Object.isFrozen(a))});
t('decoding and effective outputs frozen',()=>{for(const r of [typed({quietView:false}),ad.effective(typed({}))]){assert.ok(Object.isFrozen(r));assert.ok(Object.isFrozen(r.values))}});
console.log(JSON.stringify({fixture:'phase18-blind-unrelated-display',node:process.version,cases:n,passed:n-failed.length,failed}));
if(failed.length) process.exitCode=1;
