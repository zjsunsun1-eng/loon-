#!/usr/bin/env python3
"""Mandatory Loon purification evidence gate. Standard library + jq. Local private evidence only."""
import argparse,base64,collections,datetime,hashlib,json,pathlib,re,subprocess,sys,urllib.parse
P=pathlib.Path
POLICY='2027-01-02-module-first-v1'
def require(ok,code):
    if not ok: raise ValueError(code)
def sha(b): return hashlib.sha256(b).hexdigest()
def sha1(b): return hashlib.sha1(b).hexdigest()
def readj(p): return json.loads(P(p).read_bytes())
def dump(x): return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
def load_har(path,digest):
    b=P(path).read_bytes(); require(sha(b)==digest,'HAR_SHA_MISMATCH')
    h=json.loads(b); e=h.get('log',{}).get('entries')
    require(isinstance(e,list) and e and all(isinstance(i,dict) and 'request' in i and 'response' in i for i in e),'HAR_INCOMPLETE_OR_INDEX_ONLY')
    return e
def original(e):
    r=e['response']; o=r.get('_loonOriginal')
    if o is None:
        # Loon's explicit unmodified marker is necessary; ordinary standard HAR needs a captured no-rewrite assertion.
        require(e.get('_loon',{}).get('modifiedResponse') is False,'ORIGINAL_RESPONSE_UNPROVEN')
        o=r
    c=o.get('content',{}); t=c.get('text')
    require(isinstance(t,str) and t!='','ORIGINAL_BODY_MISSING')
    if c.get('encoding')=='base64': b=base64.b64decode(t,validate=True)
    else:
        require(c.get('encoding') in (None,'','utf-8'),'UNSUPPORTED_ENCODING'); b=t.encode()
    # JSON parse verifies complete original object, never cope with truncated or omitted body.
    return o,b
def parts(pointer):
    require(isinstance(pointer,str) and pointer.startswith('/'),'POINTER_REQUIRED')
    return [v.replace('~1','/').replace('~0','~') for v in pointer[1:].split('/')]
def get(o, path):
    for k in path:o=o[int(k)] if isinstance(o,list) else o[k]
    return o
def remove(o,p):
    q=get(o,p[:-1]); k=p[-1]
    if isinstance(q,list):del q[int(k)]
    else:del q[k]
def change(o,p,v):
    q=get(o,p[:-1]);k=p[-1]
    if isinstance(q,list):q[int(k)]=v
    else:q[k]=v
def rules(b):
    sect=''; out=[]
    for l in b.decode('utf-8-sig').splitlines():
        l=l.strip()
        if l.startswith('[') and l.endswith(']'): sect=l;continue
        if sect in ('[Rewrite]','[Script]','[Rule]','[MITM]','[MitM]') and l and not l.startswith(('#',';','//')):
            out.append((sect,l))
    return out
def key(x): return sha(dump(x))
def parse_route(line):
    # Deliberately limited condition parser. Unsupported conditions fail closed, rather than emulate incorrectly.
    m=re.fullmatch(r'response if \$\{([A-Za-z0-9_]+)\} == true(?: && \$\{request.method\} == "([A-Z]+)")? && \$\{url\} ~= /(.+)/ && \$\{response.status\} == (\d+) then response\.json\.jq\((.+)\)',line)
    require(m,'UNSUPPORTED_RULE_ADAPTER')
    return m
def route_matches(m,e,r):
    return (not m[2] or e['request']['method']==m[2]) and int(m[4])==r['status'] and re.search(m[3],e['request']['url']) is not None
def verify_route(line,e,r):
    m=parse_route(line)
    require(route_matches(m,e,r),'RULE_ROUTE_MISMATCH')
    return m[1],json.loads(m[5])
def jq(expr,raw):
    p=subprocess.run(['jq','-c',expr],input=raw,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=20)
    require(p.returncode==0,'REPLAY_EXECUTION_FAILED')
    return json.loads(p.stdout)
