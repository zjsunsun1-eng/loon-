(function(){
 var C=Correlation,done=[];
 function check(name,fn){try{if(!fn())throw Error('mismatch');done.push({name:name,pass:true});}catch(e){done.push({name:name,pass:false,error:String(e)});}}
 function lab(cap,ttl){var raw=null,t=0,denied=false;
 var store={read:function(){return raw;},write:function(x){if(denied)return false;raw=x;return true;}};
 function open(init){return C.create({store:store,now:function(){return t;},capacity:cap,ttlMs:ttl,initialize:init});}
 return {c:open(true),open:open,time:function(n){t=n;},deny:function(x){denied=x;},raw:function(){return raw;},corrupt:function(x){raw=x;}};}
 check('out of order across same scope',function(){var x=lab(4,20); x.c.put('page','r1',0,24);x.c.put('page','r2',0,9);return x.c.take('page','r2',0).value===9&&x.c.take('page','r1',0).value===24;});
 check('scope and generation independent',function(){var x=lab(5,20);x.c.put('a','r',1,1);x.c.put('b','r',1,2);x.c.put('a','r',2,3);return x.c.take('a','r',2).value===3&&x.c.take('b','r',1).value===2&&x.c.take('a','r',1).value===1;});
 check('zero value is not missing',function(){var x=lab(2,20);return x.c.put('s','r',0,0).ok&&x.c.take('s','r',0).value===0;});
 check('single use tombstone and exact expiry',function(){var x=lab(1,10);x.c.put('s','r',0,20);x.c.take('s','r',0);x.time(9);var b=x.c.put('s','r',0,40);x.time(10);return !b.ok&&x.c.put('s','r',0,40).ok;});
 check('persisted snapshot reopened',function(){var x=lab(1,20);x.c.put('s','r',0,20);return x.open(false).take('s','r',0).value===20&&!x.open(false).take('s','r',0).found;});
 check('failed consumption cannot yield value',function(){var x=lab(2,20);x.c.put('s','r',0,20);var old=x.raw();x.deny(true);var y=x.c.take('s','r',0);x.deny(false);return !y.ok&&x.raw()===old&&x.c.take('s','r',0).value===20;});
 check('clock rollback rejected after persisted sweep',function(){var x=lab(2,20);x.time(10);x.c.sweep();x.time(9);return !x.open(false).put('s','r',0,2).ok;});
 check('corrupt store and explicit cold start',function(){var x=lab(2,20);if(x.open(false).take('s','r',0).ok)return false;x.corrupt('{');return !x.c.put('s','r',0,2).ok;});
 check('invalid inputs do not touch storage',function(){var x=lab(2,20);return !x.c.put('bad scope','r',0,2).ok&&!x.c.put('s','r',-1,2).ok&&!x.c.put('s','r',0,'2').ok&&x.raw()===null;});
 check('expire without application data',function(){var x=lab(2,10);x.c.put('s','r',0,2);x.time(10);return x.c.sweep().retained===0&&!x.c.take('s','r',0).found;});
 return JSON.stringify(done);
}())
