/* Synthetic, offline, deterministic failure-set minimization. No external switches or I/O. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module&&module.exports)module.exports=factory();
  else root.FailureReducer=factory();
}(this,function(){
  'use strict';
  var freeze=Object.freeze,own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
  function stop(code){var e=new Error(code);e.code=code;throw e;}
  function descriptor(o,k){
    var d=Object.getOwnPropertyDescriptor(o,k);
    if(!d||!d.enumerable||!own(d,'value'))stop('input');
    return d.value;
  }
  function symbols(o){return typeof Object.getOwnPropertySymbols==='function'&&Object.getOwnPropertySymbols(o).length;}
  function bounded(n,min,max){return typeof n==='number'&&Math.floor(n)===n&&n>=min&&n<=max;}
  function settings(options){
    var defaults={repeats:2,maxCalls:256,maxFaults:3};
    if(options===undefined)return defaults;
    if(!options||typeof options!=='object'||
       (Object.getPrototypeOf(options)!==null&&Object.getPrototypeOf(options)!==Object.prototype)||symbols(options))stop('input');
    Object.getOwnPropertyNames(options).forEach(function(k){
      if(!own(defaults,k))stop('input');
      var v=descriptor(options,k);
      if(!bounded(v,k==='maxCalls'?0:k==='repeats'?2:1,k==='maxCalls'?4096:k==='repeats'?5:8))stop('input');
      defaults[k]=v;
    });
    return defaults;
  }
  function itemList(input){
    if(!Array.isArray(input)||Object.getPrototypeOf(input)!==Array.prototype||input.length>64||symbols(input)||
       Object.getOwnPropertyNames(input).length!==input.length+1)stop('input');
    var out=[],seen=Object.create(null),i;
    for(i=0;i<input.length;i++){
      var k=descriptor(input,String(i));
      if(typeof k!=='string'||!/^[A-Za-z][A-Za-z0-9_.:-]{0,63}$/.test(k)||own(seen,k))stop('input');
      seen[k]=true;out.push(k);
    }
    return out;
  }
  function analyze(items,oracle,options){
    var calls=0, combos=[];
    function outcome(status,reason){
      return freeze({status:status,reason:reason,calls:calls,combinations:freeze(status==='reduced'?combos:[])});
    }
    try{
      var o=settings(options), universe=itemList(items), memories=Object.create(null);
      if(typeof oracle!=='function')stop('input');
      function trial(set){
        var stable=undefined,i,r,key=JSON.stringify(set),sealed=freeze(set.slice());
        for(i=0;i<o.repeats;i++){
          if(calls>=o.maxCalls)stop('budget');
          calls++;
          try{r=oracle(sealed);}catch(_){stop('oracle-error');}
          if(r==='unknown')stop('unknown');
          if(r!=='pass'&&r!=='fail')stop('oracle-result');
          if((stable!==undefined&&r!==stable)||(own(memories,key)&&r!==memories[key]))stop('flaky');
          stable=r;
        }
        memories[key]=stable;return stable;
      }
      function control(set,expected){
        if(trial(set)!==expected)stop('control');
      }
      function minimize(seed){
        var current=seed,g=2;
        while(current.length>1){
          g=Math.min(g,current.length);
          var chunk=Math.ceil(current.length/g),p,smaller=null;
          for(p=0;p<current.length;p+=chunk){
            var s=current.slice(p,p+chunk);
            if(trial(s)==='fail'){smaller=s;break;}
          }
          if(!smaller){
            for(p=0;p<current.length;p+=chunk){
              var rest=current.slice(0,p).concat(current.slice(p+chunk));
              if(trial(rest)==='fail'){smaller=rest;break;}
            }
          }
          if(smaller){current=smaller;g=Math.max(2,g-1);}
          else if(g===current.length)break;
          else g=Math.min(current.length,g*2);
        }
        // A fresh explicit 1-minimal certificate, not assumptions about monotonicity.
        var drop=true,i;
        while(drop){
          drop=false;
          for(i=0;i<current.length;i++){
            var candidate=current.slice(0,i).concat(current.slice(i+1));
            if(trial(candidate)==='fail'){current=candidate;drop=true;break;}
          }
        }
        if(!current.length)stop('control');
        control(current,'fail');
        return current;
      }
      control([],'pass');
      var baseline=trial(universe);
      if(baseline==='pass'){
        control([],'pass');control(universe,'pass');
        return outcome('not-reproduced','full-passed');
      }
      var rest=universe,reason='fault-limit',candidate,j;
      while(combos.length<o.maxFaults){
        candidate=minimize(rest);
        combos.push(freeze({items:freeze(candidate),oneMinimal:true}));
        rest=rest.filter(function(k){return candidate.indexOf(k)===-1;});
        if(!rest.length){reason='remainder-empty';break;}
        if(trial(rest)==='pass'){reason='remainder-passed';break;}
      }
      // Independent from the initial controls and guarded against late oracle instability.
      control([],'pass');control(universe,'fail');
      for(j=0;j<combos.length;j++)control(combos[j].items,'fail');
      return outcome('reduced',reason);
    }catch(e){return outcome('inconclusive',e.code||'input');}
  }
  return freeze({analyze:analyze});
}));
