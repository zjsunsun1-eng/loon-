/* Portable isolated developer fixtures; synthetic, never raw HAR. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module&&module.exports)module.exports=factory(require('./guarded-display.js'));
  else root.guardedDisplayFixture=factory(root.GuardedDisplay);
}(this,function(api){
  'use strict';
  var names=[];
  function test(name,e){if(!e)throw Error('FAIL '+name);names.push(name);}
  function cfg(target){
    return {enabled:true,target:target||['display','cards'],evidence:[
      {path:['kind'],value:'demo-promo'},{path:['meta','source'],value:'fixture'},
      {path:['meta','sub'],value:null}],protect:[['protected'],['meta','keep']]};
  }
  function miss(r,s,reason,ok){return r.ok===ok&&!r.changed&&r.body===s&&r.removed===0&&r.reason===reason;}
  var promo='{"kind":"demo-promo","meta":{"source":"fixture","sub":null,"keep":false},"protected":false}';
  var organic='{"id":9007199254740995,"zero":-0,"large":1e400,"title":"\\u4e2d","unknown": {"extra":[1e+30,2.00]}}';
  var head=' { "outside" : -1e002 , "display" : { "cards" : [',tail='], "next" : [ {} ] } , "other" : "\\uD83D\\uDE00" }\t';
  var source=head+' \t'+promo+' ,\r\n '+organic+' , '+promo+' '+tail;
  var r=api.edit(source,cfg());
  test('mixed-delete-exact-prefix-suffix-and-survivor-lexemes',r.ok&&r.changed&&r.removed===2&&r.body===head+' \t'+organic+' '+tail);
  test('repeat-idempotence-preserves-output',miss(api.edit(r.body,cfg()),r.body,'unmodified',true));
  var m=head+' '+organic+' , '+promo+' ,\t'+promo+'  ,  {"x":4} '+tail;
  test('middle-runs-preserve-untouched-entry-spaces',api.edit(m,cfg()).body===head+' '+organic+' , {"x":4} '+tail);
  var escaped=promo.replace('"kind"','"ki\\u006ed"').replace('"fixture"','"fixt\\u0075re"');
  var esc=head+escaped+','+organic+tail;
  test('decoded-selector-key-and-value-equivalence',api.edit(esc,cfg()).body===head+organic+tail);
  var protection=['true','null','"false"','0'].map(function(v){return promo.replace('"protected":false','"protected":'+v);});
  protection.push(promo.replace(',"protected":false',''));
  protection.push(promo.replace('"keep":false','"keep":true'));
  protection.push(promo.replace(',"sub":null',''));
  protection.push(promo.replace('"source":"fixture"','"source":"not-fixture"'));
  var kept=head+protection.join(',')+tail;
  test('no-coercion-missing-null-and-second-protection',miss(api.edit(kept,cfg()),kept,'unmodified',true));
  var all=head+promo+','+promo+tail;
  test('all-removal-safety-guard',miss(api.edit(all,cfg()),all,'all-removal',true));
  var wrong='{"display":{"cards":null}}';
  test('target-wrong-type-with-null-noop',miss(api.edit(wrong,cfg()),wrong,'shape',true));
  test('root-array-exact-edit',api.edit('['+promo+','+organic+']',cfg([])).body==='['+organic+']');
  var data='{"pages":[{"cards":['+promo+','+organic+']},{"cards":['+promo+','+organic+']}]}';
  test('numeric-path-target-only-one-page',api.edit(data,cfg(['pages',1,'cards'])).body==='{"pages":[{"cards":['+promo+','+organic+']},{"cards":['+organic+']}]}');
  test('string-index-not-array-position',miss(api.edit(data,cfg(['pages','1','cards'])),data,'shape',true));
  var dup=head+promo+','+organic+tail.replace('"other" :','"o\\u0074her": 3, "other":');
  test('duplicate-decoded-keys-even-outside-target',miss(api.edit(dup,cfg()),dup,'duplicate',false));
  var alt=head+promo+','+organic.replace('"extra"','"__pro\\u0074o__"')+tail;
  test('reserved-keys-even-hidden-in-survivor',miss(api.edit(alt,cfg()),alt,'key',false));
  var bad=head+promo+','+organic+','+tail;
  test('trailing-comma-and-incomplete-input-no-change',miss(api.edit(bad,cfg()),bad,'invalid',false)&&miss(api.edit(bad.slice(0,-4),cfg()),bad.slice(0,-4),'invalid',false));
  var invalids=['[01]','[-.5]','[1.]','[1e]','[true false]','[nul]','{"x": 1}{}','"bad\\q"','"bad\nline"'];
  test('malformed-number-token-and-strings-rejected',invalids.every(function(s){return miss(api.edit(s,cfg([])),s,'invalid',false);}));
  var off=cfg();off.enabled=false;
  test('disabled-does-not-parse-or-infer',miss(api.edit(bad,off),bad,'off',true));
  var obscure=cfg();obscure.evidence[0].value=1;
  test('numeric-markers-not-supported',miss(api.edit(source,obscure),source,'contract',false));
  obscure=cfg();obscure.protect.push(['kind']);
  test('require-disjoint-proof-and-protection',miss(api.edit(source,obscure),source,'contract',false));
  var invoked=0,proof=cfg();
  Object.defineProperty(proof,'evidence',{enumerable:true,get:function(){invoked++;return [];}});
  test('contract-getters-never-invoked',miss(api.edit(source,proof),source,'contract',false)&&invoked===0);
  var limited=cfg([]), unicode='["😀"]';
  limited.limits={maxBytes:7};test('max-bytes-real-utf8',miss(api.edit(unicode,limited),unicode,'limit',false));
  limited.limits={maxBytes:8};test('max-bytes-exact-utf8-boundary',miss(api.edit(unicode,limited),unicode,'unmodified',true));
  var isolated='["'+String.fromCharCode(0xd800)+'"]';
  test('malformed-raw-surrogate-exact-fallback',miss(api.edit(isolated,cfg([])),isolated,'unicode',false));
  limited.limits={maxDepth:1};test('depth-cap-exact-fallback',miss(api.edit('[[1]]',limited),'[[1]]','limit',false));
  limited.limits={maxArray:2};test('array-cap-exact-fallback',miss(api.edit('[1,2,3]',limited),'[1,2,3]','limit',false));
  limited.limits={maxNodes:3};test('node-cap-exact-fallback',miss(api.edit('[1,2,3]',limited),'[1,2,3]','limit',false));
  var state=3875629, round,i,flag,arr,strings,original,out,expected,unique,runs=0;
  function rand(){state=(1664525*state+1013904223)>>>0;return state;}
  for(round=0;round<128;round++){
    arr=[];strings=[];unique=[];
    for(i=0;i<1+(round%23);i++){
      flag=rand()%7<3;
      var keep='{"n":"' + round+'_'+i + '","z":-0,"text":"\\ud83d\\ude00","x":9.0e+99}';
      arr.push(flag?promo:keep);if(!flag){unique.push(keep);strings.push(round+'_'+i);}
    }
    original='[ '+arr.join(', \r\n ')+' ]';
    out=api.edit(original,cfg([]));expected=arr.length-strings.length;
    if(!expected||!strings.length){if(out.body!==original||out.changed)throw Error('unexpected mutation');}
    else{
      if(!out.changed||out.removed!==expected||JSON.parse(out.body).map(function(x){return x.n;}).join()!==strings.join()||
         !unique.every(function(v){return out.body.indexOf(v)>=0;}))throw Error('model or survivor mismatch');
      if(api.edit(out.body,cfg([])).body!==out.body)throw Error('unstable repeated edit');
    }
    runs++;
  }
  test('128-deterministic-order-and-lexeme-property-cases',runs===128);
  return Object.freeze(names);
}));
