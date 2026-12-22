/* Phase 22 synthetic display minimal candidate. No real route or ad inference. */
(function(root,factory){'use strict';var x=factory();if(typeof module==='object'&&module&&module.exports)module.exports=x;else root.RepairCandidate=x;}(this,function(){
 'use strict';
 var own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
 var simple=function(o){return o&&typeof o==='object'&&(Object.getPrototypeOf(o)===Object.prototype||Object.getPrototypeOf(o)===null);};
 var safeKey=function(k){return typeof k==='string'&&k.length>0&&k.length<=64&&['__proto__','constructor','prototype'].indexOf(k)<0;};
 var str=function(s){return typeof s==='string'&&s.length>0&&s.length<=128;};
 var plans=new WeakSet();
 function get(o,k){var d=Object.getOwnPropertyDescriptor(o,k);if(!d||!own(d,'value')||!d.enumerable)throw Error('shape');return d.value;}
 function validate(data){
  var nodes=0,seen=new WeakSet();
  function walk(x,depth){
   if(++nodes>20000||depth>24)throw Error('limit');
   if(x===null||typeof x==='boolean')return;
   if(typeof x==='string'){if(x.length>262144)throw Error('limit');return;}
   if(typeof x==='number'){if(!Number.isFinite(x))throw Error('shape');return;}
   if(!simple(x)&&!Array.isArray(x))throw Error('shape');
   if(seen.has(x))throw Error('shape');seen.add(x);
   if(Object.getOwnPropertySymbols(x).length)throw Error('shape');
   var ks=Object.getOwnPropertyNames(x);
   if(Array.isArray(x)){
    if(x.length>2048||ks.length!==x.length+1)throw Error('shape');
    for(var i=0;i<x.length;i++)walk(get(x,String(i)),depth+1);
   }else{
    if(ks.length>128)throw Error('limit');
    ks.forEach(function(k){if(!safeKey(k))throw Error('shape');walk(get(x,k),depth+1);});
   }
   seen.delete(x);
  }walk(data,0);
 }
 function pathList(body,path){
  var o=body;
  path.forEach(function(k){if(!simple(o)||!own(o,k))throw Error('path');o=get(o,k);});
  if(!Array.isArray(o)||o.length>2048)throw Error('path');return o;
 }
 function normalized(c){
  if(!c||!Array.isArray(c.path)||c.path.length<1||c.path.length>8||!c.path.every(safeKey)||!safeKey(c.idKey)||!Array.isArray(c.markers)||c.markers.length!==2)throw Error('candidate');
  var marks=c.markers.map(function(m){if(!m||!safeKey(m.key)||m.key===c.idKey||!str(m.value))throw Error('candidate');return Object.freeze({key:m.key,value:m.value});});
  if(marks[0].key===marks[1].key)throw Error('candidate');
  return Object.freeze({path:Object.freeze(c.path.slice()),idKey:c.idKey,markers:Object.freeze(marks)});
 }
 function inspect(body,c){
  var a=pathList(body,c.path),ids=Object.create(null),matches=[];
  a.forEach(function(row){
   if(!simple(row)||!own(row,c.idKey))throw Error('id');
   var id=get(row,c.idKey);if(!str(id)||own(ids,id))throw Error('id');
   var match=c.markers.every(function(m){return own(row,m.key)&&get(row,m.key)===m.value;});
   ids[id]=match;matches.push(match);
  });return {array:a,ids:ids,matches:matches};
 }
 function labels(xs){if(!Array.isArray(xs)||xs.length>2048)throw Error('labels');var m=Object.create(null);xs.forEach(function(x){if(!str(x)||own(m,x))throw Error('labels');m[x]=true;});return m;}
 function score(samples,c){
  var pos=0,norm=0;
  for(var i=0;i<samples.length;i++){
   var s=samples[i],p=labels(s.promos),n=labels(s.normals),v;
   try{v=inspect(s.body,c);}catch{return null;}
   var ps=Object.keys(p),ns=Object.keys(n);
   if(ps.some(function(id){return own(n,id)||!own(v.ids,id)||v.ids[id]!==true;})||ns.some(function(id){return !own(v.ids,id)||v.ids[id]!==false;}))return null;
   if(Object.keys(v.ids).some(function(id){return v.ids[id]&&!own(p,id);}))return null;
   pos+=ps.length;norm+=ns.length;
  }
  return pos&&norm?{promos:pos,normals:norm}:null;
 }
 function learn(o){
  try{
   validate(o);
   if(!o||!str(o.route)||!str(o.version)||!str(o.businessTag)||!Array.isArray(o.candidates)||o.candidates.length<1||o.candidates.length>16||!Array.isArray(o.samples)||o.samples.length<1||o.samples.length>16)return {ok:false,reason:'input'};
   var accepted=[];
   o.candidates.forEach(function(raw){var c=normalized(raw),counts=score(o.samples,c);if(counts)accepted.push({c:c,counts:counts});});
   if(accepted.length!==1)return {ok:false,reason:accepted.length?'ambiguous':'unproved'};
   var a=accepted[0],plan=Object.freeze({route:o.route,version:o.version,businessTag:o.businessTag,path:a.c.path,idKey:a.c.idKey,markers:a.c.markers});
   plans.add(plan);return {ok:true,plan:plan,counts:Object.freeze(a.counts)};
  }catch{return {ok:false,reason:'invalid'};}
 }
 function apply(plan,body,scope){
  var unchanged=function(reason){return {changed:false,body:body,removed:0,reason:reason};};
  try{
   if(!plans.has(plan)||!scope||scope.route!==plan.route||scope.version!==plan.version||scope.businessTag!==plan.businessTag)return unchanged('scope');
   validate(body);
   var v=inspect(body,plan),out=v.array.filter(function(row,i){return !v.matches[i];}),removed=v.array.length-out.length;
   if(!removed)return unchanged('no-target');
   function replace(o,depth){var copy=Object.assign(Object.create(Object.getPrototypeOf(o)),o),k=plan.path[depth];copy[k]=depth===plan.path.length-1?out:replace(o[k],depth+1);return copy;}
   return {changed:true,body:replace(body,0),removed:removed};
  }catch{return unchanged('invalid');}
 }
 return Object.freeze({learn:learn,apply:apply});
}));
