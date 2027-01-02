const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const f=vm.runInNewContext(fs.readFileSync('connector-publish.js','utf8')+'\nguardedPublish');
const wrap=x=>({content:[{text:JSON.stringify({result:x})}]}); const gh=x=>({structuredContent:{structuredContent:{content:JSON.stringify(x)}}});
const plan={decision:'PASS',source_commit:'source',previous_deployment:'stable',docs_git_sha:{'AGENTS.md':'doc'},assets:[{file:'target.plugin',previous_sha:'old',sha:'new'}],files:[{file:'target.plugin',sha:'new'},{file:'other.plugin',sha:'unchanged'}],cases:[{entry:1}]};
function fixture(alias='stable', latest='READY', other='unchanged', ready='READY'){
 const tools={exec_command:async ({cmd})=>({exit_code:0,output:cmd.startsWith('cat ')?JSON.stringify(plan):cmd.startsWith('git hash-object')?'gate\n':''}),mcp__codex_apps__github_fetch:async ({url})=>url.includes('/ref/')?gh({object:{sha:'source'}}):url.includes('/commits/')?gh({tree:{sha:'tree'}}):gh({truncated:false,tree:[{path:'AGENTS.md',sha:'doc'},{path:'development/release-gate/gate.py',sha:'gate'}]}),mcp__codex_apps__vercel_get_project:async()=>wrap({id:'p',name:'loon-sunsun',latestDeployment:{id:'failed-newest',readyState:latest}}),mcp__codex_apps__vercel_get_alias:async()=>wrap({alias:'loon-sunsun.vercel.app',projectId:'p',deploymentId:alias,deployment:{id:alias}}),mcp__codex_apps__vercel_get_deployment:async()=>wrap({id:'stable',readyState:ready,target:'production',name:'loon-sunsun'}),mcp__codex_apps__vercel_list_deployment_files:async()=>wrap({files:[{path:'target.plugin',uid:'old'},{path:'other.plugin',uid:other}]})};
 return tools;
}
const args={gate:'gate',manifest:'manifest',root:'.',plan:'plan',project:'p',team:'t',name:'loon-sunsun',execute:false};
(async()=>{assert.equal((await f(fixture(),args)).status,'VERIFIED_NO_DEPLOY');await assert.rejects(f(fixture('wrong'),args),/production alias changed/);await assert.rejects(f(fixture('stable','BUILDING'),args),/not ready/);await assert.rejects(f(fixture('stable','READY','wrong'),args),/inventory|baseline mismatch/);await assert.rejects(f(fixture('stable','READY','unchanged','ERROR'),args),/target not ready/);console.log('5 alias rollback guard checks passed');})().catch(e=>{console.error(e);process.exitCode=1});
const promote=vm.runInNewContext(fs.readFileSync('connector-publish.js','utf8')+'\nguardedPromote');
(async()=>{
 const make=(wrong=false)=>{
  const t=fixture();t.mcp__codex_apps__vercel_get_project=async()=>wrap({id:'p',name:'loon-sunsun',latestDeployment:{id:'candidate',readyState:'READY',target:'production'}});
  t.mcp__codex_apps__vercel_list_deployment_files=async({id})=>wrap({files:[{path:'target.plugin',uid:id==='candidate'?(wrong?'wrong':'new'):'old'},{path:'other.plugin',uid:'unchanged'}]});
  let calls=0;t.mcp__codex_apps__vercel_request_promote=async()=>{calls++;return {isError:false}};return {t,get count(){return calls}};
 };
 const a=make();assert.equal((await promote(a.t,{...args,deploymentId:'candidate'})).status,'VERIFIED_NO_PROMOTE');assert.equal(a.count,0);
 const b=make(true);await assert.rejects(promote(b.t,{...args,deploymentId:'candidate',execute:true}),/candidate inventory mismatch/);assert.equal(b.count,0);
 const c=make();assert.equal((await promote(c.t,{...args,deploymentId:'candidate',execute:true})).status,'REQUESTED_NOT_VERIFIED');assert.equal(c.count,1);console.log('3 gated promotion checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
