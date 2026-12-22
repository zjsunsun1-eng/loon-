(function(){
var adapter=LoonParameterAdapter.create(
  {oldBadge:{type:'boolean',default:true},count:{type:'integer',default:2},label:{type:'string',default:'legacy',nullable:true},view:{type:'enum',default:'list',values:['list','grid']}},
  {badge:{type:'boolean',default:false},count:{type:'integer',default:3},label:{type:'string',default:'current',nullable:true},view:{type:'enum',default:'list',values:['list','grid','compact']}},
  {oldBadge:'badge'});
var cases=[
 ['typed false',function(){return adapter.decode({badge:false},'typed-v2').values.badge;},false],
 ['typed integer',function(){return adapter.decode({count:3},'typed-v2').values.count;},3],
 ['typed numeric string',function(){return adapter.decode({count:'3'},'typed-v2').ok;},false],
 ['legacy false',function(){return adapter.decode('{"oldBadge":false}','legacy-json').values.oldBadge;},false],
 ['legacy missing',function(){return adapter.effective(adapter.decode('{}','legacy-json')).values.count;},2],
 ['explicit nullable',function(){return adapter.effective(adapter.decode({label:null},'typed-v2')).values.label;},null],
 ['missing versus null',function(){return adapter.effective(adapter.decode({},'typed-v2')).values.label;},'current'],
 ['unknown enum',function(){return adapter.decode({view:'unknown'},'typed-v2').ok;},false],
 ['renamed explicit false',function(){return adapter.migrate(adapter.decode('{"oldBadge":false}','legacy-json'),2).values.badge;},false],
 ['renamed old default',function(){return adapter.migrate(adapter.decode('{}','legacy-json'),2).values.badge;},true],
 ['downgrade new enum rejected',function(){return adapter.migrate(adapter.decode({view:'compact'},'typed-v2'),1).ok;},false],
 ['unknown protected key',function(){return adapter.decode({permissions:true},'typed-v2').ok;},false],
 ['duplicate decoded key',function(){return adapter.decode('{"label":"one","labe\\u006c":"two"}','legacy-json').ok;},false],
 ['roundtrip false',function(){var v=adapter.decode({badge:false,view:'grid'},'typed-v2');return adapter.migrate(adapter.decode(adapter.encodeLegacy(v).text,'legacy-json'),2).values.badge;},false]
 ];
var result=cases.map(function(c){var actual;try{actual=c[1]();return {name:c[0],pass:actual===c[2],actual:actual,expected:c[2]};}catch(e){return {name:c[0],pass:false,error:String(e)};}});
return JSON.stringify(result);
}())
