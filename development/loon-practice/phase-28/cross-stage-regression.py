#!/usr/bin/env python3
"""P28 known cross-stage regression; Linux, Node and jq, no repository writes or remote traffic.
Run from a local Git checkout containing the pinned commit: python3 cross-stage-regression.py
All inputs are known synthetic fixtures. This is not P28 blind testing."""
import hashlib,json,os,sys,subprocess,time
PIN="de46af4c60e3ab2e40f59f233cadf0e2b0c77cc0"
ROOT="/development/loon-practice/"
NODE="'use strict';\nconst fs=require('node:fs'), Module=require('node:module'), path=require('node:path'), assert=require('node:assert/strict');\nconst {sources,target,args,jqFile}=JSON.parse(fs.readFileSync(0,'utf8')), scope='/development/loon-practice/';\nconst resolve=Module._resolveFilename, originalRead=fs.readFileSync, spawn=require('node:child_process').spawnSync;\nconst own=(p)=>Object.prototype.hasOwnProperty.call(sources,p);\nfs.readFileSync=function(p,opt){if(typeof p==='string' && own(p)){const b=Buffer.from(sources[p],'utf8');return typeof opt==='string'?b.toString(opt):opt?.encoding?b.toString(opt.encoding):b;}return originalRead.apply(this,arguments);};\nModule._resolveFilename=function(req,parent,isMain,opts){\n const p=req.startsWith(scope)?req:req.startsWith('.')&&parent?.filename?.startsWith(scope)?path.posix.resolve(path.posix.dirname(parent.filename),req):null;\n if(p){const q=[p,p+'.js',p+'.cjs',p+'.json'].find(own);if(q)return q;throw new Error('unstaged dependency: '+p);}\n return resolve.apply(this,arguments);\n};\nfor(const ext of ['.js','.cjs']){const original=Module._extensions[ext]||Module._extensions['.js'];\n Module._extensions[ext]=function(m,filename){if(own(filename))return m._compile(sources[filename],filename);return original(m,filename);};}\nrequire('node:child_process').spawnSync=function(file,arg,...rest){\n if(file==='jq'&&arg?.includes('-f')){const i=arg.indexOf('-f')+1;assert(own(arg[i])&&arg[i].endsWith('/system-filter.jq'));arg=[...arg];arg[i]=jqFile;}\n return spawn.call(this,file,arg,...rest);\n};\nprocess.argv=[process.execPath,target,...args];require(target);\n"
MANIFEST=json.loads(r'''{
  "/development/loon-practice/phase-13/base/exchange.cjs": "36ee52425013ecc853e0bad78f17467fa81ec532",
  "/development/loon-practice/phase-13/data/data-policy.cjs": "0e3cf76f7f60d1141eab907e476e5673b48f52f0",
  "/development/loon-practice/phase-14/simulation.cjs": "ab46383a9bec8f92f794d6efaa7225430a9f1119",
  "/development/loon-practice/phase-16/live-display/candidate.test.cjs": "93607478ed898544996379f17b7b29f84026f042",
  "/development/loon-practice/phase-16/live-display/live-display.js": "a32c4ee07afd67f393ea1de9f82e97420ffffb6d",
  "/development/loon-practice/phase-16/prototype.cjs": "fb845f29364d64c534440eb4e6888df7a555ceca",
  "/development/loon-practice/phase-17/settings-core.cjs": "59ad36eb3bfaa2cf7034985f80e8643946a71371",
  "/development/loon-practice/phase-18/parameter-adapter.js": "0b6a443b36640eaa378fab5c574c3a053429680c",
  "/development/loon-practice/phase-19/binary-text.js": "09f53a920cde35012b6c920d61588afb798a1a59",
  "/development/loon-practice/phase-19/compression-pipeline.cjs": "581ee403e183db112972c6cf0d542bd878645d74",
  "/development/loon-practice/phase-20/async-lifecycle.js": "7870150ab02018502e2a9f46fc64c3e6683e758b",
  "/development/loon-practice/phase-20/correlation.js": "ad3ed81b8e9d0f9cb19d5bbe5f740b92df0b7777",
  "/development/loon-practice/phase-21/stream-framer.js": "c4ff58d0fb9f67f5156d661dc0ea470e0b4a28a2",
  "/development/loon-practice/phase-22/schema-diff.js": "67376dff22491d9d3b9e70104b2ad144b2413a25",
  "/development/loon-practice/phase-23/causal-assessment.js": "f94b2c9217208d1091ae758e2f761f27719984ed",
  "/development/loon-practice/phase-23/failure-reducer.js": "2ecaedf6384bb365f5e50656667e7a5f6f4007f4",
  "/development/loon-practice/phase-24/release-evidence.js": "cb86b807732019c34ea58a8011232e844706ad1c",
  "/development/loon-practice/phase-25/loon-rule-parser.js": "1c075b3f59c015627fb9bd6fd2ad38bdd472ddfc",
  "/development/loon-practice/phase-25/rule-trace.cjs": "2785d5b99b1b52ee72901a5fce02760c54246033",
  "/development/loon-practice/phase-25/url-rule-proof.cjs": "fddd4f61a2229042c23f29f72640954bc37c1be1",
  "/development/loon-practice/phase-26/display-filter.cjs": "2d33f119af6177f3ef1dfa49dbcfd5f2822d1bbd",
  "/development/loon-practice/phase-26/guarded-display.js": "9502bc3c1644b617f107b7975de05be851b56d6b",
  "/development/loon-practice/phase-26/system-filter.jq": "c3df055887be9ab950a845a8e5a077f178b8a06b",
  "/development/loon-practice/phase-26/system-jq.test.cjs": "2ad54df30de675e5540bd8e87055ba63738404df",
  "/development/loon-practice/phase-26/system-lab.cjs": "f8e3420db1378ebcd6d5f2431618ed0d20e6f241",
  "/development/loon-practice/phase-26/system-lab.test.cjs": "ddfd94fb4916bd230bf444110fa2b2b4a6485f5b",
  "/development/loon-practice/phase-27/envelope.cjs": "559455845a3e9622c9616b4ff87217d3de8895e4",
  "/development/loon-practice/phase-27/gateway.cjs": "11ed3c10ef42da95d70fbe1d1aec4ac2614950ca",
  "/development/loon-practice/phase-27/gateway.test.cjs": "afeb71e464cf49ed0faa5bd5d3acba298a65b942",
  "/development/loon-practice/phase-27/system-lab-optimized.cjs": "56cdd1ba93824bff63fdeabefb9740478d1b0211",
  "/development/loon-practice/phase-27/transaction-validator.blind.cjs": "ed4beddce3ed0acbcd8f44c59985a0e338aebc11",
  "/development/loon-practice/phase-27/transaction-validator.cjs": "c674b7a7d814bec3ba860b2d1dc110a196362a78",
  "/development/loon-practice/phase-27/transaction-validator.test.cjs": "6efe0d8217060dbfd98cb1b20bf785083bd0b411",
  "/development/loon-practice/phase-27/wire-envelope.test.cjs": "1a6678bf9a8023cbcc4be304c262b570ec16d569",
  "/development/loon-practice/phase-27/wire-loopback.cjs": "f79ade87dbdb240c2f746b2642bc71cabf14075d",
  "/development/loon-practice/phase-27/wire-loopback.test.cjs": "3f9c00e5a4bdb9b17148b9dc5ad405a4db96c55a"
}''')
SUITES=json.loads(r'''[
  [
    "P26 system raw plus property",
    "phase-26/system-lab.test.cjs"
  ],
  [
    "P26 actual jq intersection",
    "phase-26/system-jq.test.cjs"
  ],
  [
    "P27 original and integrated wire",
    "phase-27/wire-loopback.test.cjs"
  ],
  [
    "P27 wire-envelope",
    "phase-27/wire-envelope.test.cjs"
  ],
  [
    "P27 real origin/gateway/client",
    "phase-27/gateway.test.cjs"
  ],
  [
    "P27 validator parity",
    "phase-27/transaction-validator.test.cjs"
  ],
  [
    "P27 known fixture rerun, not blind",
    "phase-27/transaction-validator.blind.cjs",
    "phase-27/transaction-validator.cjs",
    "phase-13/data/data-policy.cjs",
    "phase-26/guarded-display.js"
  ],
  [
    "P16 historical known fixture rerun",
    "phase-16/live-display/candidate.test.cjs"
  ]
]''')
src={}
for path,h in MANIFEST.items():
    raw=subprocess.check_output(["git","show",PIN+":"+path.lstrip("/")])
    assert hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()==h,path
    src[path]=raw.decode("utf-8")
print("PIN",PIN,len(src),"sources read exactly",flush=True)
for cmd in (["node","--version"],["jq","--version"],["uname","-sm"]):
    subprocess.run(cmd,check=True)
fd=os.memfd_create("p28-system-jq")
try:
    os.write(fd,src[ROOT+"phase-26/system-filter.jq"].encode())
    os.lseek(fd,0,0)
    codes=[]
    for label,target,*args in SUITES:
        print("BEGIN",label,target,flush=True)
        timer=time.monotonic()
        payload={"sources":src,"target":ROOT+target,"args":[ROOT+x for x in args],"jqFile":f"/proc/{os.getpid()}/fd/{fd}"}
        run=subprocess.run(["node","--unhandled-rejections=strict","-e",NODE],input=json.dumps(payload),text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=60)
        print(run.stdout,end="",flush=True)
        print("END",label,"exit",run.returncode,"elapsedMs",round((time.monotonic()-timer)*1000,3),flush=True)
        codes.append(run.returncode)
finally:
    os.close(fd)
sys.exit(0 if not any(codes) else 1)
