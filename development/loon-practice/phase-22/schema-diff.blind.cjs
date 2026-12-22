'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const mod=require(resolve(process.argv[2]));
const api=mod.SchemaDiff??mod;
const FN=(oldSamples,newSamples,limits)=>api.compare({samples:oldSamples},{samples:newSamples},limits);
const REPORT=[];
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
function changes(out){assert.equal(out.ok,true,out.code);return out.changes;}
function sorted(xs){return [...xs].sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:a.kind<b.kind?-1:a.kind>b.kind?1:0);}
function want(out,expect){assert.deepEqual(sorted(changes(out)),sorted(expect));}
function fail(out){assert.equal(out.ok,false);assert.deepEqual(Object.keys(out).sort(),['code','ok']);}
const d=(kind,path,before,after)=>({kind,path,before,after});
function consistentHypotheses(out,base){
 const [from]=base.from;
 assert(out.hypotheses.some(item=>JSON.stringify(item)===JSON.stringify(base)||
   item.kind===base.kind&&JSON.stringify(item.from)===JSON.stringify(base.from)&&JSON.stringify(item.to)===JSON.stringify(base.to)));
 for(const h of out.hypotheses){
  assert.equal(h.from.length,1);
  assert(h.from[0]===from||h.from[0].startsWith(from+'/'));
  const suffix=h.from[0].slice(from.length);
  assert.deepEqual(h.to,base.to.map(to=>to+suffix));
  assert.equal(h.kind,suffix===''?base.kind:base.kind==='ambiguous'?'ambiguous':'move');
 }
}
test('lexical member ordering and heterogeneous array ordering are observationally equivalent',()=>{
 const left=[{items:[{details:{a:'x',b:false},type:'normal'},null,{note:8}],root:[1,false]}];
 const right=[{root:[false,1],items:[{note:15},null,{type:'different-ordinary-literal',details:{b:false,a:'y'}}]}];
 const out=FN(left,right);
 want(out,[]);assert.deepEqual(out.hypotheses,[]);
});
test('new root field, type change with union, and disappeared subtree only at missing branch',()=>{
 const out=FN([{z:{nested:{a:1}},mixed:null},{z:{nested:{a:2}},mixed:12}],
              [{mixed:true,node:'first'},{mixed:12,node:'second'}]);
 want(out,[d('removed','/z',['object'],null),d('types','/mixed',['null','number'],['boolean','number']),d('added','/node',null,['string'])]);
});
test('observed optionality denominator is parent-object observations; null counts as present',()=>{
 const before=[{box:{item:null}}, {box:false}, {}, {box:{item:null}}];
 const after=[{box:{item:null}}, {box:false}, {}, {box:{}}];
 want(FN(before,after),[d('optionality','/box/item',false,true)]);
});
test('empty or unobservable parent does not imply child shape drift',()=>{
 want(FN([{items:[], box:null}],[{items:[{payload:true}],box:{nested:{x:1}}}]),
  [d('types','/box',['null'],['object'])]);
 want(FN([{items:[{payload:true}],box:{nested:true}}],[{items:[],box:null}]),
  [d('types','/box',['object'],['null'])]);
});
test('escaped slash, tilde and literal wildcard distinct from array element marker',()=>{
 const before=[{a:{'*':1,'a/b':false,b:{c:1},'~2':null}},{a:[{z:true}]}];
 const after=[{a:{'*':null,'a/b':'text',b:{c:1},'~2':false}},{a:[{z:9}]}];
 want(FN(before,after),[
  d('types','/a/~2',['number'],['null']),
  d('types','/a/a~1b',['boolean'],['string']),
  d('types','/a/~02',['null'],['boolean']),
  d('types','/a/*/z',['boolean'],['number']),
 ]);
});
test('shape-only rename/move/ambiguity hypotheses, without fabricating path equality',()=>{
 const branch={list:[{z:true}],mark:'opaque'};
 const old=[{left:{keep:1,old:branch},right:{stay:null}}];
 const moved=[{left:{keep:1},right:{stay:null,now:branch}}];
 const movedOut=FN(old,moved);
 want(movedOut,[d('removed','/left/old',['object'],null),d('added','/right/now',null,['object'])]);
 consistentHypotheses(movedOut,{kind:'move',from:['/left/old'],to:['/right/now']});
 const renamedOut=FN(old,[{left:{keep:1,now:branch},right:{stay:null}}]);
 assert.equal(renamedOut.ok,true,renamedOut.code);
 consistentHypotheses(renamedOut,{kind:'rename',from:['/left/old'],to:['/left/now']});
 const amb=FN(old,[{left:{keep:1,n1:branch,n2:branch},right:{stay:null}}]);
 assert.equal(amb.ok,true,amb.code);
 consistentHypotheses(amb,{kind:'ambiguous',from:['/left/old'],to:['/left/n1','/left/n2']});
});
test('explicit enums only, safe metadata, opaque sample values never emitted',()=>{
 const secret='OPAQUE_SYNTHETIC_BODY_VALUE_NOT_FOR_REPORT';
 const left={samples:[{state:secret}],meta:{route:'demo-feed',version:'1.0'},enums:{'/state':['open','closed']}};
 const right={samples:[{state:'different'}],meta:{route:'demo-feed',version:'2.0'},enums:{'/state':['closed','pending']}};
 const out=api.compare(left,right);
 want(out,[d('enum','/state',['closed','open'],['closed','pending'])]);
 assert.deepEqual(out.oldMeta,{route:'demo-feed',version:'1.0'});assert.deepEqual(out.newMeta,{route:'demo-feed',version:'2.0'});
 assert(!JSON.stringify(out).includes(secret));
 want(api.compare(left,{samples:right.samples}),[]);
 want(api.compare(left,{samples:right.samples,enums:{'/state':['closed','open']}}),[]);
});
test('resources and invalid values fail with no partial report and do not invoke a getter',()=>{
 let getterCalls=0;const accessor=Object.defineProperty({},'x',{enumerable:true,get(){getterCalls++;return 1;}});
 const sparse=new Array(1),cyclic={};cyclic.x=cyclic;
 for(const wrong of [undefined,Infinity,NaN,new Date(0),sparse,cyclic,accessor])fail(FN([wrong],[0]));
 assert.equal(getterCalls,0);
 fail(FN([{['k'.repeat(129)]:0}],[0]));
 fail(FN(['x'.repeat(65537)],[0]));
 fail(FN([[[[true]]]],[false],{maxDepth:2}));
 fail(FN([1,2],[0],{maxSamples:1}));
 fail(FN([{a:1,b:2}],[0],{maxNodes:1}));
 fail(FN([{a:1,b:2}],[0],{maxPaths:1}));
 want(FN([0],[0],{maxDepth:0,maxNodes:1,maxPaths:1,maxSamples:1}),[]);
 fail(FN([],[]));
 fail(FN([0],[0],{maxDepth:25}));
 fail(api.compare({samples:[0],meta:{route:'https://demo.test/?s=a'}},{samples:[0]}));
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
