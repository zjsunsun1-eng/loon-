'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),d=require('./data-policy.cjs');
const a={items:['feed','items'],evidence:['label'],kind:['kind'],issuer:['proof','issuer'],protect:['controls','preserve'],
         evidenceValue:'mock-explicit-badge',kindValue:'mock-promo',issuerValue:'mock-publisher'};
const b={items:['layout',0,'cards'],evidence:['tags',0,'badge'],kind:['metadata','type'],issuer:['metadata','source'],
         protect:['normal'],evidenceValue:'toy-ad',kindValue:'toy-card',issuerValue:'toy-board'};
const promo={label:'mock-explicit-badge',kind:'mock-promo',proof:{issuer:'mock-publisher'},controls:{preserve:false}};
const ordinary={label:'广告只是文本',controls:{preserve:true},camera:{media:'preserve'},thread:{comment:'preserve'}};
const on={hidePromo:true};
const f=(...rows)=>JSON.stringify({feed:{items:rows,cursor:'next'},owner:'untouched',settings:{x:123}});
function unchanged(source,opts=on,adapter=a){assert.equal(d.filterBody(source,opts,adapter).body,source);}
test('strict flags accept only declared boolean defaults and own overrides',()=>{
 const o=d.parseFlags({a:true,b:false},{a:false});assert.deepEqual({...o},{a:false,b:false});
 assert.equal(Object.getPrototypeOf(o),null);assert.ok(Object.isFrozen(o));
 for(const v of [{a:1},{a:'false'},{a:null},{b:true},{[Symbol('x')]:true},{constructor:true}])assert.equal(d.parseFlags({a:true},v),null);
});
test('accessor and inherited options never execute or enable',()=>{
 let access=0;
 assert.equal(d.parseFlags({hidePromo:false},{get hidePromo(){access++;return true;}}),null);
 unchanged(f(promo,ordinary),Object.create(on));assert.equal(access,0);
});
test('flat adapter filters only the explicit row and preserves old metadata and controls',()=>{
 const out=d.filterBody(f(ordinary,promo,{...promo,controls:{preserve:true}}),on,a);
 assert.equal(out.removed,1);assert.equal(out.reason,'explicit-promo');
 assert.deepEqual(JSON.parse(out.body).feed.items,[ordinary,{...promo,controls:{preserve:true}}]);
 assert.equal(JSON.parse(out.body).feed.cursor,'next');
});
test('different synthetic adapter includes numeric slots and nested marker',()=>{
 const hit={metadata:{source:'toy-board',type:'toy-card'},tags:[{badge:'toy-ad'}],normal:false};
 const c={layout:[{cards:[hit,{...hit,normal:true}],kept:true}],site:'synthetic only'};
 const out=d.filterBody(JSON.stringify(c),on,b);
 assert.equal(out.removed,1);assert.deepEqual(JSON.parse(out.body).layout,[{cards:[{...hit,normal:true}],kept:true}]);
});
test('unknown/missing/untrusted markers, user text, and all non-boolean protect values remain',()=>{
 const controls=[ordinary,{...promo,label:'mock-explicit-badge.'},{...promo,kind:'content'},
   {...promo,proof:{issuer:'imposter'}},{...promo,controls:{}},
   {...promo,controls:{preserve:0}},{...promo,controls:{preserve:null}},{...promo,controls:{preserve:'false'}}];
 const out=d.filterBody(f(...controls,promo),on,a);
 assert.equal(out.removed,1);assert.deepEqual(JSON.parse(out.body).feed.items,controls);
});
test('excluded prototype/constructor paths, sparse, inherited and wrong segment type preserve',()=>{
 const src=f(promo,ordinary);
 for(const path of [['__proto__'],['feed','constructor'],['prototype'],['feed','0'],['feed',-1],Array(3)]){
  unchanged(src,on,{...a,items:path});
 }
 assert.equal(d.at({feed:{}},['feed','toString']),undefined);
 assert.equal(d.at({feed:[1]},['feed','0']),undefined);
 assert.equal(d.at({feed:[1]},['feed',0]),1);
});
test('prototype keys and duplicate keys, including escaping equivalents, refuse whole input',()=>{
 const items='{"feed":{"items":['+JSON.stringify(promo)+','+JSON.stringify(ordinary)+']},';
 for(const fragment of ['"__proto__":{}','"constructor":{}','"x":1,"x":2','"x":1,"\\u0078":2'])unchanged(items+fragment+'}');
 assert.equal({}.polluted,undefined);
});
test('wrong root, malformed grammar, depth / bytes / nodes / arrays fail open',()=>{
 const any=f(promo,ordinary);
 for(const raw of ['',any+'junk', '[1,]', '{"a":[NaN]}','{"a":"\\q"}', ' '.repeat(d.DEFAULT.bytes+1),
   '{"deep":'+ '['.repeat(40)+'0'+']'.repeat(40)+'}', JSON.stringify(Array(4100).fill(0)),
   JSON.stringify(Array.from({length:1024},()=>Array(17).fill(1))), '{"feed":{"items":{}}}'])unchanged(raw);
});
test('all-target, empty target, off, unknown option and unchanged source return closest exact input',()=>{
 for(const raw of [f(promo),f(),f(ordinary),'  '+f(ordinary)+'\n\t'])unchanged(raw);
 unchanged(f(ordinary,promo),{});unchanged(f(ordinary,promo),{hidePromo:true,force:true});
});
test('changed array keeps survivor literal, outside formatting and oversized integer lexemes',()=>{
 const p=JSON.stringify(promo);
 const survivor='{"n":9007199254740993123, "zero":-0.0, "s":"a\\u1234, [ ]"}';
 const src=' { "feed" : { "items" : [ '+p+',  '+survivor+' ] , "z": 1.2300e+2  } }\r\n';
 const out=d.filterBody(src,on,a);
 assert.equal(out.body,' { "feed" : { "items" : ['+survivor+'] , "z": 1.2300e+2  } }\r\n');
 assert.equal(d.filterBody(out.body,on,a).body,out.body);
});
test('adapter metadata is trusted scope; ambiguous selectors or accessors rejected',()=>{
 const source=f(promo,ordinary); let calls=0;
 unchanged(source,on,{...a,issuer:a.kind});
 unchanged(source,on,{...a,get items(){calls++;return a.items;}});
 unchanged(source,on,{...a,issuerValue:''});
 assert.equal(calls,0);
});
test('nested arrays/strings and jq-style large data have bounded structural tree',()=>{
 const raw='{"items":[" x\\n ] ,",true,{"inner":[null,-5.4e-02]}]}';
 const tree=d.scanJSON(raw);
 const node=d.nodeAt(tree,['items',2,'inner',1]);
 assert.equal(raw.slice(node.start,node.end),'-5.4e-02');
});
