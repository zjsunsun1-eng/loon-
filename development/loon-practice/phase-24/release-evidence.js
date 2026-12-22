/* Offline synthetic manifest/evidence linkage. Labels are caller supplied, not verified cryptography. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.ReleaseEvidence=factory();
}(this,function(){
  'use strict';
  var freeze=Object.freeze, has=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
  var dict=function(){return Object.create(null);};
  var names=['source','remote','download','load','function'];
  var base=freeze({maxAssets:128,maxDeps:512,maxObservations:2048});
  function fail(code){var e=new Error(code);e.code=code;throw e;}
  function keys(o){
    if(typeof Object.getOwnPropertySymbols==='function'&&Object.getOwnPropertySymbols(o).length)fail('E_SHAPE');
    return Object.getOwnPropertyNames(o);
  }
  function field(o,k){
    var d=Object.getOwnPropertyDescriptor(o,k);
    if(!d||!d.enumerable||!has(d,'value'))fail('E_SHAPE');
    return d.value;
  }
  function record(o,required,optional){
    if(o===null||typeof o!=='object'||Array.isArray(o)||
       (Object.getPrototypeOf(o)!==null&&Object.getPrototypeOf(o)!==Object.prototype))fail('E_SHAPE');
    var r=dict(), ks=keys(o);
    if(ks.length>required.length+optional.length)fail('E_SHAPE');
    ks.forEach(function(k){
      if(required.indexOf(k)<0&&optional.indexOf(k)<0)fail('E_SHAPE');
      r[k]=field(o,k);
    });
    required.forEach(function(k){if(!has(r,k))fail('E_SHAPE');});
    return r;
  }
  function list(a,max){
    if(!Array.isArray(a)||Object.getPrototypeOf(a)!==Array.prototype)fail('E_SHAPE');
    if(a.length>max)fail('E_LIMIT');
    if(keys(a).length!==a.length+1)fail('E_SHAPE');
    var out=[],i;
    for(i=0;i<a.length;i++)out.push(field(a,String(i)));
    return out;
  }
  function limits(o){
    if(o===undefined)return base;
    var r=record(o,[],Object.keys(base)),out=dict();
    Object.keys(base).forEach(function(k){
      var n=has(r,k)?r[k]:base[k];
      if(typeof n!=='number'||n<0||n>base[k]||Math.floor(n)!==n)fail('E_LIMIT');
      out[k]=n;
    });
    return out;
  }
  function label(x,max){
    if(typeof x!=='string'||x.length>max||!/^[A-Za-z0-9][A-Za-z0-9._:+-]*$/.test(x))fail('E_LABEL');
    return x;
  }
  function channel(x){if(x!=='stable'&&x!=='candidate'&&x!=='experimental')fail('E_CHANNEL');return x;}
  function version(x){return label(x,64);}
  function id(x){return label(x,64);}
  function inspect(manifest,observations,caps){
    try{
      var lim=limits(caps), m=record(manifest,['channel','assets'],[]), ch=channel(m.channel);
      var assets=dict(), ev=dict(), order=[], marks=dict(), report=[], indexed=dict(), depCount=0;
      var listAssets=list(m.assets,lim.maxAssets);
      if(!listAssets.length)fail('E_EMPTY');
      listAssets.forEach(function(item){
        var a=record(item,['id','version','channel','digest','commit'],['dependsOn']), k=id(a.id);
        if(has(assets,k))fail('E_DUPLICATE');
        if(channel(a.channel)!==ch)fail('E_CHANNEL');
        version(a.version);label(a.digest,128);label(a.commit,128);
        var seen=dict(), dependencies=[];
        if(has(a,'dependsOn')){
          list(a.dependsOn,lim.maxDeps-depCount).forEach(function(dep) {
            var d=record(dep,['id','version','channel'],[]),dk=id(d.id);
            if(has(seen,dk))fail('E_DUPLICATE');
            if(channel(d.channel)!==ch)fail('E_CHANNEL');
            version(d.version);seen[dk]=true;dependencies.push(d);depCount++;
          });
        }
        a.dependsOn=dependencies.sort(function(x,y){return x.id<y.id?-1:x.id>y.id?1:0;});
        assets[k]=a;ev[k]=dict();
      });
      function visit(k){
        if(marks[k]===2)return;
        if(marks[k]===1)fail('E_CYCLE');
        marks[k]=1;
        assets[k].dependsOn.forEach(function(dep){
          var t=assets[dep.id];
          if(!t)fail('E_DEPENDENCY');
          if(t.version!==dep.version)fail('E_VERSION');
          visit(dep.id);
        });
        marks[k]=2;order.push(k);
      }
      Object.keys(assets).sort().forEach(visit);
      list(observations,lim.maxObservations).forEach(function(item){
        var o=record(item,['id','stage','version','channel','digest','commit'],['run','passed']),
          k=id(o.id),a=assets[k],name=o.stage;
        if(!a)fail('E_ASSET');
        if(names.indexOf(name)<0)fail('E_STAGE');
        version(o.version);channel(o.channel);label(o.digest,128);label(o.commit,128);
        if(name==='load'||name==='function')label(o.run,64);
        else if(has(o,'run'))fail('E_SHAPE');
        if(name==='function'){
          if(typeof o.passed!=='boolean')fail('E_SHAPE');
        }else if(has(o,'passed'))fail('E_SHAPE');
        var r=ev[k][name], matches=o.version===a.version&&o.channel===a.channel&&o.digest===a.digest&&o.commit===a.commit,
          tuple=JSON.stringify([o.version,o.channel,o.digest,o.commit,o.run,o.passed]);
        if(!r)ev[k][name]={tuple:tuple,matches:matches,run:o.run,passed:o.passed,conflict:false};
        else if(r.tuple!==tuple)r.conflict=true;
      });
      order.forEach(function(k){
        var e=ev[k],stages={},runLinked=false;
        names.forEach(function(n){
          var r=e[n];
          stages[n]=!r?'missing':r.conflict?'conflict':!r.matches?'mismatch':
            n==='function'&&!r.passed?'failed':'matched';
        });
        if(stages.load==='matched'&&stages.function==='matched')runLinked=e.load.run===e.function.run;
        var depLinked=assets[k].dependsOn.every(function(d){return indexed[d.id].linked;});
        var result=freeze({id:k,stages:freeze(stages),runLinked:runLinked,linked:runLinked&&depLinked&&names.every(function(n){return stages[n]==='matched';})});
        indexed[k]=result;report.push(result);
      });
      return freeze({ok:true,order:freeze(order),assets:freeze(report),allLinked:report.every(function(a){return a.linked;})});
    }catch(e){return freeze({ok:false,code:e.code||'E_INPUT'});}
  }
  return freeze({inspect:inspect});
}));
