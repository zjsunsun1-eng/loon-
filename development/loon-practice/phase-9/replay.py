"""Select already readable marketing reply fixtures from local HAR only; report aggregates."""
import collections,json,pathlib,subprocess,sys
from scope import scan
if len(sys.argv)<2:sys.exit('Specify the already-authorized, local target HAR file(s).')
p=pathlib.Path(__file__).resolve().parent
frames=[]; seen=collections.Counter(); entries=0
for name in sys.argv[1:]:
 for kind, origin, total, payload in scan(pathlib.Path(name)):
  if kind is None:
   seen.update(payload); entries+=total
  elif len(payload)<=4*((1024*1024+2)//3):
   frames.append([kind,origin,payload])
  else:seen['marketing_over_cap']+=1
if not frames:sys.exit('No scoped marketing replies available.')
r=subprocess.run(['node',str(p/'replay.cjs')],input=json.dumps(frames),text=True,capture_output=True,timeout=30)
if r.returncode:sys.exit('Offline checks failed; details withheld to avoid leaking captures.')
print(json.dumps({'archives':len(sys.argv)-1,'allExchanges':entries,'discovery':dict(seen),'replay':json.loads(r.stdout)},indent=2))
