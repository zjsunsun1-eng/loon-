'use strict';
// Only explicitly supplied synthetic, synchronous oracle. Never toggles a real plugin.
const Reducer=require('./failure-reducer.js'),Causal=require('./causal-assessment.js');
function minimizeAndVerify(items,oracle,opt={}){
 const scope='synthetic-lab',context='synthetic-fixed',maxExtra=opt.maxExtraCalls===undefined?48:opt.maxExtraCalls;
 if(!Number.isSafeInteger(maxExtra)||maxExtra<0||maxExtra>48||typeof oracle!=='function')return {status:'inconclusive',reason:'invalid'};
 const reduced=Reducer.analyze(items,oracle,opt.reducerOptions);
 if(reduced.status!=='reduced')return {status:reduced.status,reason:reduced.reason,reduction:reduced};
 const experiments=[];let extraCalls=0;
 function call(xs){if(extraCalls>=maxExtra)return 'unknown';extraCalls++;try{const r=oracle(Object.freeze(xs.slice()));return ['pass','fail','unknown'].includes(r)?r:'unknown';}catch{return 'unknown';}}
 for(let i=0;i<reduced.combinations.length;i++){
  const combo=reduced.combinations[i],factor='group-'+(i+1),controls=[];
  for(let repeat=0;repeat<2;repeat++){
   const baseline=call([]),variant=call(combo.items),reversal=call([]);
   controls.push({context,changed:[factor],baseline,variant,reversal});
  }
  experiments.push({factor,kind:combo.items.length===1?'rule':'combination',controls});
 }
 const evidence=Causal.assess({scope,observations:[],experiments});
 const all=evidence.ok&&evidence.causal.length===reduced.combinations.length;
 return {status:all?'verified-in-model':'inconclusive',reason:all?'isolated-groups-only':'control-uncertain',
  reduction:reduced,evidence,extraCalls,fixture:all?reduced.combinations.map((x,i)=>({factor:'group-'+(i+1),orderedItems:x.items,oneMinimal:x.oneMinimal})):[]};
}
module.exports={minimizeAndVerify};
