/* Phase23 bounded categorical causal evidence assessment; no live actions or diagnostic claims. */
(function(root,factory){'use strict';var api=factory();if(typeof module==='object'&&module&&module.exports)module.exports=api;else root.CausalAssessment=api;}(this,function(){
 'use strict';
 var table={
  trigger:{seen:null,'not-observed':'request-not-observed',unknown:null},
  transport:{ok:null,error:'transport-error',unknown:null},
  response:{ok:null,non2xx:'response-status',unknown:null},
  schema:{same:null,drift:'schema-drift',unknown:null},
  rules:{clear:null,overlap:'rule-overlap',unknown:null},
  output:{same:null,'protected-diff':'protected-regression',unknown:null},
  resource:{ok:null,error:'resource-error',unknown:null},
  promo:{'not-confirmed':null,'confirmed-retained':'confirmed-promo-retained',unknown:null}
 };
 var kinds=['client','network','interface','rule','script','resource','promo','combination'];
 var own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
 var label=function(s){return typeof s==='string'&&/^[a-z][a-z0-9-]{0,31}$/.test(s)&&!['constructor','prototype','__proto__'].includes(s);};
 function invalid(){throw Error('invalid');}
 function rec(o,keys){
  if(!o||typeof o!=='object'||Array.isArray(o)||(Object.getPrototypeOf(o)!==Object.prototype&&Object.getPrototypeOf(o)!==null)||Object.getOwnPropertySymbols(o).length)invalid();
  var all=Object.getOwnPropertyNames(o);if(all.length!==keys.length||keys.some(function(k){return !own(o,k);}))invalid();
  var r=Object.create(null);keys.forEach(function(k){var d=Object.getOwnPropertyDescriptor(o,k);if(!d||!d.enumerable||!own(d,'value'))invalid();r[k]=d.value;});return r;
 }
 function list(a,max){
  if(!Array.isArray(a)||a.length>max||Object.getOwnPropertySymbols(a).length||Object.getOwnPropertyNames(a).length!==a.length+1)invalid();
  var out=[];for(var i=0;i<a.length;i++){var d=Object.getOwnPropertyDescriptor(a,String(i));if(!d||!d.enumerable||!own(d,'value'))invalid();out.push(d.value);}return out;
 }
 function assess(o){
  try{
   var r=rec(o,['scope','observations','experiments']);if(r.scope!=='synthetic-lab'&&r.scope!=='historical-archive')invalid();
   var observations=list(r.observations,32),experiments=list(r.experiments,32),seen=Object.create(null),signals=[],causal=[],uncertain=[],counts=Object.create(null),normalized=[];
   observations.forEach(function(raw){var x=rec(raw,['stage','state']);
    if(typeof x.stage!=='string'||typeof x.state!=='string'||!own(table,x.stage)||!own(table[x.stage],x.state))invalid();
    if(own(seen,x.stage)&&seen[x.stage]!==x.state)invalid();
    seen[x.stage]=x.state;var sig=table[x.stage][x.state];if(sig&&signals.indexOf(sig)<0)signals.push(sig);
   });
   experiments.forEach(function(raw){var x=rec(raw,['factor','kind','controls']);
    if(!label(x.factor)||kinds.indexOf(x.kind)<0)invalid();
    var controls=list(x.controls,16).map(function(v){var t=rec(v,['context','changed','baseline','variant','reversal']);if(!label(t.context))invalid();
      var changed=list(t.changed,8);if(!changed.every(label))invalid();
      for(var k of ['baseline','variant','reversal'])if(['pass','fail','unknown'].indexOf(t[k])<0)invalid();
      return {context:t.context,changed:changed,baseline:t.baseline,variant:t.variant,reversal:t.reversal};
    });
    normalized.push({factor:x.factor,kind:x.kind,controls:controls});counts[x.factor]=(counts[x.factor]||0)+1;
   });
   normalized.forEach(function(e){
    var reason=null;
    if(counts[e.factor]>1)reason='duplicate-factor';
    else if(r.scope!=='synthetic-lab')reason='historical-only';
    else if(e.controls.length<2)reason='insufficient-controls';
    else if(!e.controls.every(function(t){return t.context===e.controls[0].context&&t.changed.length===1&&t.changed[0]===e.factor;}))reason='confounded';
    else if(!e.controls.every(function(t){return t.baseline==='pass'&&t.variant==='fail'&&t.reversal==='pass';}))reason='inconclusive-results';
    if(reason){if(!uncertain.some(function(x){return x.factor===e.factor;}))uncertain.push({factor:e.factor,reason:reason});}
    else causal.push({factor:e.factor,kind:e.kind,status:'verified-in-model'});
   });
   return {ok:true,signals:signals,causal:causal,uncertain:uncertain,status:causal.length?'verified-in-model':signals.length?'correlated':'unknown'};
  }catch{return {ok:false,signals:[],causal:[],uncertain:[],status:'unknown',reason:'invalid'};}
 }
 return Object.freeze({assess:assess});
}));
