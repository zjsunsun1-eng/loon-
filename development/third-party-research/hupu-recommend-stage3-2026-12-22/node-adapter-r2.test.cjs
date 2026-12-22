const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const src=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):globalThis.inlineSource;
const fixture=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):globalThis.inlineFixture;
const groups=JSON.parse(vm.runInNewContext(src+fixture));assert.equal(groups.length,12);console.log('Node '+process.version+' core '+groups.length+'/12',groups);
for (const [arg,mode] of [['{recommend_lab_r2:true}','edit'],['{recommend_probe_r2:true,recommend_lab_r2:true}','probe'],['{}','off']]) {
 const callback=[], logs=[], ctx=vm.createContext({$done:x=>callback.push(x),console:{log:x=>logs.push(x)}});
 const body='{"result":{"ad_page_id":"bbs.recommend","data":[{"id":1}],"ad_flow":[{"ad_type":"2000032","is_ad":1,"position":"32"}]}}';
 vm.runInContext('$argument='+arg+';$request={method:"GET",url:"https://bbs.mobileapi.hupu.com/3/8.9.0/bbsallapi/recommend/v2/getRecommendList"};$response={status:200,headers:{"Content-Type":"application/json","Content-Encoding":"gzip"},body:Uint8Array.from(Array.from('+JSON.stringify(body)+',x=>x.charCodeAt(0)))};',ctx);
 vm.runInContext(src,ctx);assert.equal(callback.length,1);assert.deepEqual(Object.keys(callback[0]),mode==='edit'?['body']:[]);assert.equal(logs.length,mode==='off'?0:1);
 if(mode==='edit')assert.match(logs[0],/^\[recommend-lab-r2\] changed=true inputBytes=\d+ outputBytes=\d+ elapsedMs=\d+$/);
 if(mode==='probe')assert.ok(logs[0].includes('"representation":"valid-json"'));
}
console.log('Node adapter: 3/3, exactly one $done each');
