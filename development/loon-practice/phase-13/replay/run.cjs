'use strict';
// Explicit user-owned HARs; reads only known public-display families and returns counts, never logs bodies/IDs.
const fs=require('node:fs'), assert=require('node:assert/strict'),{equal}=require('node:util');
const {it,game}=require('./adapters.cjs'), {editList,at,scanJSON,nodeAt}=require('../data/data-policy.cjs');
const {runLocal,MAX_BODY}=require('../base/exchange.cjs');
function content(src,key='content'){
 const d=src?.[key];if(!d||typeof d.text!=='string'||d.text.length>2*MAX_BODY)return null;
 if(d.encoding==null)return {body:d.text,mime:d.mimeType};
 if(d.encoding!=='base64'||!/^[A-Za-z0-9+/]*={0,2}$/.test(d.text))return null;
 try{
  const bytes=Buffer.from(d.text,'base64');if(bytes.toString('base64')!==d.text)return null;
  return {body:new TextDecoder('utf8',{fatal:true}).decode(bytes),mime:d.mimeType};
 }catch{return null;}
}
const parse=x=>{try{return JSON.parse(x)}catch{return null}};
const stats=()=>({received:0,original:0,captured:0,rejected:0,checks:0,changedResponses:0,removed:0,retainedRows:0,unchangedLexemes:0,idempotenceChecks:0,exactOffChecks:0});
const parts=(body,path)=>nodeAt(scanJSON(body),path).entries.map(r=>body.slice(r.start,r.end));
function exercise(filenames,observeOriginal){
 if(observeOriginal!==undefined&&typeof observeOriginal!=='function')throw Error('observer contract');
 if(!Array.isArray(filenames)||!filenames.length||filenames.length>10)throw Error('provide selected archives');
 const out={archives:filenames.length,allExchanges:0,it:stats(),gamersky:stats()};
 for(const file of filenames){
  if(fs.statSync(file).size>30*1024*1024)throw Error('archive exceeds budget');
  const entries=JSON.parse(fs.readFileSync(file,'utf8')).log.entries;
  if(!Array.isArray(entries)||entries.length>3000)throw Error('archive shape');
  for(const e of entries){
   out.allExchanges++;const url=e.request?.url,method=e.request?.method;
   if(typeof url!=='string'||e.response?.status!==200)continue;
   const a=it.acceptRoute(url)&&method===it.method?it:game.acceptRoute(url)&&method===game.method?game:null;
   if(!a)continue;
   if(a===game){
    const r=content(e.request?._loonOriginal,'postData')??content(e.request,'postData');
    const meta=parse(r?.body);
    if(!/^\d+_头条列表$/.test(meta?.listName??''))continue;
   }
   const c=out[a.key];c.received++;
   const direct=content(e.response._loonOriginal),raw=direct??content(e.response);
   if(!raw){c.rejected++;continue;}
   const doc=parse(raw.body), rows=at(doc,a.items);
   if(!Array.isArray(rows)||doc?.commentSetting){c.rejected++;continue;}
   c[direct?'original':'captured']++;
   const x={body:raw.body,url,phase:'response',method,status:200,mediaType:raw.mime??e.response.content?.mimeType,writer:'sole-verified'}; // sole synthetic lab writer, not installed Loon config
   const on={enabled:true,method:a.method,acceptRoute:a.acceptRoute};
   const off={...on,enabled:false},apply=text=>editList(text,a.items,a.isPromo);
   const automatic=runLocal(x,on,apply),before=parts(raw.body,a.items);
   // Separately expressed predicate oracle plus row-byte assertion; never run a production rule.
   const drop=i=>{
    const row=rows[i];
    if(a===game)return row?.adCategory==='xinXiLiuHengFuAd' && row?.type==='hengFu';
    const tags=row?.feedContent?.smallTags;
    if(row?.feedType!==10000 || !Array.isArray(tags) || !tags.every(x=>typeof x?.text==='string'))return false;
    const labels=new Set(tags.map(x=>x.text));
    return labels.has('广告') && !labels.has('置顶') && !labels.has('推荐');
   };
   const keep=Array.from(rows.keys()).filter(i=>!drop(i));
   const expected=keep.length?keep:rows.map((_,i)=>i);
   assert.deepEqual(parts(automatic.body,a.items),expected.map(i=>before[i]));
   assert.equal(automatic.removed??0,rows.length-expected.length);
   if(automatic.changed){
    // Same source range and literal final fields outside the edited list.
    const k=nodeAt(scanJSON(raw.body),a.items), j=nodeAt(scanJSON(automatic.body),a.items);
    assert.equal(raw.body.slice(0,k.start),automatic.body.slice(0,j.start));
    assert.equal(raw.body.slice(k.end),automatic.body.slice(j.end));
    c.changedResponses++;
   }else assert.equal(automatic.body,raw.body);
   c.checks++;c.removed+=automatic.removed??0;c.retainedRows+=expected.length;c.unchangedLexemes+=expected.length;
   assert.equal(runLocal({...x,body:automatic.body},on,apply).body,automatic.body);c.idempotenceChecks++;
   assert.equal(runLocal(x,off,apply).body,raw.body);c.exactOffChecks++;
   if(direct&&observeOriginal)observeOriginal(a.key,{exchange:x,on,off,apply,expected:automatic.body,removed:automatic.removed??0});
  }
 }
 return out;
}
if(require.main===module)try{console.log(JSON.stringify(exercise(process.argv.slice(2)),null,2));}catch{process.exitCode=1;console.error('offline replay validation failed; payload deliberately withheld');}
module.exports={exercise};
