'use strict';
// Static finite P25 declared rule model, not native Loon execution or an importable plugin.
const assert=require('node:assert/strict'),P=require('../phase-25/loon-rule-parser.js'),T=require('../phase-25/rule-trace.cjs');
const route=v=>'https://community.example/lab/events-v'+v;
const condition=v=>'${url} ~= /^https:\\/\\/community\\.example\\/lab\\/events-v'+v+'$/ && ${request.method} == "GET" && ${response.status} == 200';
const rules=[1,2].map(v=>P.parse('response if '+condition(v)+' && (${events} == true || ${archives} == true) then script("isolated-community-v'+v+'.js", {${events}, ${archives}})',{dialect:'script-v2',types:{events:'boolean',archives:'boolean'}}));
assert(rules.every(r=>r.ok),JSON.stringify(rules));
const urls=[route(1),route(2),route(3),route(1)+'?x=1',route(2)+'/',route(1)+'-extra','https://other.example/lab/events-v1','https://community-example/lab/events-v2'];
let n=0;
for(const url of urls)for(const method of ['GET','HEAD'])for(const status of [200,206,304])for(const events of [false,true])for(const archives of [false,true]){
 const c={url,method,status,args:{events,archives},defaults:{events:false,archives:false}};
 const r=T.trace(rules,c);assert.equal(r.status,'known',JSON.stringify({c,r}));
 const hit=[route(1),route(2)].includes(url)&&method==='GET'&&status===200&&(events||archives);
 assert.equal(r.trace.length,hit?1:0,JSON.stringify({c,r}));
 if(hit){assert.equal(r.trace[0].kind,'script');assert(r.trace[0].args.includes('isolated-community-v'+(url===route(1)?1:2)+'.js'));}
 n++;
}
const c={url:route(1),method:'GET',status:200,args:{events:true,archives:false},defaults:{}};
const bodyRewrite=P.parse('response if '+condition(1)+' then response.json.delete("fixture-only")',{dialect:'rewrite-v2'});assert(bodyRewrite.ok);
const conflict=T.trace([bodyRewrite,...rules],c);assert.equal(conflict.status,'known');assert(!conflict.trace.some(x=>x.kind==='script'));assert(conflict.trace.some(x=>x.kind==='rewrite'));
assert.equal(T.trace(rules,{...c,args:{events:'true',archives:false}}).status,'unknown');
assert.equal(T.trace(rules,{...c,url:route(1)+'#fragment'}).status,'unknown');
console.log(JSON.stringify({finiteContexts:n,conflictAndUnknown:3,allPass:true,scope:'static P25 model; no native execution, no global regex equivalence'}));
