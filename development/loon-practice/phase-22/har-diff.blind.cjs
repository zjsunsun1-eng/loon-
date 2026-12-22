'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const mod=require(resolve(process.argv[2]));
const compare=mod.compareHarResponses;
const REPORT=[];
const SECRET='REPLAY_BODY_MARKER_NEVER_EMIT_abc82',QUERY='REPLAY_QUERY_MARKER_873';
const b64=s=>Buffer.from(s,'utf8').toString('base64');
const route=(id,slug,method='GET',enabled=true)=>({routes:[{id,host:'demo.test',path:'/lab/'+slug,method,kind:'script',enabled}],expected:id});
const oldRoute=route('old-check','feed-v1'),newRoute=route('new-check','feed-v2','POST');
const labels={old:{route:'feed-v1',version:'1.0'},new:{route:'feed-v2',version:'2.0'}};
const opts={old:{routeOptions:oldRoute,meta:labels.old},new:{routeOptions:newRoute,meta:labels.new}};
const badSchemes=['http://demo.test/lab/feed-v1','https://foreign.test/lab/feed-v1','https://actor:pass@demo.test/lab/feed-v1','https://demo.test:443/lab/feed-v1','https://demo.test/lab/%66eed-v1','https://demo.test/lab/feed-v1#frag'];
const text=entries=>JSON.stringify({log:{entries}});
function entry({path='feed-v1',method='GET',body='{}',status=200,mime='application/json',encoding,url}={}){
 const content={text:body,mimeType:mime};if(encoding!==undefined)content.encoding=encoding;
 return {request:{method,url:url??'https://demo.test/lab/'+path+'?label='+QUERY,headers:[{name:'X-Lab',value:SECRET}],postData:{text:SECRET}},
  response:{status,content,headers:[{name:'X-Lab',value:SECRET}]},comment:SECRET};
}
const examine=(oldEntries,newEntries,options=opts)=>compare(text(oldEntries),text(newEntries),options);
const old=e=>entry(e),fresh=e=>entry({path:'feed-v2',method:'POST',...e});
const d=(kind,path,before,after)=>({kind,path,before,after});
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
function assertPrivate(out){const s=JSON.stringify(out);for(const marker of [SECRET,QUERY,'actor:pass'])assert(!s.includes(marker),s);}
function fail(out){assert.equal(out.ok,false,JSON.stringify(out));assert.deepEqual(Object.keys(out).sort(),['ok','reason']);assertPrivate(out);}
function okay(out,n,m,changes){
 assert.equal(out.ok,true,out.reason);assert.equal(out.oldCount,n);assert.equal(out.newCount,m);
 assert(Array.isArray(out.changes));assert(Array.isArray(out.hypotheses));assert(out.route&&Object.hasOwn(out.route,'old')&&Object.hasOwn(out.route,'new'));
 assert.deepEqual([out.route.old.id,out.route.old.observed,out.route.new.id,out.route.new.observed],['old-check',n,'new-check',m]);
 assert.equal(out.route.new.selected,m);assert.equal(out.route.new.conflicted,0);
 const sort=a=>[...a].sort((x,y)=>(x.path+':'+x.kind).localeCompare(y.path+':'+y.kind));
 assert.deepEqual(sort(out.changes),sort(changes));assertPrivate(out);
}
test('dual independent route/method version, utf8 + base64, and status-free foreign ignore',()=>{
 const before=[old({body:JSON.stringify({unchanged:SECRET,rate:12,legacy:{x:false}})}), old({body:b64(JSON.stringify({legacy:{x:true},rate:6,unchanged:'中文🙂'})),encoding:'base64',mime:'application/json; charset=utf-8'})];
 const after=[fresh({body:b64(JSON.stringify({unchanged:'普通🙂',rate:'12',extra:37})),encoding:'base64'}),fresh({body:JSON.stringify({unchanged:SECRET,rate:'6',extra:10})})];
 const unrelated=[entry({path:'unrelated',status:503,body:'not JSON'}),entry({path:'feed-v2',method:'GET',body:'wrong-method junk'}),entry({path:'feed-v1',method:'POST',body:'wrong-method junk'})];
 okay(examine([...before,...unrelated],[...after,...unrelated]),2,2,[
  d('added','/extra',null,['number']),
  d('removed','/legacy',['object'],null),
  d('types','/rate',['number'],['string']),
 ]);
});
test('strict raw URL and host scope excludes bodies from malformed-looking foreign entries',()=>{
 const discordant=badSchemes.map(url=>entry({url,body:'must not parse'}));
 okay(examine([...discordant,old({body:'{"safe":null}'})],[fresh({body:'{"safe":null}'})]),1,1,[]);
});
test('later malformed matching entry invalidates all earlier good bodies, either side',()=>{
 const goodOld=old({body:'{"safe":true}'}),goodNew=fresh({body:'{"safe":true}'});
 for(const tail of ['{"late":','', '[] yes','{"dupe":1,"dupe":2}','{"a":1,"\\u0061":2}']){
  fail(examine([goodOld,old({body:tail})],[goodNew]));
  fail(examine([goodOld],[goodNew,fresh({body:tail})]));
 }
 const missing=old();delete missing.response.content.text;
 fail(examine([goodOld,missing],[goodNew]));
});
test('HTTP status and declared JSON MIME must match on every in-scope response',()=>{
 for(const bad of [{status:201},{status:204},{status:302},{status:500},{status:'200'},{mime:'text/html'},{mime:'application/jsonx'},{mime:''}]){
  fail(examine([old({body:'{}'}),old(bad)],[fresh()]));
 }
});
test('base64 rejections are atomic: alphabet, padding, no fallback, and invalid UTF8',()=>{
 for(const bad of ['e30','e31=','e30=\n','---_','/w==','e30=AAAA']){
  fail(examine([old(),old({encoding:'base64',body:bad})],[fresh()]));
 }
 fail(examine([old({encoding:'binary',body:'{}'})],[fresh()]));
});
test('no matched body and rejected metadata expose no projected results',()=>{
 fail(examine([old()],[entry({path:'feed-v1',method:'GET'})]));
 fail(examine([entry({path:'not-feed',method:'GET'})],[fresh()]));
 fail(compare('{"log":{}}',text([fresh()]),opts));
 fail(compare('{"log":{"entries":[],"entries":'+JSON.stringify([old()])+'}}',text([fresh()]),opts));
 fail(examine([old()],[fresh()],{...opts,new:{...opts.new,meta:{route:'https://demo.test/?x='+QUERY,version:'1'}}}));
});
test('observations are not rule execution: disabled expected route remains eligible for schema evidence',()=>{
 const conf={...opts,old:{...opts.old,routeOptions:route('old-check','feed-v1','GET',false)}};
 const observed=examine([old({body:'{"rows":[{"k":"a"},{"m":0}]}'})],[fresh({body:'{"rows":[{"m":1},{"k":"b"}]}'})],conf);
 okay(observed,1,1,[]);assert.deepEqual(observed.route.old,{id:'old-check',observed:1,selected:0,conflicted:0});
});
test('response extraction supports ordinary primitive JSON and never reports body or request content',()=>{
 okay(examine([old({body:JSON.stringify(SECRET)})],[fresh({body:'null'})]),1,1,[d('types','',['string'],['null'])]);
 const max='{}'+' '.repeat(65534);
 okay(examine([old({body:max})],[fresh({body:b64(max),encoding:'base64'})]),1,1,[]);
 fail(examine([old({body:max+' '})],[fresh()]));fail(examine([old()],[fresh({encoding:'base64',body:b64(max+' ')})]));
 okay(examine(Array.from({length:32},()=>old()),[fresh()]),32,1,[]);
 fail(examine(Array.from({length:33},()=>old()),[fresh()]));
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
