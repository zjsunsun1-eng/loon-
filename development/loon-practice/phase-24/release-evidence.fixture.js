/* Portable synthetic developer fixtures. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module&&module.exports)module.exports=factory(require('./release-evidence.js'));
  else root.releaseEvidenceFixture=factory(root.ReleaseEvidence);
}(this,function(api){
  'use strict';
  var checks=[],stages=['source','remote','download','load','function'];
  function test(name,v){if(!v)throw Error('FAIL '+name);checks.push(name);}
  function asset(id,deps,channel,version){
    return {id:id,version:version||'2.0',channel:channel||'stable',digest:'opaque:'+id,commit:'commit:'+id,dependsOn:deps||[]};
  }
  function dep(id,v,c){return {id:id,version:v||'2.0',channel:c||'stable'};}
  function obs(a,s,overrides){
    var t={id:a.id,stage:s,version:a.version,channel:a.channel,digest:a.digest,commit:a.commit};
    if(s==='load'||s==='function')t.run='run-1';
    if(s==='function')t.passed=true;
    Object.keys(overrides||{}).forEach(function(k){t[k]=overrides[k];});return t;
  }
  function all(a){return stages.map(function(s){return obs(a,s);});}
  function inspect(assets,ob,limits,c){return api.inspect({channel:c||'stable',assets:assets},ob,limits);}
  function err(x,code){return !x.ok&&x.code===code&&!('assets' in x);}
  var x=asset('app',[dep('lib')]), y=asset('lib'), both=all(x).concat(all(y));
  var r=inspect([x,y],both);
  test('full-link-and-dependency-order',r.ok&&r.allLinked&&r.order.join()==='lib,app'&&r.assets[1].linked);
  test('report-does-not-return-observed-labels',JSON.stringify(r).indexOf('opaque:')<0&&JSON.stringify(r).indexOf('run-1')<0);
  r=inspect([x,y],all(x));
  test('missing-dep-evidence-does-not-invent-missing-local-stage',r.ok&&!r.allLinked&&r.assets[0].stages.load==='missing'&&r.assets[1].stages.load==='matched'&&r.assets[1].runLinked&&!r.assets[1].linked);
  r=inspect([y],[obs(y,'source'),obs(y,'remote'),obs(y,'download')]);
  test('verified-download-not-evidence-of-load-or-function',r.assets[0].stages.download==='matched'&&r.assets[0].stages.load==='missing'&&r.assets[0].stages.function==='missing'&&!r.allLinked);
  r=inspect([y],[obs(y,'function')]);test('functional-verdict-stands-alone-but-unlinked',r.assets[0].stages.function==='matched'&&!r.assets[0].runLinked&&!r.allLinked);
  r=inspect([y],all(y).slice(0,4).concat(obs(y,'function',{run:'run-2'})));
  test('different-device-run-cannot-link',r.assets[0].stages.function==='matched'&&r.assets[0].stages.load==='matched'&&!r.assets[0].runLinked);
  r=inspect([y],all(y).slice(0,4).concat(obs(y,'function',{passed:false})));
  test('actual-negative-verdict-no-link',r.assets[0].stages.function==='failed'&&!r.allLinked);
  r=inspect([y],all(y).concat(obs(y,'function',{passed:false})));
  test('contradictory-verdict-holds',r.assets[0].stages.function==='conflict'&&!r.allLinked);
  r=inspect([y],all(y).concat(obs(y,'download',{digest:'other'})));
  test('stale-and-matching-observation-conflict',r.assets[0].stages.download==='conflict'&&!r.allLinked);
  r=inspect([y],[obs(y,'download',{version:'1.0'})]);test('stale-version-is-mismatch',r.assets[0].stages.download==='mismatch');
  r=inspect([y],[obs(y,'remote',{channel:'candidate'})]);test('wrong-channel-evidence-is-mismatch',r.assets[0].stages.remote==='mismatch');
  r=inspect([y],all(y).concat(all(y)));test('identical-observations-corroborate',r.allLinked);
  test('deps-missing-wrong-version-channel-duplicate',err(inspect([x],[]),'E_DEPENDENCY')&&err(inspect([asset('app',[dep('lib','1.2')]),y],[]),'E_VERSION')&&err(inspect([asset('app',[dep('lib','2.0','candidate')]),y],[]),'E_CHANNEL')&&err(inspect([asset('app',[dep('lib'),dep('lib')]),y],[]),'E_DUPLICATE'));
  test('cycle-and-self-dep',err(inspect([asset('e',[dep('f')]),asset('f',[dep('e')])],[]),'E_CYCLE')&&err(inspect([asset('e',[dep('e')])],[]),'E_CYCLE'));
  test('mixed-manifest-duplicate-and-empty',err(inspect([y,y],[]),'E_DUPLICATE')&&err(inspect([asset('lib',[],'candidate')],[]),'E_CHANNEL')&&err(inspect([],[]),'E_EMPTY'));
  var experimental=asset('lab',[],'experimental');
  test('experimental-channel-linked-only-with-experimental-evidence',inspect([experimental],all(experimental),undefined,'experimental').allLinked && inspect([experimental],[obs(experimental,'remote',{channel:'stable'})],undefined,'experimental').assets[0].stages.remote==='mismatch');
  test('experimental-cross-dependency-rejected',err(inspect([asset('lab',[dep('dep','2.0','candidate')],'experimental'),asset('dep',[],'experimental')],[],undefined,'experimental'),'E_CHANNEL'));
  var cand=asset('lib',[],'candidate');test('single-channel-candidate-can-be-linked',inspect([cand],all(cand),undefined,'candidate').allLinked);
  test('unknown-observation-stage-or-id-refuses-report',err(inspect([y],[obs(y,'publish')]),'E_STAGE')&&err(inspect([y],[obs(x,'remote')]),'E_ASSET'));
  test('invalid-fields-do-not-assert-device-verification',err(inspect([y],[obs(y,'load',{trueDevice:true})]),'E_SHAPE')&&err(inspect([y],[obs(y,'function',{passed:'true'})]),'E_SHAPE'));
  test('bounded-limits-evidence-and-dependencies',err(inspect([x,y],both,{maxAssets:1}),'E_LIMIT')&&err(inspect([x,y],both,{maxObservations:1}),'E_LIMIT')&&err(inspect([x,y],[],{maxDeps:0}),'E_LIMIT'));
  var called=0, hostile=obs(y,'source');
  Object.defineProperty(hostile,'commit',{enumerable:true,get:function(){called++;return y.commit;}});
  test('hostile-input-accessor-no-effect',err(inspect([y],[hostile]),'E_SHAPE')&&called===0);
  test('deterministic-order-with-reordered-input',JSON.stringify(inspect([y,x],both.slice().reverse()))===JSON.stringify(inspect([x,y],both)));
  return Object.freeze(checks);
}));
