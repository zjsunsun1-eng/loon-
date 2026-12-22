'use strict';
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process'),path=require('node:path');
const S=require('./system-lab.cjs'),preflight=require('./display-filter.cjs').preflight;
const promo=id=>({id,kind:'demo-promo',placement:'lab-paid',pinned:false,essential:false});
const normal=id=>({id,kind:'article',marker:'unchanged'});
const fixture=(text)=>({url:S.ROUTE,method:'GET',status:200,mediaType:'application/json',encoding:'identity',bytes:Buffer.from(text),writer:'sole-verified'});
const conf=(feed,side)=>({snapshot:JSON.stringify({version:2,remoteRevision:0,local:{'display.feed':feed,'display.side':side},remote:{}}),generation:1,expectedGeneration:1,manifestDigest:S.expectedManifestDigest(),bodyRewrite:false});
function jq(text,a,b){if(preflight(text).status!=='ok')return {status:'excluded'};const r=spawnSync('jq',['-c','--argjson','feed',JSON.stringify(a),'--argjson','side',JSON.stringify(b),'-f',path.join(__dirname,'system-filter.jq')],{input:text,encoding:'utf8',timeout:3000,maxBuffer:1024*1024});assert.equal(r.status,0,r.stderr);return {status:'compared',value:JSON.parse(r.stdout)}}
let comparisons=0,errors=0,excluded=0;const t=performance.now();
const cases=[];
for(let i=0;i<32;i++){
 const a=[normal(i),promo(i+100),{...promo(i+200),essential:true},null];
 const b=[{...promo(i+300),pinned:true},normal(i+400),promo(i+500),{kind:'demo-promo'},i];
 if(i%4===0)a.reverse();if(i%3===0)b.reverse();
 cases.push({cards:a,side:{cards:b},footer:{n:i,key:'unchanged'}});
}
cases.push({cards:[promo(1),normal(2)],side:{cards:[promo(3)]}},{cards:[promo(1),normal(2)],side:{}},{cards:[],side:{cards:[normal(3)]}});
for(const data of cases)for(const a of [false,true])for(const b of [false,true]){
 const raw=JSON.stringify(data),js=S.apply(fixture(raw),conf(a,b)),r=jq(raw,a,b);assert.equal(r.status,'compared');comparisons++;
 try{assert.deepEqual(JSON.parse(js.bytes.toString()),r.value)}catch(e){errors++;throw e}
}
for(const raw of ['{"cards":[{"id":9007199254740993}]}','{"cards":[{"n":1e400}]}','{"cards":[{"k":1,"k":2}]}','{','{"x":-0}']){assert.equal(jq(raw,true,true).status,'excluded');excluded++}
console.log(JSON.stringify({scope:'synthetic safe-integer subset; CLI typed preflight, no wire equivalence',comparisons,excluded,errors,elapsedMs:performance.now()-t,node:process.version,jq:spawnSync('jq',['--version'],{encoding:'utf8'}).stdout.trim()}));
