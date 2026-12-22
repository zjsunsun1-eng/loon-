'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {diagnoseHar}=require(resolve(process.argv[2]));
const REPORT=[];
const ROOT='https://demo.test/lab/';
const r=(id,path,opts={})=>({id,host:'demo.test',path:'/lab/'+path,method:'GET',kind:'rewrite',enabled:true,...opts});
const har=entries=>JSON.stringify({log:{version:'1.2',creator:{name:'synthetic',version:'0'},entries}});
const marker='BLIND_PRIVATE_LABEL_NOT_FOR_RESULT';
function h(tail,status=200,method='GET'){
 return {request:{url:ROOT+tail,method,headers:[{name:'X-Synthetic',value:marker}],postData:{text:marker}},response:{status,headers:[{name:'X-Synthetic',value:marker}],content:{text:marker}},comment:marker};
}
function u(url,status=200,method='GET'){const e=h('alpha',status,method);e.request.url=url;return e;}
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
function fail(text,config){const x=diagnoseHar(text,config);assert.equal(x.status,'unavailable');assert.deepEqual(Object.keys(x).sort(),['reason','status']);}
const rec=(id, matched, selected, conflicted)=>({id,matched,selected,conflicted});
const config={routes:[r('plain','alpha')],expected:'plain'};
test('exact ordered method matching, enabled-only conflicts, disabled/nonconfigured observed entries',()=>{
 const routes=[r('rewrite','alpha'),r('script','alpha',{kind:'script'}),r('disabled','alpha',{enabled:false}),r('post','alpha',{method:'POST',kind:'script'}),r('solo-off','loner',{enabled:false})];
 const entries=[h('alpha?hint='+marker+'#not-a-query'),h('alpha?hint='+marker),h('alpha',504),h('alpha',201,'POST'),h('loner'),h('missing')];
 const got=diagnoseHar(har(entries),{routes,expected:'script'});
 assert.deepEqual(got,{
  status:'ok',total:6,outOfScope:1,malformed:0,unmatched:2,
  expected:{id:'script',observed:2,selected:0,conflicted:2},
  routes:[rec('rewrite',2,0,2),rec('script',2,0,2),rec('disabled',2,0,0),rec('post',1,1,0),rec('solo-off',1,0,0)],
 });
 assert(!JSON.stringify(got).includes(marker));
});
test('strict raw route scope without percent, path, host, fragment or creds normalization',()=>{
 const outside=[
  u('http://demo.test/lab/alpha'),u('https://other.test/lab/alpha'),u('https://DEMO.test/lab/alpha'),
  u('https://demo.test:443/lab/alpha'),u('https://username:pw@demo.test/lab/alpha'),
  u(ROOT+'alpha/'),u(ROOT+'%61lpha'),u(ROOT+'../lab/alpha'),u(ROOT+'alpha#fragment'),h('alpha',200,'PATCH'),
  u(ROOT+'alpha\n'),u(ROOT+'a'.repeat(65)),
 ];
 const valid=[h('alpha?url=https://other.test/login&secret='+marker,100),h('alpha?encoded=%23'+marker,599)];
 const got=diagnoseHar(har([...outside,...valid]),config);
 assert.deepEqual(got,{
  status:'ok',total:14,outOfScope:12,malformed:0,unmatched:0,
  expected:{id:'plain',observed:2,selected:2,conflicted:0},routes:[rec('plain',2,2,0)],
 });
 assert(!JSON.stringify(got).includes(marker));
});
test('malformed items distinguished from structurally valid entries outside policy',()=>{
 const entries=[null,13,{},h('alpha','200'),h('alpha',99),h('alpha',200.5),h('alpha',600),u(410),u(ROOT+'alpha?q='+('a'.repeat(2048))),h('elsewhere'),h('alpha',400,'DELETE'),h('alpha',404)];
 const got=diagnoseHar(har(entries),config);
 assert.deepEqual(got,{
  status:'ok',total:12,outOfScope:1,malformed:9,unmatched:1,
  expected:{id:'plain',observed:1,selected:1,conflicted:0},routes:[rec('plain',1,1,0)],
 });
});
test('disabled expected route may be observed with no diagnostic selected route',()=>{
 const got=diagnoseHar(har([h('alpha',429),h('alpha',200,'POST')]),{routes:[r('plain','alpha',{enabled:false})],expected:'plain'});
 assert.deepEqual(got,{
  status:'ok',total:2,outOfScope:0,malformed:0,unmatched:2,
  expected:{id:'plain',observed:1,selected:0,conflicted:0},routes:[rec('plain',1,0,0)],
 });
});
test('empty HAR is counted, invalid configuration or HAR return no projected partial result',()=>{
 assert.deepEqual(diagnoseHar(har([]),config),{
  status:'ok',total:0,outOfScope:0,malformed:0,unmatched:0,
  expected:{id:'plain',observed:0,selected:0,conflicted:0},routes:[rec('plain',0,0,0)],
 });
 for(const t of [null,'{','[]','{}','{"log":{"entries":{}}}'])fail(t,config);
 for(const bad of [
  {routes:config.routes,expected:'missing'},
  {routes:[r('plain','alpha'),r('plain','other')],expected:'plain'},
  {routes:[r('plain','alpha',{host:'unknown.test'})],expected:'plain'},
  {routes:[r('plain','alpha',{enabled:'true'})],expected:'plain'},
  {routes:[r('plain','alpha',{method:'DELETE'})],expected:'plain'},
  {routes:[r('plain','alpha',{kind:'other'})],expected:'plain'},
  {routes:[r('plain','a'.repeat(65))],expected:'plain'},
 ])fail(har([h('alpha')]),bad);
});
test('fixed input byte, entry, config and URL caps are inclusive and unreported on overflow',()=>{
 const emptyHar=har([]);
 const max=256*1024;
 const exact=emptyHar+' '.repeat(max-Buffer.byteLength(emptyHar));
 assert.equal(diagnoseHar(exact,config).status,'ok');
 fail(exact+' ',config);
 const big=har(new Array(4096).fill(null));
 const got=diagnoseHar(big,config);assert.equal(got.status,'ok');assert.equal(got.malformed,4096);
 fail(har(new Array(4097).fill(null)),config);
 const many=Array.from({length:64},(_,i)=>r('test-'+i,'path-'+i));
 assert.equal(diagnoseHar(emptyHar,{routes:many,expected:'test-0'}).status,'ok');
 fail(emptyHar,{routes:[...many,r('last','last')],expected:'last'});
 const long=ROOT+'alpha?x=';const exactUrl=long+'z'.repeat(2048-long.length);
 const uBound=diagnoseHar(har([u(exactUrl),u(exactUrl+'z')]),config);
 assert.equal(uBound.status,'ok');assert.equal(uBound.expected.selected,1);assert.equal(uBound.malformed,1);
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
