#!/usr/bin/env python3
"""Export public, checked Git objects only; no .git, config, commit identities, or credentials.
Run from a CLEAN known-good checkout, after fetching authorised remotes. No network/write/push.
"""
import argparse, hashlib, json, re, subprocess, zipfile
from pathlib import Path, PurePosixPath

def git(*args):
    return subprocess.check_output(['git', *args])
def entries(ref):
    result={}
    for raw in git('ls-tree','-r','-z',ref).split(b'\0'):
        if not raw: continue
        meta,name=raw.split(b'\t',1)
        mode,kind,sha=meta.decode().split()
        if kind!='blob' or mode not in ('100644','100755'):
            raise ValueError('Unsupported nonregular path '+name.decode())
        name=name.decode('utf-8')
        p=PurePosixPath(name)
        if p.is_absolute() or '..' in p.parts or '.git' in p.parts or '\\' in name:
            raise ValueError('Unsafe path')
        result[name]=[sha,mode]
    return result
def sha256(data):return hashlib.sha256(data).hexdigest()
def clean_path(path):
    lower=path.lower()
    if lower.endswith('.har') and path!='development/loon-compatibility/lab/synthetic.har' and not path.startswith('development/handover/acceptance/'):
        return False
    return not (lower.endswith(('.pem','.key','.p12','.pfx','.ipa','.env','.mobileprovision','.sqlite','.db')) or any(x in lower for x in ('credentials','private_har','raw-har','raw_har')))
SECRETS=[rb'\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{30,})\b',rb'\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b',rb'-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----',rb'(?i)\bauthorization["\']?\s*[:=]\s*["\']?bearer\s+[A-Za-z0-9_.-]{20,}',rb'\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b',rb'(?im)^\s*(?:cookie|set-cookie)\s*:\s*[^\r\n]{15,}',rb'\b(?:AKIA|ASIA)[A-Z0-9]{16}\b']
def safe(path,data):
    if not clean_path(path) or any(re.search(p,data) for p in SECRETS):return False
    if path.endswith('.har'):
        # Strictly require synthetic-only reserved or .invalid/.test hosts, empty cookies
        import urllib.parse
        try:
            for e in json.loads(data)['log']['entries']:
                h=urllib.parse.urlsplit(e['request']['url']).hostname or ''
                if not (h in ('192.0.2.10','127.0.0.1') or h.endswith(('.invalid','.test','.example'))):return False
                for k in ('request','response'):
                    if e[k].get('cookies'):return False
                    if any(x.get('name','').lower() in ('cookie','set-cookie','authorization','proxy-authorization') for x in e[k].get('headers',[])):return False
        except Exception:return False
    return True
