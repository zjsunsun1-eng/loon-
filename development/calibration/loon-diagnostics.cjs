'use strict';
const {spawnSync}=require('node:child_process');
const {readFileSync}=require('node:fs');

// This deliberately supports only the simple conditional jq rules used by the
// calibrations. It does not simulate Loon or execute arbitrary plugins/scripts.
function selectRules(source, filter){
  return source.split(/\r?\n/).filter(line=>line.startsWith('response if ') && line.includes(' then response.json.jq(') && filter(line)).map(line=>{
    const halves=line.split(' then response.json.jq(');
    const condition=halves[0].slice(12);
    const match=condition.match(/\$\{url\} ~= \/(.+)\/([i]?)(?= && |$)/);
    if(!match) throw Error('Unsupported URL condition');
    const switches=[...condition.matchAll(/\$\{([\w.]+)\} == (true|false|\d+)/g)]
      .filter(x=>x[1]!=='url').map(x=>[x[1],JSON.parse(x[2])]);
    const extra=condition.replace(match[0],'').replace(/\$\{[\w.]+\} == (?:true|false|\d+)/g,'').replace(/[&\s]/g,'');
    if(extra) throw Error('Unsupported condition');
    return {pattern:new RegExp(match[1],match[2]), switches, jq:JSON.parse(halves[1].slice(0,-1))};
  });
}
function replay(entry,rules,switches){
  const {url,method,status,body}=entry;
  if(method!=='GET'||status!==200) return {body,matched:0,applied:0};
  const chosen=rules.filter(r=>r.pattern.test(url)&&r.switches.every(([k,v])=>(k==='response.status'?status:switches[k])===v));
  let current=body, applied=0;
  for(const r of chosen){
    const p=spawnSync('jq',['-c',r.jq],{input:current,encoding:'utf8',timeout:3000,maxBuffer:1024*1024});
    if(p.error) throw p.error;
    if(p.status!==0) continue;
    const next=p.stdout.trim();
    try {
      JSON.parse(next);
      current=next;
      applied++;
    } catch { /* Fail open on invalid/non-single JSON output. */ }
  }
  return {body:current,matched:chosen.length,applied};
}
// The capture marker shape is intentionally reduced to booleans or counts.
// Absence/malformed metadata is UNKNOWN, not equivalent to empty arrays.
function execution({rewrite,script,modifiedResponse,knownBodyRewrite}={}){
  const count=x=>Array.isArray(x)?x.length:Number.isInteger(x)&&x>=0?x:null;
  const r=count(rewrite), s=count(script);
  if(s===null) return 'script-evidence-missing';
  if(s>0) return 'script-recorded';
  if(knownBodyRewrite===true && r>0 && modifiedResponse===true) return 'body-rewrite-recorded-script-empty';
  return 'script-empty-cause-unconfirmed';
}
module.exports={selectRules,replay,execution};
if(require.main===module){
  const file=process.argv[2];
  if(!file||process.argv.length!==3){ console.error('Usage: node loon-diagnostics.cjs sanitized-execution-metadata.json'); process.exit(2); }
  try { console.log(execution(JSON.parse(readFileSync(file,'utf8')))); }
  catch { console.error('Invalid input; use only synthetic or redacted execution metadata.'); process.exit(2); }
}
