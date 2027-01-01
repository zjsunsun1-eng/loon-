#!/usr/bin/env python3
"""Guard GitHub Raw subscriptions before any main ref update; no git credentials managed here."""
import argparse,json,pathlib,sys
from gate import verify,sha
from pathlib import Path as P
a=argparse.ArgumentParser();a.add_argument('manifest');a.add_argument('--root',required=True);a.add_argument('--current-head',required=True);a.add_argument('--out',required=True);r=a.parse_args()
out=P(r.out);out.unlink(missing_ok=True)
try:
 m=json.loads(P(r.manifest).read_bytes());assert m['source_commit']==r.current_head
 result=verify(m,P(r.root))
 # Caller must compare source commit CAS and exact approved asset bytes, then atomically commit only these paths.
 out.write_text(json.dumps(result,ensure_ascii=False)+'\n')
 print('PASS: exact approved raw assets; CAS required')
except Exception as e:print('BLOCK: source gate failed',file=sys.stderr);sys.exit(1)
