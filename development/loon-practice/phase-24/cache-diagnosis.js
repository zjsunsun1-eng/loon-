/* Synthetic cache evidence; not an HTTP cache implementation or Loon runtime probe. */
(function(root,factory){'use strict';var api=factory();if(typeof module==='object'&&module&&module.exports)module.exports=api;else root.CacheDiagnosis=api;}(this,function(){
 'use strict';
 var own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
 var digest=function(x){return typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);};
 var url=function(x){return typeof x==='string'&&x.length<=256&&/^https:\/\/cache\.example\.invalid\/assets\/[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*(?:\?v=[A-Za-z0-9._-]+)?$/.test(x)&&!/(?:^|\/)\.{1,2}(?:\/|\?|$)/.test(x);};
 var run=function(x){return typeof x==='string'&&/^[a-z][a-z0-9-]{0,31}$/.test(x);};
 var tag=function(x){return typeof x==='string'&&x.length<=128&&/^(?:W\/)?"[!#-~]*"$/.test(x);};
 var weak=function(a,b){return tag(a)&&tag(b)&&a.replace(/^W\//,'')===b.replace(/^W\//,'');};
 function rec(o,allowed,required){
  if(!o||typeof o!=='object'||Array.isArray(o)||(Object.getPrototypeOf(o)!==Object.prototype&&Object.getPrototypeOf(o)!==null)||Object.getOwnPropertySymbols(o).length)throw Error();
  var a=Object.create(null),names=Object.getOwnPropertyNames(o);
  names.forEach(function(k){if(allowed.indexOf(k)<0)throw Error();var d=Object.getOwnPropertyDescriptor(o,k);if(!d||!d.enumerable||!own(d,'value'))throw Error();a[k]=d.value;});
  required.forEach(function(k){if(!own(a,k))throw Error();});return a;
 }
 function policy(r){
  var noStore=false,noCache=false,maxAge=null,seen=0,age=null;
  if(own(r,'age')){if(!Number.isSafeInteger(r.age)||r.age<0)throw Error();age=r.age;}
  if(own(r,'cacheControl')){if(typeof r.cacheControl!=='string'||r.cacheControl.length>512||/[\r\n]/.test(r.cacheControl))throw Error();
   r.cacheControl.split(',').forEach(function(part){var x=part.trim().toLowerCase();
    if(x==='no-store')noStore=true;if(x==='no-cache'||x.indexOf('no-cache=')===0)noCache=true;
    if(/^max-age=/.test(x)){seen++;var raw=x.slice(8);if(/^\d+$/.test(raw)&&Number.isSafeInteger(Number(raw)))maxAge=Number(raw);else maxAge=null;}
   });if(seen!==1)maxAge=null;
  }
  return {noStore:noStore,noCache:noCache,ageSeconds:age,maxAgeSeconds:maxAge};
 }
 function inspect(expected,observation){
  try{
   var e=rec(expected,['url','digest'],['url','digest']),o=rec(observation,['requestUrl','status','ifNoneMatch','cached','response','loaded','functional'],['requestUrl','status']);
   if(!url(e.url)||!digest(e.digest)||!url(o.requestUrl)||!Number.isInteger(o.status)||o.status<100||o.status>599)throw Error();
   if(own(o,'ifNoneMatch')&&(typeof o.ifNoneMatch!=='string'||o.ifNoneMatch.length>512))throw Error();
   var c=own(o,'cached')?rec(o.cached,['url','digest','etag'],['url','digest','etag']):null;
   if(c&&(!url(c.url)||!digest(c.digest)||!tag(c.etag)))throw Error();
   var r=own(o,'response')?rec(o.response,['digest','etag','cacheControl','age'],[]):Object.create(null);
   if(own(r,'digest')&&!digest(r.digest)||own(r,'etag')&&!tag(r.etag))throw Error();
   var p=policy(r),download='unknown',cache='no-response';
   if(o.requestUrl!==e.url)cache='url-mismatch';
   else if(o.status===200){cache='body-200';if(own(r,'digest'))download=r.digest===e.digest?'matched':'mismatch';if(download==='mismatch')cache='stale-bytes';}
   else if(o.status===304){cache='unproved-304';if(c&&c.url===o.requestUrl&&weak(c.etag,o.ifNoneMatch)&&weak(c.etag,r.etag)&&!p.noStore){
     download=c.digest===e.digest?'matched':'mismatch';cache=download==='matched'?'revalidated':'stale-bytes';
    }}
   else download='error';
   var l=own(o,'loaded')?rec(o.loaded,['digest','run'],['digest','run']):null;
   var f=own(o,'functional')?rec(o.functional,['digest','run','passed'],['digest','run','passed']):null;
   if(l&&(!digest(l.digest)||!run(l.run))||f&&(!digest(f.digest)||!run(f.run)||typeof f.passed!=='boolean'))throw Error();
   var load=l?(l.digest===e.digest?'matched':'mismatch'):'unknown',func='unknown';
   if(f&&l){if(load!=='matched'||f.digest!==e.digest||f.run!==l.run)func='mismatch';else func=f.passed?'matched':'failed';}
   return {ok:true,download:download,cache:cache,load:load,function:func,linked:download==='matched'&&load==='matched'&&func==='matched',policy:p};
  }catch{return {ok:false,reason:'invalid'};}
 }
 return Object.freeze({inspect:inspect});
}));
