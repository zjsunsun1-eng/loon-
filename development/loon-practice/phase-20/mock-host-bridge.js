/* Pure host bridge for mock experiments; only reserved .invalid demonstration URL. */
(function(root,factory){'use strict';var x=factory();if(typeof module==='object'&&module&&module.exports)module.exports=x;else root.MockHostBridge=x;}(this,function(){
 'use strict';
 function create(kind,host,timeoutMs,interpret){
  if(['loon','surge','qx'].indexOf(kind)<0||!host||typeof host.done!=='function'||typeof interpret!=='function'||typeof timeoutMs!=='number'||timeoutMs<1||timeoutMs>60000||Math.floor(timeoutMs)!==timeoutMs)throw Error('E_HOST');
  if(kind==='qx'?typeof host.fetch!=='function':typeof host.get!=='function')throw Error('E_HOST');
  var finished=false;
  function transport(attempt,reply){
   var req={url:'https://example.invalid/phase20/display',method:'GET'};
   if(kind==='loon')req.timeout=timeoutMs;
   else if(kind==='surge')req.timeout=Math.ceil(timeoutMs/1000);
   var accepted=false;
   function receive(error,status,data){
    if(accepted||finished)return;accepted=true;
    if(error!==null&&error!==undefined||typeof status!=='number'||Math.floor(status)!==status||status<200||status>=300||typeof data!=='string'||data.length>65536){reply(Error('E_RESPONSE'));return;}
    var result;
    try{result=interpret(data);}catch{reply(Error('E_DATA'));return;}
    reply(null,result);
   }
   try{
    if(kind==='qx'){
     var promise=host.fetch(req);
     promise.then(function(r){receive(null,r&&r.statusCode,r&&r.body);},function(e){receive(e||Error('E_FETCH'));});
    }else host.get(req,function(e,r,d){receive(e,r&&r.status,d);});
   }catch(e){receive(e||Error('E_FETCH'));}
   // Only logical invalidation. No assertion that the host can abort network.
   return function(){accepted=true;};
  }
  function complete(result){
   if(finished)return false;finished=true;
   if(result&&result.kind==='replace'&&typeof result.value==='string'&&result.value.length<=65536)host.done({body:result.value});
   else host.done({});
   return true;
  }
  return Object.freeze({transport:transport,complete:complete});
 }
 return Object.freeze({create:create});
}));
