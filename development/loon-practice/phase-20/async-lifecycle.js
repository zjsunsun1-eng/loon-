/* Isolated lifecycle model. All timers/transport are injected. No network or host API. */
(function(root,factory) {
  'use strict';
  if(typeof module==='object' && module && module.exports) module.exports=factory();
  else root.AsyncLifecycle=factory();
}(this,function() {
  'use strict';
  var freeze=Object.freeze;
  var has=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
  function integer(x,max,min){return typeof x==='number' && x>=min && x<=max && Math.floor(x)===x;}
  function record(o,allowed,required){
    if(!o || (Object.getPrototypeOf(o)!==null && Object.getPrototypeOf(o)!==Object.prototype) ||
       (typeof Object.getOwnPropertySymbols==='function' && Object.getOwnPropertySymbols(o).length)) throw new TypeError('invalid record');
    var out=Object.create(null);
    Object.getOwnPropertyNames(o).forEach(function(k){
      var d=Object.getOwnPropertyDescriptor(o,k);
      if(allowed.indexOf(k)<0 || !d || !d.enumerable || !has(d,'value')) throw new TypeError('invalid property');
      out[k]=d.value;
    });
    required.forEach(function(k){if(!has(out,k)) throw new TypeError('missing required property');});
    return out;
  }
  function start(options){
    var required=['original','generation','readGeneration','deadlineMs','scheduler','transport','complete'];
    var o=record(options,required.concat(['maxAttempts','retryDelayMs']),required);
    var s=record(o.scheduler,['now','set','clear'],['now','set','clear']);
    var max=has(o,'maxAttempts')?o.maxAttempts:1, delay=has(o,'retryDelayMs')?o.retryDelayMs:0;
    if(!integer(max,5,1)||!integer(delay,60000,0)||!integer(o.deadlineMs,60000,0)||
       !integer(o.generation,9007199254740991,0)||
       [o.readGeneration,o.transport,o.complete,s.now,s.set,s.clear].some(function(f){return typeof f!=='function';})) throw new TypeError('invalid options');
    var outcome=null, active=null, deadlineTimer=null, retryTimer=null, initiated=0;
    var last=-Infinity, deadline;
    function quiet(fn,arg){try{fn(arg);}catch(_){}}
    function disposeOnce(token){
      if(!token || token.disposed || !token.dispose)return;
      token.disposed=true;
      quiet(token.dispose);
    }
    function disarm(t){
      if(!t || !t.active)return;
      t.active=false;
      if(t.assigned)quiet(function(id){s.clear(id);},t.id);
    }
    function finish(reason,kind,value){
      if(outcome!==null)return;
      outcome=freeze({kind:kind==='replace'?'replace':'original',value:kind==='replace'?value:o.original,reason:reason,attempts:initiated});
      disarm(deadlineTimer);
      disarm(retryTimer);
      var a=active;active=null;
      if(a && !a.replied){a.aborted=true;disposeOnce(a);}
      quiet(o.complete,outcome);
    }
    function now(){
      var n=s.now();
      if(typeof n!=='number' || !isFinite(n) || n<last)throw new Error('invalid clock');
      last=n;return n;
    }
    function guard(){
      if(outcome!==null)return false;
      try{
        var expired=now()>=deadline;
        if(outcome!==null)return false;
        if(expired){finish('deadline');return false;}
        var g=o.readGeneration();
        if(outcome!==null)return false;
        if(now()>=deadline){finish('deadline');return false;}
        if(g!==o.generation){finish('generation');return false;}
        return true;
      }catch(_){finish('dependency-error');return false;}
    }
    function arm(role,wait,due,fn){
      if(outcome!==null)return;
      var t={active:true,assigned:false};
      if(role==='deadline')deadlineTimer=t;else retryTimer=t;
      try{
        t.id=s.set(wait,function(){
          if(!t.active || outcome!==null)return;
          t.active=false;
          try {
            if(now()<due){finish('dependency-error');return;}
            fn();
          } catch(_){finish('dependency-error');}
        });
        t.assigned=true;
        // s.set can run other callbacks before returning an allocated token.
        if(!t.active)quiet(function(id){s.clear(id);},t.id);
      }catch(_){t.active=false;finish('dependency-error');}
    }
    function attempt(){
      if(!guard())return;
      var token={replied:false,aborted:false,dispose:null,disposed:false};
      active=token;
      function reply(err,result){
        if(token.replied || token.aborted || outcome!==null || active!==token)return;
        token.replied=true;
        active=null;
        try {
          if(!guard())return;
          if(err!==null && err!==undefined){
            if(initiated>=max){finish('transport-error');return;}
            // An attempt ended, but the whole lifecycle is still pending during retry.
            disposeOnce(token);
            if(!guard())return;
            var due=last+delay;
            if(due<deadline)arm('retry',delay,due,attempt);
            return;
          }
          var response;
          try{response=record(result,['kind','value'],['kind']);}
          catch(_){finish('invalid-result');return;}
          if(!guard())return;
          if(response.kind==='replace' && has(response,'value')) {finish('success','replace',response.value);return;}
          if(response.kind==='noop' && !has(response,'value')) {finish('noop');return;}
          finish('invalid-result');
        } finally {
          // Terminal outcome is committed before invoking an untrusted disposer.
          disposeOnce(token);
        }
      }
      initiated++;
      try{
        var disposer=o.transport(initiated,reply);
        if(typeof disposer==='function'){
          token.dispose=disposer;
          if(token.aborted || token.replied)disposeOnce(token);
        }
      }catch(err){reply(err===null||err===undefined?true:err);}
    }
    var handle=freeze({
      status:function(){return outcome;},
      cancel:function(){if(outcome!==null)return false;finish('cancelled');return true;}
    });
    try{
      deadline=now()+o.deadlineMs;
      if(!isFinite(deadline))throw new Error('invalid deadline');
      if(guard()){
        arm('deadline',Math.max(0,deadline-last),deadline,function(){finish('deadline');});
        attempt();
      }
    }catch(_){finish('dependency-error');}
    return handle;
  }
  return freeze({start:start});
}));
