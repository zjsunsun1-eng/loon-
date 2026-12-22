'use strict';
const t=require('node:test'),a=require('node:assert/strict'),{runToy}=require('./simulation.cjs');
const incoming={items:[{k:'hot'},{k:'promo'},{k:'article'}],page:2};
const r={id:'rewrite',kind:'body',onlyToy:x=>({...x,items:x.items.filter(i=>i.k!=='hot')})};
const s={id:'script',kind:'script',onlyToy:x=>({...x,items:x.items.filter(i=>i.k!=='promo')})};
t('historical Weibo pattern reproduced only in toy model: second writer does not execute',()=>{
 const v=runToy({response:[r,s]},incoming);a.deepEqual(v.trace,['rewrite','script-suppressed']);a.deepEqual(v.document.items.map(x=>x.k),['promo','article']);a.equal(v.document.page,2);a.equal(incoming.items.length,3);
});
t('two scripts: swapping supplied order changes the first output',()=>{
 const other={...s,id:'other',onlyToy:x=>({...x,marker:'second'})};
 a.equal(runToy({response:[s,other]},incoming).document.marker,undefined);
 a.equal(runToy({response:[other,s]},incoming).document.marker,'second');
});
t('body order and non-idempotent repeated delete-by-position',()=>{
 const A={id:'length',kind:'body',onlyToy:x=>({...x,observed:x.items.length})};
 a.equal(runToy({response:[A,r]},incoming).document.observed,3);
 a.equal(runToy({response:[r,A]},incoming).document.observed,2);
 const bad={id:'slice',kind:'body',onlyToy:x=>({...x,items:x.items.slice(1)})};
 a.equal(runToy({response:[bad,bad]},incoming).document.items.length,1);
});
t('headers alone do not suppress body script; response mock has no upstream',()=>{
 a.deepEqual(runToy({response:[{id:'header',kind:'header'},s]},incoming).trace,['header','script']);
 a.deepEqual(runToy({response:[{id:'mock',kind:'response-mock',value:{local:true}},s]},incoming).trace,['mock','no-upstream']);
});
t('Hupu empty default tab negative is a toy renderer, not a diagnosis',()=>{
 const display={tabs:[{key:'all'},{key:'latest'}],default:'latest',items:[1]};
 const render=x=>x.tabs.some(t=>t.key===x.default)?'known-tab':'unavailable';
 const old={id:'unsafe-empty',kind:'body',onlyToy:x=>({...x,tabs:[]})};
 a.equal(render(runToy({response:[old]},display).document),'unavailable');
 a.equal(render(runToy({},display).document),'known-tab');
});
t('toy callbacks failing mid-change preserve pre-step data, then halt in our harness only',()=>{
 const bad={id:'bad',kind:'body',onlyToy:x=>{x.items=[];throw Error('bad json');}};
 const x=runToy({response:[bad,r]},incoming);a.deepEqual(x.document,incoming);a.deepEqual(x.trace,['toy-error-preserved']);
});
