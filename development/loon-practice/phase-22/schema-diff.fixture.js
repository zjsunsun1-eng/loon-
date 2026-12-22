/* Portable synthetic fixtures. Each side is parsed own plain JSON, never actual captures. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module&&module.exports)module.exports=factory(require('./schema-diff.js'));
  else root.schemaDiffFixture=factory(root.SchemaDiff);
}(this,function(api){
  'use strict';
  var names=[];
  function test(name,ok){if(!ok)throw Error('FAIL '+name);names.push(name);}
  function side(a){return {samples:a};}
  function c(a,b,limits){return api.compare(side(a),side(b),limits);}
  function find(r,kind,p){return r.changes.filter(function(e){return e.kind===kind&&e.path===p;})[0];}
  function e(a,code){return !a.ok&&a.code===code&&!('changes' in a);}
  function hyp(r,kind,source,target){return r.hypotheses.some(function(h){return h.kind===kind&&h.from.indexOf(source)>=0&&h.to.indexOf(target)>=0;});}
  var r=c([{rows:[{title:'not-logged',slot:null},{title:'x',slot:1}]}],[{rows:[{title:4},{title:5,slot:6}]}]);
  test('type-only-union-delta',find(r,'types','/rows/*/title').before.join() === 'string' && find(r,'types','/rows/*/title').after.join()==='number');
  test('null-present-and-array-optionality',find(r,'types','/rows/*/slot').before.join()==='null,number'&&find(r,'optionality','/rows/*/slot').after===true);
  test('report-does-not-emit-observed-values',JSON.stringify(r).indexOf('not-logged')<0);
  r=c([{key:{x:1,y:true}}],[{renamed:{y:false,x:2}}]);
  test('same-parent-rename-hypothesis',find(r,'removed','/key')&&find(r,'added','/renamed')&&hyp(r,'rename','/key','/renamed'));
  test('hierarchical-findings-stop-at-branch',!find(r,'added','/renamed/x')&&!find(r,'removed','/key/x'));
  r=c([{block:{value:2}}],[{page:{area:{value:7}}}]);
  test('move-into-new-parent-wrapper',hyp(r,'move','/block','/page/area'));
  r=c([{m:1,n:2}],[{z:3}]);
  test('ambiguous-no-one-to-one-guess',r.hypotheses.length===1&&hyp(r,'ambiguous','/m','/z')&&r.hypotheses[0].from.length===2);
  r=c([{rows:[{x:4}]}],[{rows:[]}]);
  test('empty-array-no-hidden-field-absence',r.ok&&r.changes.length===0);
  r=c([{rows:[{x:4,z:8}]}],[{rows:[{x:6}]}]);
  test('nonempty-array-supports-missing-child',find(r,'removed','/rows/*/z').before.join()==='number');
  r=c([{root:{x:1}},{root:null}],[{root:{x:2}}]);
  test('parent-type-observations-condition-optionality',find(r,'types','/root')&&!find(r,'optionality','/root/x'));
  r=c([{'a/b~c*d':1,'*':1,'':1}], [{'a/b~c*d':false,'*':false,'':false}]);
  test('pointer-escaped-keys-are-distinct',find(r,'types','/a~1b~0c~2d')&&find(r,'types','/~2')&&find(r,'types','/'));
  r=api.compare({samples:[{mode:'red'}],enums:{'/mode':['red','blue']},meta:{route:'/demo',version:'1'}},
    {samples:[{mode:'blue'}],enums:{'/mode':['blue','green']},meta:{route:'/demo/v2',version:'2'}});
  test('declared-enum-and-separated-meta',find(r,'enum','/mode').after.join()==='blue,green'&&r.oldMeta.route==='/demo'&&r.newMeta.version==='2');
  r=api.compare({samples:[{mode:'red'}],enums:{'/mode':['red','blue']}},{samples:[{mode:'blue'}]});
  test('no-enum-inference-from-observed-or-one-sided-declaration',r.ok&&!r.changes.length);
  test('deny-unobserved-enum-path',e(api.compare({samples:[{x:1}],enums:{'/x':['red']}},side([{}])),'E_ENUM'));
  test('deny-meta-credentials-url',e(api.compare({samples:[{}],meta:{route:'https://example.invalid/?token=never'}},side([{}])),'E_META'));
  var a={},getter=0;Object.defineProperty(a,'x',{enumerable:true,get:function(){getter++;return 1;}});
  test('getter-never-invoked',e(c([a],[{}]),'E_PROPERTY')&&getter===0);
  var cyc={};cyc.self=cyc;
  test('cycle-invalid',e(c([cyc],[{}]),'E_CYCLE'));
  test('inherited-non-plain-invalid',e(c([Object.create({x:1})],[{}]),'E_SHAPE'));
  test('holes-undefined-and-infinite-invalid',e(c([[,1]],[[]]),'E_PROPERTY')&&e(c([{x:undefined}],[{}]),'E_VALUE')&&e(c([Infinity],[{}]),'E_VALUE'));
  test('no-empty-sample-inference',e(c([],[{}]),'E_SAMPLES'));
  test('depth-zero-allows-root-only',c([1],[false],{maxDepth:0}).ok&&e(c([{a:1}],[{}],{maxDepth:0}),'E_LIMIT'));
  test('bounded-node-path-and-sample-counts',e(c([[1,2]],[[]],{maxNodes:2}),'E_LIMIT')&&e(c([{a:1}],[{}],{maxPaths:1}),'E_LIMIT')&&e(c([{},{}],[{}],{maxSamples:1}),'E_LIMIT'));
  test('observation-order-stable',JSON.stringify(c([{x:1,y:'a'},{x:2}],[{z:1,y:'a'}]))===JSON.stringify(c([{x:2},{y:'x',x:9}],[{y:'z',z:4}])));
  test('shared-acyclic-objects-valid',function(){var x={n:1};return c([{a:x,b:x}],[{a:x,b:x}]).ok;}());
  test('root-type-change',find(c([null],[[]]),'types','').after.join()==='array');
  return Object.freeze(names);
}));
