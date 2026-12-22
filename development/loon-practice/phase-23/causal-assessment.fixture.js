(function(){
 var C=CausalAssessment,out=[];
 function test(n,fn){try{out.push({name:n,pass:!!fn()});}catch(e){out.push({name:n,pass:false,error:String(e)});}}
 function trial(f,context){return {context:context||'fixture-one',changed:[f],baseline:'pass',variant:'fail',reversal:'pass'};}
 function exp(f,k,controls){return {factor:f,kind:k,controls:controls||[trial(f),trial(f)]};}
 function assess(scope,observations,experiments){return C.assess({scope:scope,observations:observations,experiments:experiments});}
 test('missing captured request is signal not client cause',function(){var x=assess('historical-archive',[{stage:'trigger',state:'not-observed'}],[]);return x.status==='correlated'&&x.signals[0]==='request-not-observed'&&!x.causal.length;});
 test('unknown evidence remains unknown',function(){var x=assess('synthetic-lab',[{stage:'trigger',state:'unknown'}],[]);return x.ok&&x.status==='unknown';});
 test('reverse-controlled synthetic factor',function(){var x=assess('synthetic-lab',[],[exp('rule-a','rule')]);return x.status==='verified-in-model'&&x.causal.length===1&&x.causal[0].factor==='rule-a';});
 test('archive favorable A/B does not claim cause',function(){var x=assess('historical-archive',[],[exp('rule-a','rule')]);return x.ok&&!x.causal.length&&x.uncertain[0].reason==='historical-only';});
 test('mismatched context holds',function(){var x=assess('synthetic-lab',[],[exp('rule-a','rule',[trial('rule-a'),trial('rule-a','fixture-two')])]);return !x.causal.length&&x.uncertain[0].reason==='confounded';});
 test('multiple changes are not isolated',function(){var t=trial('rule-a');t.changed.push('rule-b');var x=assess('synthetic-lab',[],[exp('rule-a','rule',[trial('rule-a'),t])]);return !x.causal.length&&x.uncertain[0].reason==='confounded';});
 test('unknown reversal cannot verify',function(){var t=trial('rule-a');t.reversal='unknown';var x=assess('synthetic-lab',[],[exp('rule-a','rule',[trial('rule-a'),t])]);return !x.causal.length&&x.uncertain[0].reason==='inconclusive-results';});
 test('duplicate factor cannot certify either record',function(){var x=assess('synthetic-lab',[],[exp('a','rule'),exp('a','network')]);return !x.causal.length&&x.uncertain.length===1;});
 test('independent model factors named separately',function(){var x=assess('synthetic-lab',[],[exp('a','rule'),exp('b','script')]);return x.causal.length===2;});
 test('contradictory observations not joined as proof',function(){var x=assess('synthetic-lab',[{stage:'schema',state:'drift'},{stage:'schema',state:'same'}],[]);return !x.ok&&x.status==='unknown';});
 test('extra raw field no logging',function(){var x=assess('synthetic-lab',[{stage:'response',state:'ok',raw:'not-real-secret'}],[]);return !x.ok&&JSON.stringify(x).indexOf('not-real-secret')<0;});
 test('only one repeat below threshold',function(){var x=assess('synthetic-lab',[],[exp('a','combination',[trial('a')])]);return !x.causal.length&&x.uncertain[0].reason==='insufficient-controls';});
 return JSON.stringify(out);
}())
