/* Portable synthetic lifecycle fixtures. */
(function(root,factory){
  'use strict';
  if(typeof module==='object' && module && module.exports) module.exports=factory(require('./async-lifecycle.js'));
  else root.asyncLifecycleFixture=factory(root.AsyncLifecycle);
}(this,function(api){
  'use strict';
  var names=[];
  function ok(name,v){if(!v)throw new Error('FAIL '+name);names.push(name);}
  function clock(){
    var time=0,i=0,q=[];
    return {scheduler:{now:function(){return time;},set:function(d,f){var t={id:++i,at:time+d,run:f};q.push(t);return t.id;},
      clear:function(id){q=q.filter(function(t){return t.id!==id;});}},
      jump:function(n){time=n;},
      tick:function(n){while(q.length){
        q.sort(function(a,b){return a.at-b.at || a.id-b.id;});
        if(q[0].at>n)break;
        var next=q.shift();time=Math.max(time,next.at);next.run();
      }time=n;},
      pending:function(){return q.length;}};
  }
  function setup(opts){
    var c=clock(), original={}, output=[], generation=1, calls=[], dispose=0, handlers=[];
    var raw={original:original,generation:1,readGeneration:function(){return generation;},deadlineMs:10,
      scheduler:c.scheduler,transport:function(attempt,reply){calls.push(attempt);handlers.push(reply);return function(){dispose++;};},
      complete:function(x){output.push(x);}};
    Object.keys(opts||{}).forEach(function(k){raw[k]=opts[k];});
    var h=api.start(raw);
    return {h:h,c:c,o:original,out:output,calls:calls,dispose:function(){return dispose;},
      reply:function(i,e,r){handlers[i-1](e,r);},generation:function(g){generation=g;}};
  }
  var a=setup();a.reply(1,null,{kind:'replace',value:false});a.reply(1,null,{kind:'replace',value:true});a.c.tick(20);
  ok('first-callback-and-explicit-false',a.out.length===1 && a.out[0].value===false && a.h.status()===a.out[0] && a.out[0].attempts===1 && !a.h.cancel());
  var b=setup();b.reply(1,null,{kind:'noop'});
  ok('noop-exact-original',b.h.status().reason==='noop' && b.h.status().value===b.o && b.c.pending()===0);
  var c=setup();c.reply(1,null,{kind:'replace'});
  ok('malformed-success-keeps-original',c.h.status().reason==='invalid-result' && c.h.status().value===c.o);
  var d=setup({maxAttempts:2,retryDelayMs:3});
  d.reply(1,'failure');d.reply(1,null,{kind:'replace',value:8});d.c.tick(2);
  ok('first-error-and-relative-delay',d.calls.length===1 && d.h.status()===null);
  d.c.tick(3);d.reply(2,null,{kind:'replace',value:null});
  ok('retry-explicit-null-replacement',d.calls.length===2 && d.out[0].attempts===2 && d.out[0].value===null);
  var e=setup({maxAttempts:2,retryDelayMs:10});e.reply(1,true);e.c.tick(10);
  ok('retry-at-deadline-not-started',e.calls.length===1 && e.out[0].reason==='deadline');
  var f=setup();f.c.tick(12);f.reply(1,null,{kind:'replace',value:9});
  ok('lost-callback-late-success-and-transport-disposal',f.out.length===1 && f.out[0].reason==='deadline' && f.dispose()===1 && f.out[0].value===f.o);
  var g=setup();g.c.jump(10);g.reply(1,null,{kind:'replace',value:9});
  ok('deadline-guard-with-undrained-timer',g.out[0].reason==='deadline' && g.c.pending()===0);
  var h=setup();ok('cancel-idempotent',h.h.cancel()&&!h.h.cancel()&&h.dispose()===1&&h.out[0].reason==='cancelled');
  var i=setup();i.generation(2);i.reply(1,null,{kind:'replace',value:7});
  ok('changed-generation-rejects-late-result',i.out[0].reason==='generation' && i.out[0].value===i.o);
  var j=setup({readGeneration:function(){return 2;}});
  ok('stale-start-skips-transport',j.out[0].reason==='generation'&&j.out[0].attempts===0);
  var k=setup({transport:function(n,reply){reply(null,{kind:'replace',value:'sync'});throw Error('after');}});
  ok('synchronous-callback-then-throw',k.out.length===1 && k.out[0].value==='sync' && k.c.pending()===0);
  var l=setup({transport:function(){throw null;}});
  ok('throw-null-counts-as-error',l.out[0].reason==='transport-error');
  var m=setup({complete:function(){throw Error('test');}});m.reply(1,null,{kind:'noop'});
  ok('throwing-observer-cannot-reopen',m.h.status().reason==='noop'&&!m.h.cancel());
  var n=setup({deadlineMs:0});ok('zero-budget-finishes-before-attempt',n.out[0].reason==='deadline'&&n.calls.length===0);
  var p=setup({scheduler:{now:function(){return 0;},set:function(d,cb){cb();return 0;},clear:function(){throw Error('test');}}});
  ok('early-scheduler-and-throwing-clear-isolated',p.out[0].reason==='dependency-error'&&p.calls.length===0);
  var q=setup({transport:function(){return function(){throw Error('test');};}});
  ok('throwing-disposer-isolated',q.h.cancel()&&q.out[0].reason==='cancelled');
  var r=setup({maxAttempts:2});r.reply(1,true);r.generation(2);r.c.tick(0);
  ok('generation-checked-before-retry',r.calls.length===1&&r.out[0].reason==='generation');
  var s=setup(), t=setup();s.reply(1,null,{kind:'replace',value:9});t.reply(1,null,{kind:'noop'});
  ok('isolated-concurrent-lifecycles',s.out[0].value===9&&t.out[0].value===t.o);
  var release=0, sync=setup({transport:function(n,reply){reply(null,{kind:'noop'});return function(){release++;};}});
  ok('synchronous-settlement-cleans-up-returned-resource',sync.out[0].reason==='noop'&&release===1);
  var retried=setup({maxAttempts:2});retried.reply(1,true);retried.c.tick(0);retried.reply(2,null,{kind:'noop'});
  ok('each-settled-retry-cleans-up-its-resource',retried.dispose()===2&&retried.out[0].reason==='noop');
  var reentrantCount=0, reentrant=setup({transport:function(n,reply){reply(null,{kind:'noop'});return function(){reentrantCount++;reply(null,{kind:'replace',value:4});};}});
  ok('cleanup-reentrant-callback-cannot-reopen-result',reentrantCount===1&&reentrant.out.length===1&&reentrant.out[0].reason==='noop');
  var saved, observed, attemptedCancel;
  var committed=setup({transport:function(n,reply){saved=reply;return function(){observed=committed.h.status();attemptedCancel=committed.h.cancel();};}});
  saved(null,{kind:'replace',value:18});
  ok('terminal-reply-commits-before-asynchronous-disposal',observed===committed.out[0]&&observed.value===18&&attemptedCancel===false);
  var retryReply, retryCancel;
  var retryDisposed=setup({maxAttempts:2,transport:function(n,reply){retryReply=reply;return function(){retryCancel=retryDisposed.h.cancel();};}});
  retryReply(true);retryDisposed.c.tick(0);
  ok('disposer-can-cancel-pending-retry',retryCancel===true&&retryDisposed.out[0].reason==='cancelled'&&retryDisposed.out[0].attempts===1);
  var timed=clock(), timedReply, final, delayed=false, body={};
  api.start({original:body,generation:1,readGeneration:function(){if(delayed)timed.jump(10);return 1;},
    deadlineMs:10,scheduler:timed.scheduler,transport:function(n,f){timedReply=f;},complete:function(o){final=o;}});
  delayed=true;timedReply(null,{kind:'replace',value:'new'});
  ok('deadline-rechecked-after-config-read',final.reason==='deadline'&&final.value===body);
  var typeError=false;try{setup({maxAttempts:6});}catch(x){typeError=x instanceof TypeError;}
  ok('invalid-options-throw-before-start',typeError);
  return Object.freeze(names);
}));
