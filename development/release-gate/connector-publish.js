/* Evaluated by Dot's functions.exec. Use the actual GitHub main copy, not a local stale copy.
 * This is the sole allowed Vercel production path. Never call upload/create directly.
 */
async function guardedPublish(tools,{gate,manifest,root,plan,project,team,name,execute=false}) {
  const must=(x,m)=>{if(!x)throw Error(m)};
  const q=s=>"'"+s.replace(/'/g,"'\\''")+"'";
  const run=async(cmd,max_output_tokens=40000)=>{let r=await tools.exec_command({cmd,max_output_tokens});must(r.exit_code===0,"BLOCK: "+(r.output||"gate failed").slice(0,300));return r.output};
  await run("python3 "+q(gate)+" "+q(manifest)+" --root "+q(root)+" --out "+q(plan));
  let p=JSON.parse(await run("cat "+q(plan)));
  must(p.decision==="PASS","BLOCK: no validated plan");
  const get=async path=>JSON.parse((await tools.mcp__codex_apps__github_fetch({url:"https://api.github.com/repos/zjsunsun1-eng/loon-"+path})).structuredContent.structuredContent.content);
  const current=async()=>{let ref=await get("/git/ref/heads/main");must(ref.object.sha===p.source_commit,"BLOCK: GitHub main changed");
    const c=await get("/git/commits/"+p.source_commit),t=await get("/git/trees/"+c.tree.sha+"?recursive=1");must(!t.truncated,"BLOCK: incomplete project tree");
    const g=new Map(t.tree.map(x=>[x.path,x.sha]));
    must(Object.entries(p.docs_git_sha).every(([k,v])=>g.get(k)===v),"BLOCK: local policy not current main");
    must(g.get("development/release-gate/gate.py")===(await run("git hash-object "+q(gate))).trim(),"BLOCK: stale gate");
    const r=JSON.parse((await tools.mcp__codex_apps__vercel_get_project({idOrName:project,teamId:team})).content[0].text).result;
    // After rollback latestDeployment is the newest build, not necessarily
    // the public production alias. Always verify actual original stable alias.
    must(r.id===project&&r.name===name&&r.latestDeployment?.readyState==="READY","BLOCK: project/latest deployment not ready");
    const alias=JSON.parse((await tools.mcp__codex_apps__vercel_get_alias({idOrAlias:name+".vercel.app",projectId:project,teamId:team})).content[0].text).result;
    must(alias?.alias===name+".vercel.app"&&alias.projectId===project&&alias.deploymentId===p.previous_deployment&&alias.deployment?.id===p.previous_deployment&&!alias.deletedAt&&!alias.redirect,"BLOCK: production alias changed");
    const db=JSON.parse((await tools.mcp__codex_apps__vercel_get_deployment({idOrUrl:p.previous_deployment,teamId:team})).content[0].text).result;
    const liveDeployment=db.deployment??db;
    must(liveDeployment.id===p.previous_deployment&&liveDeployment.readyState==="READY"&&liveDeployment.target==="production"&&liveDeployment.name===name,"BLOCK: rollback/production target not ready");
    const v=JSON.parse((await tools.mcp__codex_apps__vercel_list_deployment_files({id:p.previous_deployment,teamId:team})).content[0].text).result;
    must(v?.files?.length>0&&!v.context?.omittedFiles&&!v.context?.incompleteDirectories?.length,"BLOCK: incomplete live inventory");
    let live=Object.fromEntries(v.files.map(x=>[x.path.replace(/^src\//,""),x.uid]));
    const old=new Map(p.files.map(x=>[x.file,x.sha]));for(const a of p.assets)if(a.previous_sha)old.set(a.file,a.previous_sha);else old.delete(a.file);
    must(old.size===Object.keys(live).length&&[...old].every(([k,v])=>live[k]===v),"BLOCK: non-target/baseline mismatch");
  };
  await current();
  // Default is dry-run. The authorized release invocation is explicit; there is no bypass switch.
  if(!execute)return {status:"VERIFIED_NO_DEPLOY",rules:p.cases.length,assets:p.assets.map(x=>x.file)};
  // Read verified asset bytes only. Repeat hashes immediately before file upload; no raw HAR leaves private storage.
  // Large manifests may exceed the connector's output limit. Project only the
  // asset references after hashing the complete canonical manifest locally.
  // The complete manifest has already passed the gate above; refuse any mutation.
  const projectionCode="import sys,json,hashlib; m=json.load(open(sys.argv[1])); b=json.dumps(m,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode(); print(json.dumps({'assets':m['assets'],'manifest_sha256':hashlib.sha256(b).hexdigest()},ensure_ascii=False))";
  const m=JSON.parse(await run("python3 -c "+q(projectionCode)+" "+q(manifest)));
  must(m.manifest_sha256===p.manifest_sha256,"BLOCK: manifest changed after gate");
  for(const a of p.assets){
    let f=m.assets.find(x=>x.name===a.file);must(f,"BLOCK: missing candidate");
    let file=root+"/"+f.after;
    let digest=(await run("sha256sum "+q(file))).split(" ")[0];
    must(digest===a.sha256,"BLOCK: candidate changed");
    let b64=(await run("base64 -w0 "+q(file),Math.ceil(a.size*2)+1000)).trim();
    const up=await tools.mcp__codex_apps__vercel_upload_file({teamId:team,requestBody:b64,xVercelDigest:a.sha,contentLength:a.size});
    must(!up.isError,"BLOCK: upload failed");
  }
  // Check refs/inventory again immediately before the only production call.
  await current();
  const d=await tools.mcp__codex_apps__vercel_create_deployment({teamId:team,requestBody:{name,project,target:"production",files:p.files,meta:{loonGate:p.policy,loonManifest:p.manifest_sha256},projectSettings:{framework:null,buildCommand:null,installCommand:null,outputDirectory:null}}});
  must(!d.isError,"DEPLOYMENT_REQUEST_FAILED");
  // Caller must poll READY and compare all file UIDs + stable URL bytes, archive receipt and rollback if needed.
  return {status:"REQUESTED_NOT_VERIFIED",deployment:d,plan:p};
}

// A rollback may pin the public alias even after a gated create finishes.
// Promote only the exact verified READY build; do not rebuild.
async function guardedPromote(tools,args){
  const must=(x,m)=>{if(!x)throw Error(m)};
  const baseline=await guardedPublish(tools,{...args,execute:false});
  must(baseline.status==="VERIFIED_NO_DEPLOY","BLOCK: baseline not verified");
  const p=JSON.parse((await tools.exec_command({cmd:"cat '"+args.plan+"'"})).output);
  const {project,team,name,deploymentId}=args;
  const projectInfo=JSON.parse((await tools.mcp__codex_apps__vercel_get_project({idOrName:project,teamId:team})).content[0].text).result;
  must(projectInfo.id===project&&projectInfo.name===name&&projectInfo.latestDeployment?.id===deploymentId&&projectInfo.latestDeployment?.readyState==="READY"&&projectInfo.latestDeployment?.target==="production","BLOCK: candidate not latest exact ready production");
  const inventory=JSON.parse((await tools.mcp__codex_apps__vercel_list_deployment_files({id:deploymentId,teamId:team})).content[0].text).result;
  must(inventory?.files?.length>0&&!inventory.context?.omittedFiles&&!inventory.context?.incompleteDirectories?.length,"BLOCK: incomplete candidate inventory");
  const actual=Object.fromEntries(inventory.files.map(x=>[x.path.replace(/^src\//,""),x.uid]));
  must(Object.keys(actual).length===p.files.length&&p.files.every(x=>actual[x.file]===x.sha),"BLOCK: candidate inventory mismatch");
  const alias=JSON.parse((await tools.mcp__codex_apps__vercel_get_alias({idOrAlias:name+".vercel.app",projectId:project,teamId:team})).content[0].text).result;
  must(alias?.projectId===project&&alias.alias===name+".vercel.app"&&alias.deploymentId===p.previous_deployment&&!alias.deletedAt&&!alias.redirect,"BLOCK: alias changed before promote");
  if(!args.execute)return {status:"VERIFIED_NO_PROMOTE",deploymentId};
  const x=await tools.mcp__codex_apps__vercel_request_promote({deploymentId,projectId:project,teamId:team});
  must(!x.isError,"PROMOTION_REQUEST_FAILED");return {status:"REQUESTED_NOT_VERIFIED",deploymentId};
}
