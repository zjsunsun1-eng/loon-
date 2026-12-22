/* Development fixtures: neutral schema; load after parameter-adapter.js, or use CommonJS. */
(function(root, factory) {
  'use strict';
  if(typeof module==='object' && module.exports) module.exports=factory(require('./parameter-adapter.js'));
  else root.phase18AdapterFixture=factory(root.LoonParameterAdapter);
}(this,function(api){
  'use strict';
  var v1={
    oldBadge:{type:'boolean',default:true},
    delay:{type:'integer',default:2},
    style:{type:'enum',values:['quiet','loud'],default:'quiet',nullable:true},
    note:{type:'string',default:'',nullable:true},
    retired:{type:'boolean',default:false}
  };
  var v2={
    'display.badge':{type:'boolean',default:false},
    delay:{type:'integer',default:3},
    style:{type:'enum',values:['quiet','loud','adaptive'],default:'quiet',nullable:true},
    note:{type:'string',default:'',nullable:true},
    fresh:{type:'boolean',default:false}
  };
  var a=api.create(v1,v2,{oldBadge:'display.badge'}), done=[];
  function check(name, condition) { if(!condition) throw new Error('FAIL '+name); done.push(name); }
  function err(code,result) { return result.ok===false && result.code===code; }
  var r=a.decode({style:null,'display.badge':false},'typed-v2');
  check('typed-false-null-missing',r.ok && r.values['display.badge']===false && r.values.style===null && !('delay' in r.values));
  check('effective-default-with-null',a.effective(r).values.delay===3 && a.effective(r).values.style===null);
  var old=a.decode('{"oldBadge":false,"delay":2,"note":null}','legacy-json');
  check('legacy-false-integer-null',old.ok && old.values.oldBadge===false && old.values.delay===2 && old.values.note===null);
  check('rename-false-and-retain-null',a.migrate(old,2).values['display.badge']===false && a.migrate(old,2).values.note===null);
  check('canonical-v2-to-v1',a.encodeLegacy(a.migrate(old,2)).text==='{"delay":2,"note":null,"oldBadge":false}');
  var defaults=a.migrate(a.decode(undefined,'legacy-json'),2);
  check('changed-defaults-are-materialized',defaults.values['display.badge']===true && defaults.values.delay===2 && !('style' in defaults.values));
  check('unknown-enum-rejected',err('E_VALUE',a.decode({style:'future'},'typed-v2')));
  check('unknown-new-enum-refuses-downgrade',err('E_LOSS',a.encodeLegacy(a.decode({style:'adaptive'},'typed-v2'))));
  check('present-new-key-refuses-even-when-false',err('E_LOSS',a.encodeLegacy(a.decode({fresh:false},'typed-v2'))));
  check('present-retired-key-refuses-even-when-false',err('E_LOSS',a.migrate(a.decode('{"retired":false}','legacy-json'),2)));
  check('numeric-string-and-null-not-coerced',err('E_VALUE',a.decode({delay:'2'},'typed-v2')) && err('E_VALUE',a.decode('{"delay":"2"}','legacy-json')) && err('E_VALUE',a.decode({delay:null},'typed-v2')));
  check('engine-numeric-boundaries',err('E_VALUE',a.decode({delay:9007199254740992},'typed-v2')) && err('E_VALUE',a.decode('{"delay":-0}','legacy-json')) && a.decode({delay:0},'typed-v2').ok);
  check('no-platform-auto-detection',err('E_SHAPE',a.decode({delay:2},'legacy-json')) && err('E_SHAPE',a.decode('{}','typed-v2')) && err('E_MODE',a.decode(undefined,'legacy-object')));
  check('explicit-null-input-invalid',err('E_SHAPE',a.decode(null,'typed-v2')) && err('E_SHAPE',a.decode('null','legacy-json')));
  check('duplicate-escaped-key',err('E_DUPLICATE',a.decode('{"delay":2,"de\\u006cay":3}','legacy-json')));
  check('punctuation-inside-string-is-not-key',a.decode(JSON.stringify({note:'"delay":{}, note:\t"hey"',delay:2}),'legacy-json').ok);
  check('unknown-protected-and-inherited-keys',err('E_KEY',a.decode('{"constructor":2}','legacy-json')) && err('E_KEY',a.decode({purchase:true},'typed-v2')) && err('E_SHAPE',a.decode(Object.create({delay:2}),'typed-v2')));
  var called=0, accessor={};
  Object.defineProperty(accessor,'delay',{enumerable:true,get:function(){called++;return 2;}});
  check('getter-not-run',err('E_PROPERTY',a.decode(accessor,'typed-v2')) && called===0);
  check('frozen-and-provenance',Object.isFrozen(r) && Object.isFrozen(r.values) && err('E_STATE',a.migrate({ok:true,version:2,values:r.values},1)) && err('E_STATE',a.migrate(a.effective(r),1)));
  var collided=false; try { api.create(v1,v2,{oldBadge:'display.badge',retired:'display.badge'}); } catch(e) { collided=e.code==='E_SCHEMA'; }
  check('rename-conflict',collided);
  return Object.freeze(done);
}));
