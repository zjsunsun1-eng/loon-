'use strict';
const {editList}=require('../phase-13/data/data-policy.cjs'),{performance}=require('node:perf_hooks'),assert=require('node:assert/strict');
const marker=r=>r?.tag==='promo'&&r?.kind==='banner'&&r?.protect===false;
const reference=raw=>{try{const x=JSON.parse(raw);if(!Array.isArray(x.items))return raw;const keep=x.items.filter(r=>!marker(r));if(!keep.length||keep.length===x.items.length)return raw;return JSON.stringify({...x,items:keep});}catch{return raw;}};
const stable=raw=>editList(raw,['items'],marker).body;
const quant=(x,p)=>x.slice().sort((a,b)=>a-b)[Math.ceil(x.length*p)-1];
function run(){
 const out=[];
 for(const n of [32,512,1600]){
  for(const scenario of ['positive','none','malformed']){
   const v=JSON.stringify({items:Array.from({length:n},(_,i)=>({tag:scenario==='positive'&&i%20===0?'promo':'ordinary',kind:'banner',protect:i%20!==0,text:'x'.repeat(75)})),marker:'keep'});
   const raw=scenario==='malformed'?v.slice(0,-1):v, sample={baseline:[],preserving:[]};
   assert.equal(stable(raw),reference(raw)); // this known canonical synthetic fixture, not arbitrary real JSON.
   for(let i=0;i<7;i++){stable(raw);reference(raw);}
   for(let i=0;i<30;i++){
    const order=i%2?['baseline','preserving']:['preserving','baseline'];
    for(const k of order){const start=performance.now();(k==='baseline'?reference:stable)(raw);sample[k].push(performance.now()-start);}
   }
   out.push({scenario,bytes:Buffer.byteLength(raw),warmSamples:30,byteEquivalentOnFixture:true,baselineP50ms:quant(sample.baseline,.5),baselineP95ms:quant(sample.baseline,.95),preservingP50ms:quant(sample.preserving,.5),preservingP95ms:quant(sample.preserving,.95)});
  }
 }
 console.log(JSON.stringify({node:process.version,scope:'warm synthetic; no memory peak, cold process, real Loon or device measurement',results:out},null,2));
}
run();
