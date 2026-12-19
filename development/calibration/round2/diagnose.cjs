'use strict';
const fs=require('node:fs');
const {selectRules,replay}=require('../loon-diagnostics.cjs');

function scope(req,urlPath,origin='https://api.weibo.cn'){
  if(!req || req.method!=='GET' || req.status!==200) return false;
  try { const u=new URL(req.url); return u.origin===origin && u.pathname===urlPath && !u.username && !u.password; }
  catch { return false; }
}
function diagnoseExecution(c) {
  if(!scope(c.request,'/2/statuses/container_detail')) return 'out-of-scope';
  const candidates=(c.rules??[]).filter(r=>r.enabled===true && scope(c.request,r.path,r.origin));
  const scripts=candidates.filter(r=>r.type==='response-script');
  if(!scripts.length) return 'no-active-script';
  const trace=c.trace;
  if(!trace || !Array.isArray(trace.scripts) || !Array.isArray(trace.rewrites)) return 'missing-trace';
  // Rule identifiers are already scoped to the plugin in this reduced schema.
  if(trace.scripts.includes(scripts[0].id)) return 'target-script-recorded';
  if(trace.scripts.length) return 'other-script-recorded';
  if(trace.modifiedResponse===true && candidates.some(r=>r.type==='body-rewrite'&&trace.rewrites.includes(r.id)))
    return 'body-rewrite-conflict-supported';
  return 'no-execution-cause-established';
}
function diagnoseCapture(e) {
  if(e.status===304 && e.cacheEvidence===true) return 'cache-revalidation';
  if(e.status===200 && e.mode==='delta' && Array.isArray(e.items) && e.items.length===0) return 'empty-delta';
  if(e.status===200 && e.mode==='full' && Array.isArray(e.items)) return 'full-response';
  return 'capture-inconclusive';
}
function diagnoseDevice(e) {
  if(e.ui!=='visible' || e.replay!=='removed') return 'no-ui-discrepancy';
  if(e.installVerified!==true) return 'verify-installed-version-and-switch';
  if(e.capture==='cache-revalidation'||e.capture==='empty-delta') return 'capture-fresh-full-response';
  if(e.execution!=='target-script-recorded') return 'compare-same-response-rule-execution';
  if(e.targetInOutput===true) return 'compare-target-shape-and-guard';
  if(e.targetInOutput===false&&e.capture==='full-response') return 'compare-alternate-response-and-local-render';
  return 'compare-pre-and-post-rewrite-body';
}
function replayCards(plugin, entry, enabled) {
  const rules=selectRules(plugin,line=>line.includes('{detail_ad}'));
  if(rules.length!==1) throw Error('Expected one pinned V3 rule');
  return replay(entry,rules,{detail_ad:enabled});
}
// The solver consumes inputs only; it neither loads expected answers nor runs
// supplied JavaScript. The approved local plugin is only used by the test runner.
function solve(group,input){
  if(group==='execution') return diagnoseExecution(input);
  if(group==='capture') return diagnoseCapture(input);
  if(group==='device') return diagnoseDevice(input);
  throw Error('Unsupported metadata group');
}
if(require.main===module){
  try {
    const items=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
    if(!Array.isArray(items)) throw Error('Expected case array');
    process.stdout.write(JSON.stringify(items.map(({id,group,input})=>({id,result:solve(group,input)})),null,2)+'\n');
  } catch(e) { console.error(e.message); process.exitCode=2; }
}
module.exports={solve,replayCards};