def verify_switches(before,after,allowed_removed=()):
    def switches(b):
        return {m[1]:m[2] for l in b.decode('utf-8-sig').splitlines() if (m:=re.match(r'^([A-Za-z0-9_]+)\s*=\s*switch,(true|false)(?:,|$)',l))}
    a,b=switches(before),switches(after)
    require(set(a)-set(b)==set(allowed_removed) and all(b.get(k)==v for k,v in a.items() if k not in allowed_removed),'EXISTING_SWITCH_CHANGED')
    require(all(k not in b and ('${'+k+'}').encode() not in after for k in allowed_removed),'RESTORED_SWITCH_STILL_REFERENCED')
    return b
def mitm_extension(old,new):
    # ONLY a literal appended hostname in the existing single host list.
    a=[l for sec,l in old if sec in ('[MITM]','[MitM]')]
    b=[l for sec,l in new if sec in ('[MITM]','[MitM]')]
    if a==b:return set()
    require(len(a)==len(b)==1,'MITM_SCOPE_CHANGE')
    def names(line):
        require(line.startswith('hostname = '),'MITM_SCOPE_CHANGE')
        values=[h.strip() for h in line[len('hostname = '):].split(',')]
        require(len(set(values))==len(values) and all(re.fullmatch(r'[A-Za-z0-9.-]+',h) and '.' in h for h in values),'MITM_NONLITERAL_HOST')
        return values
    before,after=names(a[0]),names(b[0])
    require(after[:len(before)]==before and len(after)>len(before),'MITM_EXISTING_SCOPE_CHANGED')
    return set(after[len(before):])
