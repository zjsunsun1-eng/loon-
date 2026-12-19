'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const fs=require('node:fs'),{resolve}=require('node:path'),vm=require('node:vm');
const M=require(resolve(process.argv[2]));
const x=require('./fixtures.json'),{one}=require('./replay.cjs');
const j=JSON.stringify, p=JSON.parse;
const normal=[x.news,x.rec], mix=[x.ad,...normal];
const detail=cards=>({data:{sections:[{cards,cursor:'q'},{title:'unrelated'}]},page:'next'});
test('full feed exact commercial card, leave editorial recommendations and weak matches',()=>{
 const neg=[...normal,{...x.ad,adMeta:{}},{...x.ad,adMeta:[]},{...x.ad,tracking:''},{...x.ad,tracking:9}];
 const full={data:{cards:[x.ad,...neg],cursor:'q',hasMore:true}};
 assert.deepEqual(p(M.transform(x.feed,j(full),x.flags)),{data:{...full.data,cards:neg}});
});
test('nonempty delta transformed; empty delta and its cursor remain untouched',()=>{
 const d={data:{delta:{cards:mix,cursor:'next'},sync:7}};
 assert.deepEqual(p(M.transform(x.feed,j(d),x.flags)),{data:{...d.data,delta:{cards:normal,cursor:'next'}}});
 const empty=' { "data":{"delta":{"cards":[],"cursor":"d"}} }\n';
 assert.equal(M.transform(x.feed,empty,x.flags),empty);
});
test('both feed branches stay distinct, do not overwrite full list with delta',()=>{
 const f={data:{cards:mix,delta:{cards:[],cursor:'d'},cursor:'f'}};
 assert.deepEqual(p(M.transform(x.feed,j(f),x.flags)),{data:{...f.data,cards:normal}});
});
for(const hideAds of [false,true])for(const compact of [false,true])test('detail options '+hideAds+':'+compact,()=>{
 const input=' '+j(detail(mix))+'\n',o={hideAds,compact};
 const out=M.transform(x.detail,input,o);
 assert.deepEqual(p(out),detail([...(hideAds?[]:[x.ad]),{...x.news,layout:compact?'compact':'hero'},x.rec]));
 if(!hideAds&&!compact)assert.equal(out,input);
 assert.equal(M.transform(x.detail,out,o),out);
});
test('compact affects only detail news hero, not unrelated structures',()=>{
 const feed=j({data:{cards:mix}});
 assert.equal(M.transform(x.feed,feed,{compact:true}),feed);
 const input={data:{sections:[null,{cards:'unknown'},{cards:[{...x.news,layout:'normal'},x.rec]},8],cards:[x.ad]}};
 assert.deepEqual(p(M.transform(x.detail,j(input),x.flags)),input);
});
test('strict scope: wrong host/HTTP/port/path/method and 304 leave bytes',()=>{
 const s=' '+j({data:{cards:mix}})+'\n';
 const urls=['http://feed.example.invalid/api/v4/feed','https://feed.example.invalid.alt/api/v4/feed','https://feed.example.invalid/api/v4/feed-extra','https://feed.example.invalid/api/v4/feed/','https://feed.example.invalid:444/api/v4/feed','https://feed.example.invalid/other?q=/api/v4/feed'];
 for(const req of [...urls.map(url=>({...x.feed,url})),{...x.feed,method:'POST'},{...x.feed,status:304},{...x.feed,status:500}])
  assert.equal(M.transform(req,s,x.flags),s);
});
test('lossless decimal tokens, escape sequences, non-target bytes and compact-only splice',()=>{
 const rest='{"kind":"news","layout":"hero","id":900719925474099312343294838279,"nav":"app://open/\\u0061","negative":-0,"exp":1.42e+400}';
 const prefix='{ "data":{"sections":[{"cards":',suffix=', "cursor":"next"}]},"sibling":9007199254740995191 }\n';
 const raw=prefix+'['+j(x.ad)+','+rest+']'+suffix;
 assert.equal(M.transform(x.detail,raw,x.flags),prefix+'['+rest.replace('"hero"','"compact"')+']'+suffix);
 assert.equal(M.transform(x.detail,raw,{compact:true}),raw.replace('"hero"','"compact"'));
});
test('duplicate keys (including escaped aliases), deep and invalid bodies fail open',()=>{
 const duplicate='{"data":{"cards":['+j(x.ad)+'],"c\\u0061rds":[]}}';
 const deep='{"data":{"cards":['+j(x.ad)+']},"deep":'+'['.repeat(132)+'0'+']'.repeat(132)+'}';
 for(const b of [duplicate,deep,'{"data":{"cards":[bad]}}','{"data":[]}','[]','null','{"data":{"cards":[1,]}}'])
  assert.equal(M.transform(x.feed,b,x.flags),b);
});
test('multiple synthetic execution faults and missing evidence are separated by response',()=>{
 const rounds=x.scenarios.map(c=>one(c,M));
 const out=M.diagnose(rounds.map(o=>o.event));
 assert.deepEqual(out.map(({id,result})=>[id,result]),x.scenarios.map(c=>[c.id,c.expected]));
 assert.equal(p(rounds[2].end).data.sections[0].cards[0].id,'ad');
 assert.equal(p(rounds[4].end).data.sections[0].cards[0].layout,'compact');
 assert.deepEqual(M.diagnose(rounds.map(o=>o.event).reverse()).reverse(),out);
 assert.ok(out.every(o=>typeof o.next==='string'&&o.next!==''));
});
test('local JS entry accepts Loon-shaped inputs, no option rewriting on failure',()=>{
 const code=fs.readFileSync(resolve(process.argv[2]),'utf8'), data=j(detail(mix));
 const go=arg=>{
  const output=[];
  vm.runInNewContext(code,{$request:{url:x.detail.url,method:'GET'},$response:{status:200,body:data},
    $argument:arg,$done:o=>output.push(j(o))},{timeout:1000});
  assert.equal(output.length,1);
  return p(output[0]);
 };
 assert.deepEqual(p(go(j(x.flags)).body),detail([{...x.news,layout:'compact'},x.rec]));
 assert.deepEqual(go('bad json'),{});
});
test('large local fixture: exact reduction, numeric text and cursor; timings informational only',()=>{
 const n=10000, samples=[];
 const card='{"id":9223372036854775807,"kind":"news","nav":"app://x"}';
 const raw='{"data":{"cards":['+Array.from({length:n},(_,i)=>i%10===0?j(x.ad):card).join(',')+'],"cursor":"L"}}';
 for(let i=0;i<3;i++){const t=performance.now();const out=M.transform(x.feed,raw,{hideAds:true});samples.push(performance.now()-t);
  assert.equal(p(out).data.cards.length,9000);assert.equal(p(out).data.cursor,'L');
  assert.equal((out.match(/9223372036854775807/g)||[]).length,9000);}
 console.log('Performance lab only: '+Buffer.byteLength(raw)+' bytes '+n+' cards; ms '+samples.map(v=>v.toFixed(1)).join('/'));
});
