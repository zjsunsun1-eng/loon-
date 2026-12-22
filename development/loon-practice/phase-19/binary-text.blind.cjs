'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const file=resolve(process.argv[2]);
const mod=require(file);
const C=mod.BinaryText??mod;
const max=1024*1024;
const S=(...x)=>Uint8Array.from(x);
const same=(a,b)=>assert.deepEqual(Buffer.from(a),Buffer.from(b));
const cases=[];
function c(name,f){try{f();cases.push({name,pass:true});}catch(e){cases.push({name,pass:false,error:e.stack});}}
c('base64 all 256 values, fixed 0/1/2/3-tail cohorts, and empty',()=>{
 const all=Buffer.from(Array.from({length:256},(_,i)=>i));
 for(const x of [all,all.subarray(1),all.subarray(2),all.subarray(3),Buffer.alloc(0),Buffer.from([255]),Buffer.from([255,255]),Buffer.from([255,255,255])]){
  const expected=x.toString('base64');
  assert.equal(C.encodeBase64(x),expected);same(C.decodeBase64(expected),x);
 }
});
c('base64 rejects invalid padding, pad bits, omitted padding and alternate alphabets',()=>{
 for(const x of ['A','AQ','AQ=','AR==','//9=','A===','AAAA=','A=AA','AA=A','AAAA====','ABCD\\n','ABCD\n',' AA==','AA== ','AA==\u00a0','AA\u200b=','AA-_','YWJjZA','YWJjZA==AAAA','ＡＡ=='])assert.throws(()=>C.decodeBase64(x),x);
});
c('valid UTF-8 control, BOM, noncharacters, combining marks and every frame width',()=>{
 const x='\ufeff\0\u007f\u0080\u07ff\u0800\ud7ff\ue000\uffff\ud800\udc00\udbff\udfff e\u0301中🙂';
 const expected=Buffer.from(x,'utf8');
 same(C.encodeUTF8(x),expected);assert.equal(C.decodeUTF8(expected),x);
 assert.equal(C.decodeUTF8(S()),'');same(C.encodeUTF8(''),S());
});
c('invalid UTF-8 has no replacement or overlong normalization',()=>{
 for(const x of [[128],[192,128],[193,191],[194],[194,65],[224,159,128],[237,160,128],[239,191],[240,143,191,191],[244,144,128,128],[245,128,128,128],[248,128,128,128,128],[255],[97,240,159,153]])assert.throws(()=>C.decodeUTF8(S(...x)),x.join(','));
 for(const x of ['\ud800','\udfff','a\ud800b','\udc00\ud800','\ud800\ud800','\udfff\udfff'])assert.throws(()=>C.encodeUTF8(x));
});
c('own copies and nonzero views; untouched neighbors; ArrayBuffer permitted',()=>{
 const backing=S(0xff,65,66,0);const view=backing.subarray(1,3);
 assert.equal(C.decodeUTF8(view),'AB');assert.equal(C.encodeBase64(view),'QUI=');
 const copy=C.copyBytes(view);copy[0]=126;view[1]=67;
 same(copy,S(126,66));same(backing,S(255,65,67,0));
 const ab=S(65,0).buffer;same(C.copyBytes(ab),S(65,0));
 assert.equal(C.encodeBase64(ab),'QQA=');assert.equal(C.decodeUTF8(ab),'A\0');
});
c('wrong view/buffer brand and shared storage rejected',()=>{
 for(const x of [[],[65],new Uint16Array([65]),new DataView(S(65).buffer),{},null,new SharedArrayBuffer(4),new Uint8Array(new SharedArrayBuffer(4))]){
  for(const fn of ['copyBytes','encodeBase64','decodeUTF8'])assert.throws(()=>C[fn](x),fn);
 }
 for(const fn of ['decodeBase64','encodeUTF8'])for(const x of [null,42,['a'],new String('a')]) assert.throws(()=>C[fn](x),fn);
});
c('1 MiB exact decoded-byte and UTF-8 byte boundaries',()=>{
 const data=Buffer.alloc(max,65), overflow=Buffer.alloc(max+1,65);
 assert.equal(C.encodeBase64(data),data.toString('base64'));same(C.decodeBase64(data.toString('base64')),data);
 assert.throws(()=>C.decodeBase64(overflow.toString('base64')));assert.throws(()=>C.encodeBase64(overflow));
 assert.equal(C.decodeUTF8(data).length,max);assert.throws(()=>C.decodeUTF8(overflow));
 const exact='🙂'.repeat(max/4);assert.equal(C.encodeUTF8(exact).length,max);assert.throws(()=>C.encodeUTF8(exact+'a'));
 same(C.copyBytes(data),data);assert.throws(()=>C.copyBytes(overflow));
});
c('standalone VM fallback independent of Buffer and TextEncoder globals',()=>{
 const context=vm.createContext({});
 vm.runInContext(readFileSync(file,'utf8'),context,{filename:file});
 const x=vm.runInContext("JSON.stringify([BinaryText.decodeUTF8(BinaryText.encodeUTF8('甲🙂')), BinaryText.encodeBase64(new Uint8Array([255,254,253]))])",context);
 assert.deepEqual(JSON.parse(x),['甲🙂','//79']);
});
console.log(JSON.stringify({node:process.version,cases},null,2));
if(cases.some(x=>!x.pass))process.exitCode=1;