def verify(manifest,root):
    require(manifest.get('policy')==POLICY,'WRONG_POLICY')
    require(manifest.get('mode')=='production','NOT_PRODUCTION_MANIFEST')
    require(manifest.get('device_status') in ('pending','verified','failed'),'DEVICE_STATUS_REQUIRED')
    require(manifest['device_status']!='failed','KNOWN_DEVICE_FAILURE')
    require(manifest['device_status']!='verified' or manifest.get('device_evidence'),'DEVICE_EVIDENCE_REQUIRED')
    require(re.fullmatch('[0-9a-f]{40}',manifest.get('source_commit','')),'SOURCE_COMMIT_REQUIRED')
    require(manifest.get('previous_deployment'),'ROLLBACK_BASELINE_REQUIRED')
    # Only target assets; require explicit exact before and after hashes, do not trust a passed flag.
    assets=manifest['assets']; require(isinstance(assets,list) and assets,'ASSETS_MISSING')
    names=set(); expected_rules={}; old_rules={}; asset_out=[]; switch_maps={};mitm_required=set();mitm_proven=set()
    for a in assets:
        name=a['name'];require(P(name).name==name and name not in names and name.endswith(('.plugin','.js')),'INVALID_ASSET');names.add(name)
        before=(root/a['before']).read_bytes() if a.get('before') else b''
        after=(root/a['after']).read_bytes()
        require(sha(before)==a['before_sha256'] and sha(after)==a['after_sha256'],'ASSET_HASH_MISMATCH')
        require(before!=after,'UNCHANGED_ASSET')
        require(name.endswith('.plugin'),'UNSUPPORTED_SCRIPT_ADAPTER')
        restored_switches={z["switch"] for z in manifest.get("restorations",[]) if z["asset"]==name};switch_maps[name]=verify_switches(before,after,restored_switches);old=rules(before);new=rules(after);oc=collections.Counter(old);nc=collections.Counter(new)
        require(all(v==1 for v in nc.values()),'DUPLICATE_RULE')
        added_hosts=mitm_extension(old,new)
        if added_hosts:mitm_required.update((name,h) for h in added_hosts);oc=collections.Counter(x for x in old if x[0] not in ('[MITM]','[MitM]'));nc=collections.Counter(x for x in new if x[0] not in ('[MITM]','[MitM]'))
        common=set(oc)&set(nc);require([x for x in old if x in common]==[x for x in new if x in common],'UNCHANGED_RULE_ORDER_CHANGED')
        for item,n in (nc-oc).items():expected_rules[(name,key(item))]=item
        for item,n in (oc-nc).items():old_rules[(name,key(item))]=item
        asset_out.append(dict(file=name,sha=sha1(after),size=len(after),sha256=sha(after),previous_sha=sha1(before) if before else None))
    require(expected_rules,'NO_TESTABLE_RULE_CHANGE')
    caps={}
    for c in manifest['captures']:
        require(c['id'] not in caps and c.get('upload_time'),'CAPTURE_ID_OR_TIME')
        caps[c['id']]=load_har(root/c['file'],c['sha256'])
    require(caps,'ORIGINAL_HAR_REQUIRED')
    # Reload the opening receipt and actual norm documents; self-reported checkboxes are not accepted.
    from preflight import MANDATORY
    pf=readj(root/manifest['preflight'])
    require(pf.get('policy')==POLICY and pf.get('source_commit')==manifest['source_commit'],'STALE_PREFLIGHT')
    require(manifest.get('target_docs') and all(x in pf['docs'] for x in (*MANDATORY,*manifest['target_docs'])),'MISSING_POLICY_READ')
    docroot=root/manifest['docs_root']
    require(all(sha((docroot/k).read_bytes())==v for k,v in pf['docs'].items()),'POLICY_DOCUMENT_CHANGED')
    actual={c['id']:(c['sha256'],len(caps[c['id']]),c['upload_time']) for c in manifest['captures']}
    require(actual=={c['id']:(c['sha256'],c['entries'],c['upload_time']) for c in pf['captures']},'CAPTURE_PREFLIGHT_MISMATCH')
    seen=set(); covered=set(); replaced=set(); report=[]
    for change_spec in manifest['changes']:
        ident=(change_spec['asset'],change_spec['rule_sha256'])
        require(ident in expected_rules and ident not in seen,'RULE_SCOPE_OR_DUPLICATE');seen.add(ident)
        section,line=expected_rules[ident];require(section=='[Rewrite]','UNSUPPORTED_RULE_ADAPTER')
        route_prefix=line.split(' then ')[0]
        for old_id in change_spec.get('replaces',[]):
            k=(ident[0],old_id); require(k in old_rules and old_rules[k][1].split(' then ')[0]==route_prefix,'OLD_RULE_CHANGE_UNPROVEN');replaced.add(k)
        strategy=change_spec['strategy'];require(strategy in ('module','dedicated_endpoint','field'),'STRATEGY_REQUIRED')
        require(change_spec.get('structure_evidence'),'STRUCTURE_EVIDENCE_REQUIRED')
        if strategy=='field': require(change_spec.get('module_unavailable_reason'),'FIELD_EXCEPTION_REASON_REQUIRED')
        positives=0; negatives=0; protected=0; seen_cases=set(); positive_hosts=set(); positive_paths=set()
        for case in change_spec['cases']:
            ci=case['capture'];n=case['entry'];require(ci in caps and type(n) is int and 0<=n<len(caps[ci]),'HAR_ENTRY_MISSING')
            require((ci,n) not in seen_cases,'DUPLICATE_CASE');seen_cases.add((ci,n))
            e=caps[ci][n];r,raw=original(e);sw,expr=verify_route(line,e,r);require(sw in switch_maps[ident[0]],'SWITCH_UNDECLARED')
            require(case.get('route')==urllib.parse.urlsplit(e['request']['url']).netloc+urllib.parse.urlsplit(e['request']['url']).path and case['method']==e['request']['method'],'CAPTURE_ROUTE_MISMATCH')
            source=json.loads(raw);want=json.loads(raw);targets=case.get('targets',[])
            if targets:
                positives+=1
                u=urllib.parse.urlsplit(e['request']['url']);positive_hosts.add(u.netloc);positive_paths.add(u.path)
                # Match an exact escaped literal hostname at the start of an anchored HTTPS rule.
                if (ident[0],u.hostname) in mitm_required:
                    m=parse_route(line);host_prefix=re.escape(u.hostname)
                    if (u.scheme=='https' and e.get('_loon',{}).get('mitmHost')==u.hostname and m[3].startswith(r'^https?:\/\/'+host_prefix+r'\/')):
                        mitm_proven.add((ident[0],u.hostname))
                paths=[]
                for t in targets:
                    path=parts(t['pointer']) if t['pointer'] else [];require(path or strategy=='dedicated_endpoint','ROOT_ONLY_DEDICATED_ENDPOINT');v=get(source,path)
                    require(sha(dump(v))==t['value_sha256'],'MODULE_IDENTITY_MISMATCH')
                    require(t.get('evidence') and t.get('observed_type') and t.get('proof'),'MODULE_STRUCTURE_UNPROVEN')
                    for proof in t['proof']:
                        pp=parts(proof['pointer'])
                        require(pp[:len(path)]==path,'STRUCTURE_PROOF_OUTSIDE_MODULE')
                        require(sha(dump(get(source,pp)))==proof['value_sha256'],'STRUCTURE_PROOF_MISMATCH')
                    require(path not in paths and not any(path[:len(q)]==q or q[:len(path)]==path for q in paths),'OVERLAPPING_TARGETS');paths.append(path)
                    if strategy=='module':require(isinstance(v,(dict,list)) and t.get('operation')=='remove','NOT_WHOLE_MODULE')
                    else:require(t.get('operation') in ('remove','replace'),'OPERATION_UNKNOWN')
                # Independent expected transformation, not an expected-output fixture generated by candidate.
                for t in sorted(targets,key=lambda t: ([str(x).zfill(12) if str(x).isdigit() else str(x) for x in (parts(t['pointer']) if t['pointer'] else [])]),reverse=True):
                    path=parts(t['pointer']) if t['pointer'] else []
                    if not path:
                        require(t['operation']=='replace','ROOT_REPLACEMENT_REQUIRED');want=t['replacement'];continue
                    if t['operation']=='remove':remove(want,path)
                    else:change(want,path,t['replacement'])
                require(want!=source,'NO_TARGET_REMOVED')
                if change_spec.get('scope_controls'):
                    # Scope controls permit the prior homogeneous array form, or
                    # an explicitly dedicated pure object whose every top-level
                    # module is independently proved and removed.
                    if change_spec.get('scope_control_shape')=='whole_object_modules':
                        require(strategy=='module' and isinstance(source,dict) and source and
                            all(isinstance(v,(dict,list)) and v for v in source.values()),'SCOPE_CONTROL_OBJECT_NOT_MODULES')
                        require({tuple(parts(t['pointer'])) for t in targets}=={(k,) for k in source}
                            and all(t['operation']=='remove' and any(len(parts(q['pointer']))>1 for q in t['proof']) for t in targets)
                            and want=={},'SCOPE_CONTROL_PARTIAL_OBJECT')
                    else:
                        require(not change_spec.get('scope_control_shape'),'SCOPE_CONTROL_SHAPE_UNKNOWN')
                        require(isinstance(source,dict) and len(source)==1,'SCOPE_CONTROL_MIXED_RESPONSE')
                        k,arr=next(iter(source.items()))
                        require(isinstance(arr,list) and arr and strategy=='module' and
                            {tuple(parts(t['pointer'])) for t in targets}=={(k,str(i)) for i in range(len(arr))}
                            and want=={k:[]},'SCOPE_CONTROL_PARTIAL_ARRAY')

            else:negatives+=1
            # Protect independent normal business examples, verified as part of the complete object comparison.
            for p in case.get('protected',[]):
                pp=parts(p['pointer']);require(sha(dump(get(source,pp)))==p['value_sha256'],'PROTECTION_SOURCE_MISMATCH')
                qp=parts(p.get('after_pointer',p['pointer']));require(sha(dump(get(want,qp)))==p['value_sha256'],'NORMAL_BUSINESS_LOST')
                if targets: protected+=1
            out=jq(expr,raw);require(out==want,'FULL_RESPONSE_DIFF_MISMATCH')
            require(jq(expr,dump(out))==out,'IDEMPOTENCE_FAILED')
            # condition parser proved switch=true; switch=false means this exact route is not executed.
            report.append(dict(asset=ident[0],rule=ident[1],capture=ci,entry=n,route=case['route'],removed=len(targets),kind='original',switch=sw))
        require(positives>0,'NO_REAL_POSITIVE')
        # A dedicated all-ad interface may have no business sibling. For a capture containing
        # only whole promotional modules on a narrowly scoped route, verify every real matching
        # original response plus TWO different same-host real normal business endpoints actually
        # excluded by the candidate route. This does not replace same-route evidence when it exists.
        controls=change_spec.get('scope_controls',[])
        if controls:
            require(strategy in ('module','dedicated_endpoint') and change_spec.get('scope_control_reason'),'SCOPE_CONTROL_REASON_REQUIRED')
            require(not (negatives or protected),'SCOPE_CONTROLS_NOT_NEEDED')
            matcher=parse_route(line);matched=set()
            for ci,entries in caps.items():
                for n,e in enumerate(entries):
                    r=e['response'].get('_loonOriginal') or e['response']
                    if route_matches(matcher,e,r):matched.add((ci,n))
            require(matched==seen_cases,'INCOMPLETE_MATCHING_HAR_COVERAGE')
            control_paths=set();control_seen=set()
            for c in controls:
                ci,n=c['capture'],c['entry'];require(ci in caps and type(n) is int and 0<=n<len(caps[ci]),'HAR_ENTRY_MISSING')
                require((ci,n) not in control_seen and (ci,n) not in seen_cases,'DUPLICATE_SCOPE_CONTROL');control_seen.add((ci,n))
                e=caps[ci][n];r,b=original(e);u=urllib.parse.urlsplit(e['request']['url'])
                require(u.netloc in positive_hosts and u.path not in positive_paths and not route_matches(matcher,e,r) and e['request']['method']=='GET' and r['status']==200,'SCOPE_CONTROL_NOT_EXCLUDED_BUSINESS')
                require(c.get('route')==u.netloc+u.path and c.get('method')==e['request']['method'] and c.get('business_evidence'),'SCOPE_CONTROL_ROUTE_MISMATCH')
                obj=json.loads(b);require(c.get('protected'),'SCOPE_CONTROL_PROTECTION_REQUIRED')
                for q in c['protected']:
                    pp=parts(q['pointer']);require(sha(dump(get(obj,pp)))==q['value_sha256'],'SCOPE_CONTROL_HASH_MISMATCH')
                # The matcher is false so no response transform executes, full response is unchanged.
                control_paths.add(u.path);report.append(dict(asset=ident[0],rule=ident[1],capture=ci,entry=n,route=c['route'],removed=0,kind='original_scope_excluded',switch=matcher[1]))
            require(len(control_paths)>=2,'INSUFFICIENT_REAL_SCOPE_CONTROLS')
        require(negatives>0 or protected>0 or bool(controls),'NO_REAL_BUSINESS_NEGATIVE')
        covered.add(ident)
    # Explicit cancellation restores real captured business data; no synthetic
    # or unaudited removal of a rule or its switch is allowed.
    restore_seen=set()
    for spec in manifest.get('restorations',[]):
        ident=(spec['asset'],spec['rule_sha256']);require(ident in old_rules and ident not in replaced,'RESTORATION_RULE_NOT_REMOVED')
        section,line=old_rules[ident];require(section=='[Rewrite]' and spec.get('reason'),'RESTORATION_REASON_REQUIRED')
        matcher=parse_route(line);sw=matcher[1];require(sw==spec['switch'] and sw not in switch_maps[ident[0]],'RESTORATION_SWITCH_MISMATCH')
        # The whole capture must be covered for this old route, including any
        # non-target case; no bypass for unproved old rule removals.
        matched={(ci,n) for ci,entries in caps.items() for n,e in enumerate(entries) if route_matches(matcher,e,e['response'].get('_loonOriginal') or e['response'])}
        seen_restore=set();pos=0
        for case in spec['cases']:
            ci,n=case['capture'],case['entry'];require((ci,n) in matched and (ci,n) not in seen_restore,'RESTORATION_CAPTURE_MISMATCH');seen_restore.add((ci,n))
            e=caps[ci][n];r,raw=original(e);source=json.loads(raw);want=json.loads(raw);targets=case['targets']
            u=urllib.parse.urlsplit(e['request']['url']);require(case['route']==u.netloc+u.path and case['method']==e['request']['method'],'RESTORATION_ROUTE_MISMATCH')
            paths=[]
            for t in targets:
                pp=parts(t['pointer']);require(pp not in paths and not any(pp[:len(p)]==p or p[:len(pp)]==pp for p in paths),'RESTORATION_OVERLAP');paths.append(pp)
                require(t.get('operation')=='remove' and t.get('evidence') and t.get('observed_type') and t.get('proof') and sha(dump(get(source,pp)))==t['value_sha256'],'RESTORATION_TARGET_UNPROVEN')
                for q in t['proof']:
                    qp=parts(q['pointer']);require(qp[:len(pp)]==pp and sha(dump(get(source,qp)))==q['value_sha256'],'RESTORATION_STRUCTURE_UNPROVEN')
            for pp in sorted(paths,key=lambda p:[str(x).zfill(12) if str(x).isdigit() else x for x in p],reverse=True):remove(want,pp)
            require(jq(json.loads(matcher[5]),raw)==want,'RESTORATION_OLD_EFFECT_UNPROVEN')
            if targets:
                pos+=1;require(case.get('protected'),'RESTORATION_BUSINESS_PROTECTION_REQUIRED')
            for a in case.get('protected',[]):
                qp=parts(a['pointer']);require(sha(dump(get(source,qp)))==a['value_sha256'] and sha(dump(get(want,parts(a.get('after_pointer',a['pointer'])))))==a['value_sha256'],'RESTORATION_BUSINESS_PROTECTION_FAILED')
            report.append(dict(asset=ident[0],rule=ident[1],capture=ci,entry=n,route=case['route'],restored=len(targets),kind='original_restore',switch=sw))
        require(pos>0 and seen_restore==matched,'RESTORATION_INCOMPLETE_CAPTURE')
        replaced.add(ident);restore_seen.add((ident[0],sw))
    require(restore_seen=={(x['asset'],x['switch']) for x in manifest.get('restorations',[])},'RESTORATION_UNPROVEN')
    require(covered==set(expected_rules) and replaced==set(old_rules),'UNCOVERED_RULE_DIFF')
    require(mitm_required==mitm_proven,'MITM_ADDITION_WITHOUT_REAL_POSITIVE')
    inv=manifest.get('inventory');require(isinstance(inv,dict) and inv,'BASELINE_INVENTORY_REQUIRED')
    require(all(P(n).name==n and re.fullmatch('[a-f0-9]{40}',h) for n,h in inv.items()),'BAD_INVENTORY')
    for a in asset_out: require(inv.get(a['file'])==a['previous_sha'],'LIVE_BASELINE_MISMATCH')
    files={n:{'file':n,'sha':v} for n,v in inv.items()}
    for a in asset_out:files[a['file']]={k:a[k] for k in ('file','sha','size')}
    return dict(policy=POLICY,docs_git_sha={k:sha1(b'blob '+str(len((docroot/k).read_bytes())).encode()+b'\0'+(docroot/k).read_bytes()) for k in pf['docs']},decision='PASS',device_status=manifest['device_status'],source_commit=manifest['source_commit'],previous_deployment=manifest['previous_deployment'],manifest_sha256=sha(dump(manifest)),assets=asset_out,cases=report,files=list(files.values()))
def main():
    ap=argparse.ArgumentParser();ap.add_argument('manifest');ap.add_argument('--root',default='.');ap.add_argument('--out');args=ap.parse_args()
    # stale successful output never survives a failed new run.
    if args.out:P(args.out).unlink(missing_ok=True)
    try:
        output=verify(readj(args.manifest),P(args.root))
        if args.out:P(args.out).write_bytes(dump(output)+b'\n')
        print(json.dumps({'decision':'PASS','rules':len({x['rule'] for x in output['cases']}),'replays':len(output['cases']),'device_status':output['device_status']},ensure_ascii=False))
    except Exception as e:
        # No request URLs with query, bodies, private data or traceback.
        code=str(e) if re.fullmatch('[A-Z0-9_]+',str(e)) else type(e).__name__
        print(json.dumps({'decision':'BLOCK','reason':code},ensure_ascii=False),file=sys.stderr);sys.exit(1)
if __name__=='__main__':main()
