'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {ROUTE,select,handle}=require('./prototype.cjs');
const promo='{"kind":"lab-promo","placement":"synthetic-feed","pinned":false}';
const news='{ "title":"新闻", "id":900719925474099311112, "unknown":"\u0041" }';
const pinned='{"kind":"lab-promo","placement":"synthetic-feed","pinned":true}';
const missing='{"kind":"lab-promo","placement":"synthetic-feed"}';
const construct=cards=>'{"cards":['+cards.join(',')+'], "cursor":1e+09}';
const row=(url,text)=>({request:{url,method:'GET'},response:{status:200,content:{mimeType:'application/json',text}}});
const baseline=construct([news,promo,pinned,missing]);
const exchange=select({log:{entries:[row(ROUTE,baseline)]}})[0];
test('only the intended exchange matches owned fixture',()=>{
 const near=row(ROUTE+'/',baseline), post=row(ROUTE,baseline);
 post.request.method='POST';
 const encoded=row(ROUTE,baseline);encoded.response.content.encoding='base64';
 const misleading=row('https://display.example.invalid/lab/feed',baseline);
 assert.deepEqual(select({log:{entries:[near,post,encoded,misleading,row(ROUTE,baseline)]}}),[exchange]);
});
test('owned fixture edit preserves three other lexemes and outer cursor',()=>{
 const r=handle(exchange,true);assert.equal(r.removed,1);assert.equal(r.body,construct([news,pinned,missing]));
 assert.equal(handle({...exchange,body:r.body},true).body,r.body);
});
test('candidate does not edit hidden default, disabled or wrong-stage input',()=>{
 for(const opt of [false,undefined,'true'])assert.equal(handle(exchange,opt).body,baseline);
 assert.equal(handle({...exchange,phase:'request'},true).body,baseline);
 assert.equal(handle({...exchange,writer:'unknown'},true).body,baseline);
});
test('cannot empty a page and does not replace corrupt input',()=>{
 for(const body of [construct([promo]), '{"cards":', '{"cards":[],"cards":[1]}']){
  const r=handle({...exchange,body},true);assert.equal(r.body,body);assert.equal(r.changed,false);
 }
});
