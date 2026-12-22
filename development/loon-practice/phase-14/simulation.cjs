'use strict';
// Synthetic callbacks from this test only, never imported from any config.
const copy=x=>JSON.parse(JSON.stringify(x));
function runToy({request=[],response=[]},incoming){
 const trace=[];let doc=copy(incoming);
 const mock=[...request,...response.filter(x=>x.kind==='response-mock')].find(x=>x.kind==='terminal'||x.kind==='response-mock');
 if(mock)return {trace:[mock.id,'no-upstream'],document:copy(mock.value)};
 for(const spec of response.filter(x=>x.kind==='header'))trace.push(spec.id);
 const body=response.filter(x=>x.kind==='body');
 if(body.length){
  for(const spec of body){try{doc=spec.onlyToy(copy(doc));trace.push(spec.id);}catch{trace.push('toy-error-preserved');break;}}
  if(response.some(x=>x.kind==='script'))trace.push('script-suppressed');
 }else{
  const script=response.find(x=>x.kind==='script');if(script){try{doc=script.onlyToy(copy(doc));trace.push(script.id);}catch{trace.push('toy-error-preserved');}}
 }
 return {trace,document:doc};
}
module.exports={runToy};
