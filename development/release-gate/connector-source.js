/* Formal GitHub Raw subscription path. No direct main CAS of changed purification assets. */
async function guardedSource(tools,{gate,manifest,root,plan,execute=false}) {
  const must=(x,m)=>{if(!x)throw Error(m)};
  const q=s=>"'"+s.replace(/'/g,"'\\''")+"'";
  const run=async(cmd,max_output_tokens=40000)=>{let r=await tools.exec_command({cmd,max_output_tokens});must(r.exit_code===0,"BLOCK: gate");return r.output};
  await run("python3 "+q(gate)+" "+q(manifest)+" --root "+q(root)+" --out "+q(plan));
  const p=JSON.parse(await run("cat "+q(plan)));must(p.decision==="PASS","BLOCK: no validated plan");
  const repo="zjsunsun1-eng/loon-";
  const get=async path=>JSON.parse((await tools.mcp__codex_apps__github_fetch({url:"https://api.github.com/repos/"+repo+path})).structuredContent.structuredContent.content);
  let ref=await get("/git/ref/heads/main");must(ref.object.sha===p.source_commit,"BLOCK: stale main");
  const c=await get("/git/commits/"+p.source_commit),t=await get("/git/trees/"+c.tree.sha+"?recursive=1");must(!t.truncated,"BLOCK: incomplete source tree");
  const old=new Map(t.tree.map(x=>[x.path,x.sha]));
  must(Object.entries(p.docs_git_sha).every(([k,v])=>old.get(k)===v),"BLOCK: local policy not current main");
  must(old.get("development/release-gate/gate.py")===(await run("git hash-object "+q(gate))).trim(),"BLOCK: stale gate");
  const m=JSON.parse(await run("cat "+q(manifest)));let entries=[];
  for(const a of p.assets){
    let f=m.assets.find(x=>x.name===a.file);must(f,"BLOCK: candidate missing");
    let before=f.before?root+"/"+f.before:null,file=root+"/"+f.after;
    must(before?(await run("git hash-object "+q(before))).trim()===old.get(a.file):!old.has(a.file),"BLOCK: source baseline wrong");
    must((await run("sha256sum "+q(file))).split(" ")[0]===a.sha256,"BLOCK: candidate changed");
    let blob=(await run("git hash-object "+q(file))).trim();
    if(!execute)continue;
    const b64=(await run("base64 -w0 "+q(file),Math.ceil(a.size*2)+1000)).trim();
    const b=await tools.mcp__codex_apps__github_create_blob({repository_full_name:repo,content:b64,encoding:"base64"});
    must(b.structuredContent?.sha===blob,"BLOCK: blob mismatch");entries.push({path:a.file,mode:"100644",type:"blob",sha:blob});
  }
  if(!execute)return {status:"VERIFIED_NO_PUSH",assets:p.assets.map(x=>x.file)};
  const tree=await tools.mcp__codex_apps__github_create_tree({repository_full_name:repo,base_tree_sha:c.tree.sha,tree_elements:entries});must(tree.structuredContent?.sha,"BLOCK: tree");
  const commit=await tools.mcp__codex_apps__github_create_commit({repository_full_name:repo,parent_sha:p.source_commit,tree_sha:tree.structuredContent.sha,message:"Loon gated purification release\nLoonGate: "+p.manifest_sha256});
  must(commit.structuredContent?.sha,"BLOCK: commit");
  ref=await get("/git/ref/heads/main");must(ref.object.sha===p.source_commit,"BLOCK: stale main");
  const n=await tools.mcp__codex_apps__github_update_ref({repository_full_name:repo,branch_name:"main",sha:commit.structuredContent.sha,expected_sha:p.source_commit,force:false});must(n.structuredContent?.success,"BLOCK: CAS failed");
  const after=await get("/git/ref/heads/main");must(after.object.sha===commit.structuredContent.sha,"SOURCE_READBACK_FAILED");
  return {status:"SOURCE_COMMITTED_PUBLIC_READBACK_REQUIRED",commit:after.object.sha};
}
