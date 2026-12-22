(function(){
 var R=RepairCandidate,out=[];
 function check(n,fn){try{out.push({name:n,pass:!!fn()});}catch(e){out.push({name:n,pass:false,error:String(e)});}}
 var scope={route:'demo-feed',version:'v2',businessTag:'display-ad-evidence'};
 function promo(id){return {uid:id,role:'promotion',slot:'sponsored',extra:{x:3}};}
 function normal(id){return {uid:id,role:'ordinary',slot:'sponsored',extra:{x:8}};}
 function near(id){return {uid:id,role:'promotion',slot:'normal',extra:{x:'ad'}};}
 var c={path:['content','cards'],idKey:'uid',markers:[{key:'role',value:'promotion'},{key:'slot',value:'sponsored'}]};
 function request(candidates,samples){return {route:scope.route,version:scope.version,businessTag:scope.businessTag,candidates:candidates,samples:samples};}
 function train(){return [{body:{content:{cards:[promo('a'),normal('b'),near('c')]},paging:{cursor:1}},promos:['a'],normals:['b','c']}];}
 var good=R.learn(request([c],train()));
 check('one evidence-confirmed minimal plan',function(){return good.ok&&good.counts.promos===1&&good.counts.normals===2&&good.plan.path.join('/')==='content/cards';});
 check('novel IDs generalize with normal identity preserved',function(){var n=normal('fresh-n'),d=near('fresh-d'),x={content:{cards:[n,promo('fresh-p'),d],footer:{visible:true}},paging:{cursor:3}};var r=R.apply(good.plan,x,scope);return r.changed&&r.removed===1&&r.body.content.cards[0]===n&&r.body.content.cards[1]===d&&r.body.content.footer===x.content.footer&&r.body.paging===x.paging&&x.content.cards.length===3;});
 check('no-op exact root reference',function(){var x={content:{cards:[normal('m'),near('z')]}};var r=R.apply(good.plan,x,scope);return !r.changed&&r.body===x;});
 check('wrong version and route blocked',function(){var x={content:{cards:[promo('x')]}};return R.apply(good.plan,x,{route:'other',version:'v2',businessTag:scope.businessTag}).body===x&&R.apply(good.plan,x,{route:scope.route,version:'v3',businessTag:scope.businessTag}).body===x;});
 check('ambiguity yields no plan',function(){return !R.learn(request([c,c],train())).ok;});
 check('path migration only with observed labeled training',function(){var a={path:['old','cards'],idKey:c.idKey,markers:c.markers};return R.learn(request([a,c],train())).ok===true&&!R.learn(request([a],train())).ok;});
 check('unknown match requires independent label',function(){var a=train();a[0].body.content.cards.push(promo('x'));return !R.learn(request([c],a)).ok;});
 check('normal false positive rejects candidate',function(){var a=train();a[0].normals.push('a');return !R.learn(request([c],a)).ok;});
 check('need normal protection example',function(){var a=train();a[0].normals=[];return !R.learn(request([c],a)).ok;});
 check('duplicate ID fails original identity',function(){var x={content:{cards:[promo('same'),normal('same')]}};return R.apply(good.plan,x,scope).body===x;});
 check('missing ID fails original identity',function(){var x={content:{cards:[promo('a'),{role:'ordinary'}]}};return R.apply(good.plan,x,scope).body===x;});
 check('unknown nested field retained as original reference',function(){var n={uid:'a',role:'promotion',slot:7,payload:{newType:[1,2]}};var x={content:{cards:[promo('b'),n]}};var y=R.apply(good.plan,x,scope);return y.changed&&y.body.content.cards[0]===n;});
 check('forged plan refused',function(){var x={content:{cards:[promo('a')]}};var p=JSON.parse(JSON.stringify(good.plan));return R.apply(p,x,scope).body===x;});
 check('idempotent candidate',function(){var x={content:{cards:[promo('a'),normal('b')]}};var y=R.apply(good.plan,x,scope);return y.changed&&R.apply(good.plan,y.body,scope).body===y.body;});
 return JSON.stringify(out);
}())
