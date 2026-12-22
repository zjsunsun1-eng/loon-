/* Portable development fixtures with synthetic in-memory oracles. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module&&module.exports)module.exports=factory(require('./failure-reducer.js'));
  else root.failureReducerFixture=factory(root.FailureReducer);
}(this,function(api){
  'use strict';
  var names=[];
  function test(name,v){if(!v)throw Error('FAIL '+name);names.push(name);}
  function has(a,k){return a.indexOf(k)>=0;}
  function cert(r,i,items){return r.status==='reduced'&&r.combinations[i]&&r.combinations[i].oneMinimal&&r.combinations[i].items.join()===items;}
  function hold(r,reason){return r.status==='inconclusive'&&r.reason===reason&&r.combinations.length===0;}
  var seen=[],original=['z','b','a','y'];
  function inter(s){seen.push(s.slice());return has(s,'a')&&has(s,'b')?'fail':'pass';}
  var r=api.analyze(original,inter);
  test('pair-cleanliness-and-original-order',cert(r,0,'b,a')&&original.join()==='z,b,a,y'&&r.calls===seen.length&&seen.every(function(s){return original.filter(function(k){return has(s,k);}).join()===s.join();}));
  test('controls-and-certificate-repeated',seen.filter(function(s){return s.join()==='';}).length>=4&&seen.filter(function(s){return s.join()===original.join();}).length>=4&&seen.filter(function(s){return s.join()==='a';}).length>=2&&seen.filter(function(s){return s.join()==='b';}).length>=2);
  r=api.analyze(['a','noise','b','c','d'],function(s){return has(s,'a')&&has(s,'b')||has(s,'c')&&has(s,'d')?'fail':'pass';});
  test('multiple-disjoint-combinations',r.combinations.length===2&&(cert(r,0,'a,b')&&cert(r,1,'c,d')||cert(r,0,'c,d')&&cert(r,1,'a,b')));
  r=api.analyze(['a','b','c'],function(s){return (has(s,'a')&&has(s,'b'))||(s.join()==='c')?'fail':'pass';},{maxFaults:1});
  test('one-minimal-not-global-size',cert(r,0,'a,b')&&r.reason==='fault-limit');
  r=api.analyze(['a','b'],function(s){return s.join()==='a'?'fail':'pass';});
  test('masked-fault-is-not-reproduced-not-no-fault',r.status==='not-reproduced'&&r.reason==='full-passed'&&r.combinations.length===0);
  r=api.analyze(['a'],function(){return 'fail';});
  test('negative-control-failure',hold(r,'control')&&r.calls===2);
  r=api.analyze(['a','b'],function(s){return s.join()==='a'?'unknown':has(s,'b')?'fail':'pass';});
  test('unknown-blocks-partial-result',hold(r,'unknown'));
  var k=0;
  r=api.analyze(['a'],function(s){if(!s.length)return 'pass';return ++k%2?'fail':'pass';});
  test('flaky-within-one-trial',hold(r,'flaky')&&r.calls===4);
  var b=0;
  r=api.analyze(['a'],function(s){if(!s.length)return 'pass';return ++b<=2?'fail':'pass';});
  test('consistent-per-trial-but-inter-trial-drift',hold(r,'flaky')&&b===3);
  r=api.analyze(['a'],function(s){return s.length?'fail':'pass';},{maxCalls:5});
  test('actual-call-budget-no-partial',hold(r,'budget')&&r.calls===5);
  r=api.analyze(['a'],function(){throw Error('raw observation');});
  test('oracle-error-not-exposed',hold(r,'oracle-error')&&r.calls===1&&JSON.stringify(r).indexOf('observation')<0);
  r=api.analyze(['a'],function(){return true;});
  test('oracle-result-explicit-no-coercion',hold(r,'oracle-result'));
  var getters=0,config={};Object.defineProperty(config,'maxCalls',{enumerable:true,get:function(){getters++;return 99;}});
  test('reject-settings-accessor-and-input-duplicate',hold(api.analyze(['a'],function(){},config),'input')&&!getters&&hold(api.analyze(['a','a'],function(){}),'input'));
  test('no-evaluator-call-on-invalid-identifier-and-hole',api.analyze(['has spaces'],function(){}).calls===0&&api.analyze([,'a'],function(){}).calls===0);
  var frozen=api.analyze(['a'],function(s){if(!Object.isFrozen(s))throw Error('unfrozen');return s.length?'fail':'pass';});
  test('immutable-observations-and-certificate',cert(frozen,0,'a')&&Object.isFrozen(frozen)&&Object.isFrozen(frozen.combinations)&&Object.isFrozen(frozen.combinations[0].items));
  var h=api.analyze([],function(){return 'pass';});
  test('empty-universe-not-reproduced',h.status==='not-reproduced'&&h.calls===8);
  function clean(s){return has(s,'a')&&has(s,'b')?'fail':'pass';}
  test('deterministic-replay-results',JSON.stringify(api.analyze(original,clean))===JSON.stringify(api.analyze(original,clean)));
  var calls=0;
  r=api.analyze(['a','z'],function(s){calls++;return s.length?'fail':'pass';},{repeats:3,maxFaults:1});
  test('configurable-repetitions-and-attempt-count',r.calls===calls&&calls%3===0&&cert(r,0,'a'));
  return Object.freeze(names);
}));
