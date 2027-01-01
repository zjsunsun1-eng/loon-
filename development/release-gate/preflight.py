#!/usr/bin/env python3
"""Start before editing, use the current GitHub main docs and full original HAR(s)."""
import argparse,datetime,json,pathlib
from gate import sha,load_har,require,POLICY
P=pathlib.Path
MANDATORY=('AGENTS.md','START-HERE.md','WORKFLOW.md','RELEASE-AND-ROLLBACK.md','development/AGENTS.md','development/HANDOFF.md','development/PROGRESS.md','development/MODULE-PURIFICATION-RELEASE-GATE.md')
def inspect(root,docs,captures,commit,target_docs):
    require(len(target_docs)>0,'TARGET_PLUGIN_DOCUMENT_REQUIRED')
    result={'policy':POLICY,'source_commit':commit,'checked_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'docs':{},'captures':[]}
    for p in dict.fromkeys([*MANDATORY,*target_docs]):result['docs'][p]=sha((docs/p).read_bytes())
    for c in captures:
        h=load_har(root/c['file'],c['sha256']);result['captures'].append({'id':c['id'],'sha256':c['sha256'],'entries':len(h),'upload_time':c['upload_time']})
    require(result['captures'],'ORIGINAL_HAR_REQUIRED')
    return result
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('manifest');a.add_argument('--root',required=True);a.add_argument('--docs',required=True);a.add_argument('--out',required=True);x=a.parse_args()
    out=P(x.out);out.unlink(missing_ok=True)
    try:
        m=json.loads(P(x.manifest).read_bytes());r=inspect(P(x.root),P(x.docs),m['captures'],m['source_commit'],m['target_docs']);out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
        print(json.dumps({'decision':'READY_FOR_ANALYSIS','captures':r['captures'],'docs_count':len(r['docs'])},ensure_ascii=False))
    except Exception as e:raise SystemExit('BLOCK: '+type(e).__name__)
