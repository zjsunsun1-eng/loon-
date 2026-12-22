/* Phase 20 synthetic correlation ledger. Single writer only; never send correlation headers. */
(function(root,factory){'use strict';var api=factory();if(typeof module==='object'&&module&&module.exports)module.exports=api;else root.Correlation=api;}(this,function(){
 'use strict';
 var safe=function(n){return typeof n==='number'&&n>=0&&n<=9007199254740991&&Math.floor(n)===n;};
 var label=function(s){return typeof s==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(s);};
 var valueOk=function(n){return safe(n)&&n<=100;};
 var same=function(a,b){return a.scope===b.scope&&a.id===b.id&&a.generation===b.generation;};
 var keys=function(o,names){return o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join(',')===names.slice().sort().join(',');};
 var fail=function(reason){return {ok:false,reason:reason};};
 function create(o){
  if(!o||!o.store||typeof o.store.read!=='function'||typeof o.store.write!=='function'||typeof o.now!=='function'||!safe(o.capacity)||o.capacity<1||o.capacity>1024||!safe(o.ttlMs)||o.ttlMs<1||o.ttlMs>60000||typeof o.initialize!=='boolean')throw Error('E_OPTIONS');
  var store=o.store,now=o.now,cap=o.capacity,ttl=o.ttlMs,mayInit=o.initialize,busy=false;
  function load(){
   var raw=store.read();
   if(raw===null||raw===undefined){
    if(!mayInit)throw Error('missing');
    return {version:1,last:0,records:[]};
   }
   if(typeof raw!=='string'||raw.length>524288)throw Error('corrupt');
   var s=JSON.parse(raw);
   if(JSON.stringify(s)!==raw||!keys(s,['version','last','records'])||s.version!==1||!safe(s.last)||!Array.isArray(s.records)||s.records.length>cap)throw Error('corrupt');
   var seen=Object.create(null);
   s.records.forEach(function(r){
    if(!keys(r,['scope','id','generation','value','expires','used'])||!label(r.scope)||!label(r.id)||!safe(r.generation)||!safe(r.expires)||r.expires<=s.last||typeof r.used!=='boolean'||(r.used?r.value!==null:!valueOk(r.value)))throw Error('corrupt');
    var k=r.scope+':'+r.id+':'+r.generation;if(seen[k])throw Error('corrupt');seen[k]=true;
   });mayInit=false;return s;
  }
  function txn(op){
   if(busy)return fail('busy');busy=true;
   try{
    var s=load(),t=now();if(!safe(t)||t<s.last||t>9007199254740991-ttl)return fail('clock');
    var before=s.records.length;s.records=s.records.filter(function(r){return r.expires>t;});
    var out=op(s,t,before-s.records.length);
    if(!out.ok)return out;
    s.last=t;var raw=JSON.stringify(s);
    if(raw.length>524288||store.write(raw)!==true)return fail('write');
    mayInit=false;return out;
   }catch(e){return fail(e&&e.message==='missing'?'missing':'storage-or-corrupt');}
   finally{busy=false;}
  }
  function arg(scope,id,g){return label(scope)&&label(id)&&safe(g);}
  function put(scope,id,generation,value){
   if(!arg(scope,id,generation)||!valueOk(value))return fail('argument');
   return txn(function(s,t){
    var key={scope:scope,id:id,generation:generation};
    if(s.records.some(function(r){return same(r,key);}))return fail('duplicate');
    if(s.records.length>=cap)return fail('capacity');
    s.records.push({scope:scope,id:id,generation:generation,value:value,expires:t+ttl,used:false});return {ok:true};
   });
  }
  function take(scope,id,generation){
   if(!arg(scope,id,generation))return fail('argument');
   return txn(function(s){
    var key={scope:scope,id:id,generation:generation},r=s.records.filter(function(x){return same(x,key);})[0];
    if(!r||r.used)return {ok:true,found:false,reason:r?'used':'missing'};
    var value=r.value;r.value=null;r.used=true;return {ok:true,found:true,value:value};
   });
  }
  function sweep(){return txn(function(s,t,expired){return {ok:true,removed:expired,retained:s.records.length};});}
  return Object.freeze({put:put,take:take,sweep:sweep});
 }
 return Object.freeze({create:create});
}));