def export(root,output,quick=False):
    head=git('rev-parse','HEAD').decode().strip()
    if git('status','--porcelain').strip():raise ValueError('Require clean worktree')
    current=entries(head)
    registry=json.loads(git('show',head+':development/handover/plugin-registry.json'))
    deps={x for r in registry['records'] for x in [r['source'],*r['dependencies']]}
    def keep(p):
        return (not quick or '/' not in p or p in deps or p.startswith(('development/handover/','development/plugins/','development/loon-compatibility/')) or p.startswith('development/loon-practice/phase-30/') and p.endswith('.md') or p.count('/')==1 and p.startswith('development/'))
    checks={}; objects={}; excluded=[]; current_count=0; names=set()
    output=Path(output).resolve()
    if output.is_relative_to(Path.cwd().resolve()):raise ValueError('Output outside repository')
    output.parent.mkdir(parents=True,exist_ok=True)
    def put(z,name,data):
        if name in names:raise ValueError('Duplicate ZIP path')
        z.writestr(name,data)
        names.add(name)
        checks[name]=sha256(data)
    with zipfile.ZipFile(output,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for p,(sha,mode) in sorted(current.items()):
            if not keep(p):continue
            data=git('cat-file','blob',sha)
            if not safe(p,data):
                excluded.append({'path':p,'blob':sha,'reason':'safety scan requires review'})
                continue
            dest='worktree/'+p; put(z,dest,data); objects.setdefault(sha,dest); current_count+=1
        refs={}
        if not quick:
            for line in git('for-each-ref','--format=%(refname) %(objectname)','refs/remotes/origin','refs/heads','refs/tags').decode().splitlines():
                name,sha=line.split(' ',1)
                if name=='refs/remotes/origin/HEAD':continue
                refs[name]=sha
            commits={}
            trees={}
            for line in git('log','--all','--format=%H %T %P').decode().splitlines():
                commit,tree,*parents=line.split()
                commits[commit]={'tree':tree,'parents':parents}
                if tree in trees:continue
                rows=entries(tree); trees[tree]=rows
                for p,(sha,mode) in rows.items():
                    if sha in objects or any(x['blob']==sha for x in excluded):continue
                    data=git('cat-file','blob',sha)
                    if not safe(p,data):
                        excluded.append({'path':p,'blob':sha,'reason':'safety scan requires review'});continue
                    dest='history/objects/'+sha
                    put(z,dest,data);objects[sha]=dest
            manifest={'schema':1,'refs':refs,'commits':commits,'trees':trees,'objects':objects,'excluded':excluded,'note':'Git commit and tree identity recorded; no author/email/commit messages or Git config. Object bytes keyed by original SHA. Current tree files reused, no duplicate historical objects.'}
            put(z,'history/manifest.json',json.dumps(manifest,ensure_ascii=False,separators=(',',':')).encode())
        report={'version':'1.0','head':head,'quick':quick,'source_files_in_checkout':len(current),'included_current':current_count,'history_unique_objects':len(objects),'history_refs':refs,'excluded':excluded,'checks':'Known token, key, bearer/JWT, cookie and file type patterns; synthetic HAR structure validation. This is not proof against all possible privacy/third-party risks; only existing public project assets and authorised self-written code included. Never add private unredacted captures.'}
        put(z,'EXPORT-REPORT.json',json.dumps(report,ensure_ascii=False,indent=2).encode())
        z.writestr('SHA256SUMS.txt',''.join(f'{h}  {name}\n' for name,h in sorted(checks.items())))
    print(json.dumps({'file':str(output),'size':output.stat().st_size,'sha256':sha256(output.read_bytes()),'checked_files':len(checks),**report},ensure_ascii=False))
def restore(archive,commit,out):
    out=Path(out).resolve()
    if out.exists() and any(out.iterdir()):raise ValueError('Output directory must be empty')
    out.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(archive) as z:
        manifest=json.loads(z.read('history/manifest.json'))
        tree=manifest['trees'][manifest['commits'][commit]['tree']]
        missing=[]
        for path,(sha,mode) in tree.items():
            p=PurePosixPath(path)
            if p.is_absolute() or '..' in p.parts or '.git' in p.parts:raise ValueError('unsafe restore path')
            src=manifest['objects'].get(sha)
            if not src:missing.append(path);continue
            data=z.read(src)
            blob=hashlib.sha1(('blob '+str(len(data))+'\0').encode()+data).hexdigest()
            if blob!=sha:raise ValueError('Object mismatch '+sha)
            dst=out/path;dst.parent.mkdir(parents=True,exist_ok=True);dst.write_bytes(data);dst.chmod(0o755 if mode=='100755' else 0o644)
        print(json.dumps({'restored_commit':commit,'files':len(tree)-len(missing),'missing':missing},ensure_ascii=False))
def verify(archive):
    with zipfile.ZipFile(archive) as z:
        seen=set()
        for l in z.read('SHA256SUMS.txt').decode().splitlines():
            expected,path=l.split('  ',1)
            if sha256(z.read(path))!=expected:raise ValueError('Checksum mismatch '+path)
            seen.add(path)
        if len(z.namelist())!=len(set(z.namelist())) or set(z.namelist())!=seen|{'SHA256SUMS.txt'}:raise ValueError('Unlisted ZIP member')
        print('verified', len(seen), 'SHA256 entries')
if __name__=='__main__':
    p=argparse.ArgumentParser()
    s=p.add_subparsers(dest='cmd',required=True)
    a=s.add_parser('export');a.add_argument('output');a.add_argument('--quick',action='store_true')
    v=s.add_parser('verify');v.add_argument('archive')
    r=s.add_parser('restore');r.add_argument('archive');r.add_argument('commit');r.add_argument('output')
    args=p.parse_args()
    if args.cmd=='export':export(Path.cwd(),args.output,args.quick)
    elif args.cmd=='verify':verify(args.archive)
    else:restore(args.archive,args.commit,args.output)
