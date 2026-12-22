'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const {spawnSync,execFileSync}=require('node:child_process');
const p=fs.readFileSync(path.join(__dirname,'native-display.plugin'),'utf8');
const base=process.argv[2]??path.resolve(__dirname,'../../phase-14');
const {parseConfig}=require(base+'/parser.cjs'),{analyze}=require(base+'/model.cjs');
const url='https://display.example/lab/native';
const rules=p.split('\n').filter(l=>l.startsWith('response ')).map(l=>{
 const m=/^\S+ if \$\{url\} ~= \/(.*?)\/ && \$\{request.method\} == "GET" && \$\{response.status\} == 200 && \$\{lab_hide_banner\} == (true|false) && \$\{lab_hide_badge\} == (true|false) then response\.json\.jq\((".*")\)$/.exec(l);
 assert(m);return {url:new RegExp(m[1]),flag:m[2]+'|'+m[3],jq:JSON.parse(m[4])};
});
assert.equal(rules.length,3);
assert(!/^\[(?:Script|MITM|Rule|Host)\]$/im.test(p));
assert.equal((p.match(/ = switch,false,/g)||[]).length,2);
const jq=(program,input)=>spawnSync('jq',['-c',program],{input,encoding:'utf-8'});
function run(body,a,b,{u=url,m='GET',s=200}={}) {
 const matches=rules.filter(r=>r.flag===a+'|'+b&&r.url.test(u)&&m==='GET'&&s===200);
 assert(matches.length<=1);
 if(!matches.length)return {body,applied:false};
 const result=jq(matches[0].jq,body);
 return result.status===0&&result.stdout!==''?{body:result.stdout.trimEnd(),applied:true}:{body,applied:false};
}
let cases=0;
const paid={lab:'display-v1',slots:{banner:{kind:'paid-banner',title:'ad'},badge:{kind:'paid-badge'},normal:{kind:'paid-banner'}},rows:[{title:'正常',comments:[{id:42}],pic:'a',video:'b'}],count:1};
const normal={...paid,slots:{banner:{kind:'editorial'},badge:false,normal:{kind:'paid-banner'}}};
for(const a of [false,true])for(const b of [false,true]){
 const expect=structuredClone(paid);
 if(a)delete expect.slots.banner;
 if(b)delete expect.slots.badge;
 assert.deepEqual(JSON.parse(run(JSON.stringify(paid),a,b).body),expect);cases++;
 assert.deepEqual(JSON.parse(run(JSON.stringify(normal),a,b).body),normal);cases++;
 assert.deepEqual(JSON.parse(run(run(JSON.stringify(paid),a,b).body,a,b).body),expect);cases++;
}
for(const u of [url+'?x=1',url+'/x',url+'ish',url.replace('.example','.example.com'),url.replace('https:','http:'),url.replace('/lab','/Lab')]){
 assert.equal(run(' { } ',true,true,{u}).body,' { } ');cases++;
}
for(const opts of [{m:'POST'},{s:202},{s:304}]){assert.equal(run(' { } ',true,true,opts).body,' { } ');cases++;}
for(const bad of ['', ' { ', '{"x":[}']){assert.equal(run(bad,true,true).body,bad);cases++;}
for(const unknown of [null,[],{lab:'display-v2',slots:{banner:{kind:'paid-banner'}},rows:[]},{lab:'display-v1',slots:[],rows:[]},{lab:'display-v1',slots:{banner:{kind:'paid-banner'}},rows:null}]){
 const input=' '+JSON.stringify(unknown)+' ';
 const actual=run(input,true,true);
 assert.deepEqual(JSON.parse(actual.body),unknown);assert.notEqual(actual.body,input);cases++;
}
const id='9223372036854775807';
const idInput=' { "id":'+id+', "fraction":1.2000, "emoji":"\\u263A" } ';
const direct=run(idInput,true,true).body;
const arithmetic=jq('.id += 0',idInput).stdout.trim();
assert.notEqual(direct,idInput);assert.notEqual(arithmetic,direct);
const parsed=parseConfig(p,{name:'native'});
const audit=analyze([{...parsed,id:'native'}]);
assert.equal(audit.counts.actionPairs,3);
assert.equal(audit.counts.conditional,3);
assert.equal(audit.counts.overlap,3);
for(const a of [false,true])for(const b of [false,true]){
 const mask=analyze([{...parsed,id:'native'}],{settings:{native:{lab_hide_banner:a,lab_hide_badge:b}}});
 assert.equal(mask.counts.conditional,3);cases++;
}
console.log(JSON.stringify({scope:'synthetic jq model only; no actual Loon or capture',cases,jq:execFileSync('jq',['--version'],{encoding:'utf-8'}).trim(),node:process.version,input:idInput,nativeIdentity:direct,arithmeticRisk:arithmetic,static:audit.counts},null,2));
