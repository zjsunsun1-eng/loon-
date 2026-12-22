'use strict';
const test=require('node:test'), a=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const {transform}=require('./live-display.js');
const url='https://dingshi2.qiumibao.com/livetext/data/cache/livetext/1/2/page_3/4.json';
const meta={url,method:'GET',status:200,type:'application/json'};
const enabled={live_enabled:true,live_ai:true};
const normal='{"id":9007199254740993134,"item":"\\u0041","n":1.2000}';
const ai='{"live_id":"7","text_url":"https://m.zhibo8.com/appurl/?type=ai_workshop_game&game_id=42"}';
const fan='{"live_pid":-9,"user_chn":"直播","text_url":"https://m.zhibo8.com/appurl/?type=mini_program_type&path=%2Fpages%2Fcontact%2Fcontact%3Ftype%3Dsiyu"}';
const body='[ '+[normal,ai,fan].join(',')+' ]',after='[ '+[normal,fan].join(',')+' ]';
test('both gates required; off, individual switches and obsolete fan option do not touch bytes',()=>{
  for(const opts of [{},{live_ai:true},{live_enabled:true},{...enabled,live_fan:true},{live_enabled:1,live_ai:true}])a.equal(transform(meta,body,opts),body);
  a.equal(transform(meta,body,enabled),after);
});
test('keeps literal large IDs and fan-like display row',()=>a.equal(transform(meta,body,enabled),after));
test('reject neighboring host, kind, method or status',()=>{
 for(const m of [{url:url.replace('page','lit_page')},{url:url+'#x'},{url:url.replace('.qiumibao.com','.qiumibao.com.invalid')},{method:'POST'},{status:206}])
  a.equal(transform({...meta,...m},body,enabled),body);
});
test('query marker, literal encoding, duplicate keys and strict route inside row',()=>{
 for(const t of [ai.replace('type=ai_workshop_game','note=type=ai_workshop_game'),ai.replace('game_id=42','game_id=42&type=ai_workshop_game'),ai.replace('game_id=42','game_id=NaN'),ai.replace('m.zhibo8.com','m.zhibo8.com.invalid')]){
  const raw='['+normal+','+t+']';a.equal(transform(meta,raw,enabled),raw);
 }
});
test('protect content type, unknown encoding and malformed independent rows',()=>{
 for(const m of [{type:'text/html'},{type:undefined},{headers:{'Content-Encoding':'gzip'}},{headers:{'Content-Type':'application/json','content-type':'application/json'}}])a.equal(transform({...meta,...m},body,enabled),body);
 for(const raw of ['['+ai+']','[{"repeated":1,"repeated":2},'+ai+']',body.slice(0,-1)])a.equal(transform(meta,raw,enabled),raw);
});
test('unchanged second pass, no stale rollback after invalid response',()=>{
 a.equal(transform(meta,after,enabled),after);
 a.equal(transform(meta,'{',enabled),'{');
 a.equal(transform(meta,body,enabled),after);
});
test('Loon shim calls done once; portable sandbox has no Buffer, require or HTTP function',()=>{
 const js=fs.readFileSync(require.resolve('./live-display.js'),'utf8'), calls=[];
 const ctx=vm.createContext({url,body,__done:x=>calls.push(x)});
 vm.runInContext('$request={url,method:"GET"};$response={status:200,headers:{"Content-Type":"application/json"},body};$argument={live_enabled:true,live_ai:true};$done=__done;',ctx);
 vm.runInContext(js,ctx);
 a.equal(calls.length,1);a.equal(calls[0].body,after);
});
