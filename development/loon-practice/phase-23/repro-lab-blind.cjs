'use strict';
const A=require('node:assert/strict');
const I=require(process.argv.at(-1));
const run=I.minimizeAndVerify??I;
const P='pass',F='fail',U='unknown', ordered=(v,a,b)=>v.includes(a)&&v.includes(b)&&v.indexOf(a)<v.indexOf(b);
function checkNone(r){A.notEqual(r.status,'verified-in-model');A.ok(r.fixture===undefined||Array.isArray(r.fixture)&&r.fixture.length===0)}
function verified(r,expected){A.equal(r.status,'verified-in-model');A.deepEqual(r.fixture.map(g=>JSON.stringify(g.orderedItems)).sort(),expected.map(v=>JSON.stringify(v)).sort());for(const g of r.fixture)A.equal(g.oneMinimal,true)}
let n=0,bad=[];
async function t(label,fn){n++;try{await fn()}catch(e){bad.push({label,message:e.message})}}
async function main(){
 await t('two independent disjoint ordered pairs, no single-rule causality',async()=>{const inOrder=['filler','alpha-route','delta-style','omega-clip','sigma-writer','extra'];let oracle=v=>ordered(v,'alpha-route','omega-clip')||ordered(v,'delta-style','sigma-writer')?F:P;const r=await run(inOrder,oracle);verified(r,[['alpha-route','omega-clip'],['delta-style','sigma-writer']]);for(const id of inOrder)A.equal(oracle([id]),P)});
 await t('ordered combination reversed is not reproduced',async()=>{const oracle=v=>ordered(v,'start-writer','end-reader')?F:P;const yes=await run(['start-writer','overlay','end-reader'],oracle);verified(yes,[['start-writer','end-reader']]);const no=await run(['end-reader','overlay','start-writer'],oracle);A.equal(no.status,'not-reproduced');checkNone(no)});
 await t('latent pair masked by full fixture must not be published',async()=>{const oracle=v=>ordered(v,'mark-ready','draw-paint')&&!v.includes('mask-shape')?F:P;A.equal(oracle(['mark-ready','draw-paint']),F);const no=await run(['mark-ready','draw-paint','mask-shape'],oracle);A.equal(no.status,'not-reproduced');checkNone(no)});
 await t('third extra call is still insufficient to verify twice',async()=>{const oracle=v=>v.includes('one-display')?F:P;const r=await run(['filler','one-display'],oracle,{maxExtraCalls:3});checkNone(r);A.equal(r.status,'inconclusive');A.ok(r.extraCalls<=3)});
 await t('oracle changes after its first failing full run; no stale fixture',async()=>{let first=true;const r=await run(['a-visual','b-window'],v=>{if(first&&v.length===2){first=false;return F}return v.length===0?P:U});checkNone(r);A.equal(r.status,'inconclusive')});
 await t('three-way interaction retains eligible group and no individual label',async()=>{let core=['flag-stage','skin-entry','metro-reader'];const r=await run(['font-dummy', ...core,'end-dummy'],v=>core.every(k=>v.includes(k))?F:P);verified(r,[core]);A.ok(r.extraCalls>=6&&r.extraCalls<=48)});
 console.log(JSON.stringify({node:process.version,suite:'p23-independent-repro-integration',count:n,passed:n-bad.length,fail:bad}));if(bad.length)process.exitCode=1;
}
main().catch(e=>{process.stderr.write(String(e));process.exitCode=1});
