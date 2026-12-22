'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync('gamersky.js','utf8');
if(crypto.createHash('sha256').update(raw).digest('hex')!=="06136ebb90a40b3a15d3d16eff210219169fa41b5d32fe9241d21524dd22c10f")throw Error('unexpected baseline');
const oldUrl="    const url = $request.url || '';";
if(raw.split(oldUrl).length!==2)throw Error('frozen entry missing');
// Match exactly the two existing declarations, before reading the body. No new routes or filters.
const gate=`    const url = $request.url || '';
    const status=$response.status??$response.statusCode;
    if(typeof url!=="string" || (status!==200&&status!=="200"))return $done({});
    if(!/^https?:\\/\\/router[0-9]*\\.gamersky\\.com\\/@\\/(?:lists\\/getListElements|postPage\\/index)\\//i.test(url))return $done({});`;
const cand=raw.replace(oldUrl,gate);
const base=new vm.Script(raw),next=new vm.Script(cand);
const L='https://router2.gamersky.com/@/lists/getListElements/';
const P='https://router.gamersky.com/@/postPage/index/';
const listKeys=['related','hot','ads'], postKeys=['gamecard','banner','buy','collection','qq'];
const args=(keys,k)=>Object.fromEntries(keys.map((v,i)=>[v,Boolean(k&(1<<i))]));
function run(script,{url,body,req,status=200}, opts){
 let res,calls=0;
 script.runInNewContext({$request:{url,body:req},$response:{status,body},$argument:opts,$done(x){calls++;res=x.body??body;}},{timeout:2500});
 assert.equal(calls,1);return res;
}
function typed(body){
 return JSON.parse(body);
}
function family(url){
 if (typeof url!=='string')return null;
 const m=/^https?:\/\/router[0-9]*\.gamersky\.com\/@\/(lists\/getListElements|postPage\/index)\//i.exec(url);
 return m?(m[1].toLowerCase().startsWith('lists')?'list':'post'):null;
}
function sha256(s){return crypto.createHash('sha256').update(s).digest('hex');}
module.exports={base,next,L,P,listKeys,postKeys,args,run,family,typed,sha256,stableSha:sha256(raw),cand};
