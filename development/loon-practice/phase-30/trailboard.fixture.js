/* Public-contract development tests; exclude any hidden fixture. */
(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module&&module.exports)module.exports=factory(require('./trailboard.js'));
 else root.trailboardFixture=factory(root.TrailBoard);
}(this,function(api){
 'use strict';
 var tests=[];
 function yes(name,x){if(!x)throw Error('FAIL '+name);tests.push(name);}
 function input(body,patch){
  var r={url:api.ROUTE,method:'GET',status:200,complete:true,mimeType:'application/json; charset="UTF-8"',body:body};
  Object.keys(patch||{}).forEach(function(k){r[k]=patch[k];});return r;
 }
 function safe(r,s,ok,reason){return r.ok===ok&&!r.changed&&r.removed===0&&r.body===s&&r.reason===reason;}
 var p='{"id":"partner","title":"赞助商","type":"placement","channel":"funding-carousel","proof":{"paid":true,"disclosure":"trailboard-sponsor"},"safety":{"closure":false,"emergency":false},"navigation":null,"mapTiles":[],"commentThread":null}';
 var k='{"id":"opened","label":"\\u516c\\u56ed","code":9007199254740999,"tmp":-0,"metric":9E400,"position":{"name":"trail"}}';
 var q='{"id":"notice","tiles":[{"source":"kept"}],"length":1e+12}';
 var prefix=' {"conditions":{"weather":"ok","events":[ ',between=' ],"extra":false},"rail":[ ',tail=' ],"timestamp":9007199254740993} \r\n';
 var original=prefix+p+' ,\r\n '+k+' ,   '+q+between+p+' , '+k+tail;
 var both=api.edit(input(original),{events:true,rail:true});
 yes('two modules preserve exterior and untouched separators exactly',both.ok&&both.removed===2&&both.body===prefix+k+' ,   '+q+between+k+tail);
 yes('events and rail independent + explicit false',api.edit(input(original),{events:true,rail:false}).body===prefix+k+' ,   '+q+between+p+' , '+k+tail&&
   api.edit(input(original),{events:false,rail:true}).body===prefix+p+' ,\r\n '+k+' ,   '+q+between+k+tail);
 yes('defaults off and flags strict',safe(api.edit(input(original)),original,true,'off')&&safe(api.edit(input(original),{events:'true'}),original,false,'config'));
 yes('route status complete and MIME fail closed to original',[
   {url:api.ROUTE+'?debug=1'},{url:'https://trail.example.invalid/lab/conditions'},{method:'HEAD'},{status:206},{complete:false},
   {mimeType:'application/json\n'},{mimeType:'application/json; version=2'},{mimeType:'application/json; charset=iso-8859-1'}
 ].every(function(patch){return safe(api.edit(input(original,patch),{events:true}),original,true,'scope');}));
 var guarded=[
  p.replace('"closure":false','"closure":true'),p.replace('"emergency":false','"emergency":true'),
  p.replace('"emergency":false','"emergency":"false"'),p.replace('"navigation":null','"navigation":{"link":"kept"}'),
  p.replace('"mapTiles":[]','"mapTiles":[{}]'),p.replace('"commentThread":null','"commentThread":"kept"'),
  p.replace(',"commentThread":null',''),p.replace('"paid":true','"paid":1'),
  p.replace('"id":"partner"','"id":"partner","future":0'),p.replace('"id":"partner"','"id":10'),
  p.replace('"paid":true','"paid":true,"future":0'),p.replace('"closure":false','"closure":false,"future":0')
 ];
 yes('closure/emergency/navigation/map/comment and unknown fields protect',guarded.every(function(x){
  var b=prefix+x+','+k+between+q+tail;return safe(api.edit(input(b),{events:true,rail:true}),b,true,'unmodified');
 }));
 var all=prefix+p+between+p+','+q+tail;
 yes('all-removal abort both',safe(api.edit(input(all),{events:true,rail:true}),all,true,'all-removal'));
 var missing='{"conditions":{"events":['+p+','+k+']}}';
 yes('only selected missing or wrong type abort',safe(api.edit(input(missing),{events:true,rail:true}),missing,true,'shape')&&api.edit(input(missing),{events:true}).removed===1);
 var malformed=original.replace('"weather":"ok"','"weather":"ok","wea\\u0074her":null');
 yes('duplicate lexical aliases globally abort',safe(api.edit(input(malformed),{events:true}),malformed,false,'duplicate'));
 malformed=original.replace('"weather":"ok"','"weather":{"__pro\\u0074o__":4}');
 yes('reserved object names globally abort',safe(api.edit(input(malformed),{events:true}),malformed,false,'key'));
 malformed=original.slice(0,-5);
 yes('incomplete JSON safe with no partial output',safe(api.edit(input(malformed),{events:true,rail:true}),malformed,false,'invalid'));
 yes('idempotent result',safe(api.edit(input(both.body),{events:true,rail:true}),both.body,true,'unmodified'));
 var long='{"conditions":{"events":[]},"outside":"'+Array(140000).join('山')+'"}';
 yes('UTF8 size not code-unit cap',safe(api.edit(input(long),{events:true}),long,false,'limit'));
 var touched=0,options={};Object.defineProperty(options,'events',{enumerable:true,get:function(){touched++;return true;}});
 yes('getter parameters not read',safe(api.edit(input(original),options),original,false,'config')&&!touched);
 var seed=303311,run=0;
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed;}
 function group(n){var a=[k];while(a.length<n){var v=rand();a.push(v%7<3?p:guarded[v%guarded.length]);}return a;}
 for(var i=0;i<128;i++){
  var events=group(2+rand()%16),rails=group(2+rand()%13),keepE=events.filter(function(x){return x!==p;}),keepR=rails.filter(function(x){return x!==p;});
  for(var j=0;j<4;j++){
   var e=Boolean(j&1),r=Boolean(j&2);
   var b=prefix+events.join(',')+between+rails.join(',')+tail;
   var want=prefix+(e?keepE:events).join(',')+between+(r?keepR:rails).join(',')+tail;
   var actual=api.edit(input(b),{events:e,rail:r});
   if(!actual.ok||actual.body!==want||actual.removed!==(e?events.length-keepE.length:0)-(r?keepR.length-rails.length:0))throw Error('generated differential');
   run++;
  }
 }
 yes('512 seeded exact byte cases across switches',run===512);
 return Object.freeze(tests);
}));
