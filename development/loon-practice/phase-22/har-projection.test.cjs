'use strict';
const T=require('node:test'),A=require('node:assert/strict'),{diagnoseHar,LIMITS}=require('./har-projection.cjs');
const text=(...entries)=>JSON.stringify({log:{entries}});
function r(id,path='/lab/feed',method='GET',kind='script',enabled=true){return {id,host:'demo.test',path,method,kind,enabled};}
function e(path='/lab/feed',method='GET',status=200){return {request:{method,url:'https://demo.test'+path},response:{status}};}
function cfg(...routes){return {routes,expected:routes[0]?.id};}
T('expected absence, wrong method and independent normal routes',()=>{
 const report=diagnoseHar(text(e('/lab/feed','POST'),e('/lab/normal')),cfg(r('feed'),r('normal','/lab/normal')));
 A.deepEqual(report,{status:'ok',total:2,outOfScope:0,malformed:0,unmatched:1,expected:{id:'feed',observed:0,selected:0,conflicted:0},
  routes:[{id:'feed',matched:0,selected:0,conflicted:0},{id:'normal',matched:1,selected:1,conflicted:0}]});
});
T('conflict survives ordering changes; disabled route remains observed',()=>{
 const before=cfg(r('first'),r('rewrite','/lab/feed','GET','rewrite'),r('disabled','/lab/feed','GET','script',false));
 const a=diagnoseHar(text(e()),before),b=diagnoseHar(text(e()),{...before,routes:[...before.routes].reverse()});
 A.deepEqual(a.expected,{id:'first',observed:1,selected:0,conflicted:1});A.deepEqual(b.expected,a.expected);
 A.deepEqual(a.routes[2],{id:'disabled',matched:1,selected:0,conflicted:0});
 const fixed=cfg(r('first'),r('rewrite','/lab/feed','GET','rewrite',false));
 A.deepEqual(diagnoseHar(text(e()),fixed).expected,{id:'first',observed:1,selected:1,conflicted:0});
});
T('non-overlapping exact route segments keep innocent neighbor',()=>{
 const raw=text(e('/lab/feed'),e('/lab/feed-extra'),e('/lab/feed/'),e('/lab/feed%2f'),e('/lab/./feed'));
 A.deepEqual(diagnoseHar(raw,cfg(r('feed'))).expected,{id:'feed',observed:1,selected:1,conflicted:0});
 A.equal(diagnoseHar(raw,cfg(r('feed'))).outOfScope,3);
});
T('synthetic sensitive strings in unrelated HAR fields are unobservable',()=>{
 const c=cfg(r('feed')), plain=e();
 const raw={...plain,request:{...plain.request,url:'https://demo.test/lab/feed?synthetic-marker=never-echo',
 headers:[{name:'x-synthetic',value:'request-never-echo'}],cookies:[{name:'synthetic',value:'cookie-never-echo'}]},
 response:{status:200,content:{text:'response-never-echo'}}};
 A.deepEqual(diagnoseHar(text(raw),c),diagnoseHar(text(plain),c));
 A.doesNotMatch(JSON.stringify(diagnoseHar(text(raw),c)),/never-echo|demo\.test|\/lab\//);
});
T('userinfo, alternative authority, bad percent path, raw CRLF and fragments excluded',()=>{
 const urls=['https://any@demo.test/lab/feed','https://demo.test:443/lab/feed','https://demo.test.evil.test/lab/feed',
 'http://demo.test/lab/feed','https://demo.test/lab/%66eed','https://demo.test/lab/feed#x','https://demo.test/lab/feed?q=\nX'];
 const a=diagnoseHar(text(...urls.map(url=>({request:{method:'GET',url},response:{status:200}}))),cfg(r('feed')));
 A.equal(a.outOfScope,urls.length); A.equal(a.expected.observed,0);
});
T('bad request/response fields count malformed; status allowed endpoints remain matched',()=>{
 const rows=[null,{},e('/lab/feed','GET',99),e('/lab/feed','GET',600),e('/lab/feed','GET',200.5),
 e('/lab/feed','GET','200'),e('/lab/feed','GET',100),e('/lab/feed','GET',599),
 {request:{method:'GET',url:'x'.repeat(2049)},response:{status:200}}];
 const a=diagnoseHar(text(...rows),cfg(r('feed')));
 A.equal(a.malformed,7);A.equal(a.expected.observed,2);
});
T('invalid config does not return IDs or partial diagnosis',()=>{
 for(const raw of [cfg(r('duplicate'),r('duplicate')),cfg(r('bad-id\n')),cfg(r('good','/lab/feed\n')),
 cfg({...r('x'),host:'elsewhere.test'}),cfg({...r('x'),enabled:'true'}),{...cfg(r('x')),expected:'missing'}]){
  A.deepEqual(diagnoseHar(text(e()),raw),{status:'unavailable',reason:'invalid-config'});
 }
});
T('allowlisted count cap and UTF8 byte cap independent',()=>{
 const c=cfg(r('x'));
 A.equal(diagnoseHar(text(...Array(4097).fill(null)),c).reason,'entry-limit');
 A.equal(diagnoseHar(text(...Array(4096).fill(null)),c).malformed,4096);
 A.equal(diagnoseHar('é'.repeat(LIMITS.textBytes/2+1),c).reason,'text-limit');
 A.equal(diagnoseHar('{broken',c).reason,'invalid-json');
 A.equal(diagnoseHar('{"log":{"entries":{}}}',c).reason,'invalid-har');
});
T('JSON data __proto__ not consulted and does not mutate object prototype',()=>{
 const raw='{"log":{"entries":[{"__proto__":{"request":{}},"response":{"status":200}}]}}';
 A.equal(diagnoseHar(raw,cfg(r('x'))).malformed,1);
 A.equal(Object.prototype.request,undefined);
});
