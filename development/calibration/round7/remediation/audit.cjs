'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const pins=require('../pins.json');
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const allowed=new Set(['request.method','response.status']);

function conditions(source){
  const atom=/\s*\$\{([^}]+)\}\s*(==|~=)\s*(\/(?:\\.|[^/\\\r\n])+\/[a-z]*|"(?:\\.|[^"\\])*"|true|false|\d+)\s*/y;
  let i=0;const out=[];
  while(i<source.length){
    atom.lastIndex=i;const m=atom.exec(source);if(!m)return null;
    const [,key,op,v]=m; i=atom.lastIndex;
    if(op==='~='){
      if(key!=='url'||v[0]!=='/')return null;
      const end=v.lastIndexOf('/'),flags=v.slice(end+1);
      if(!['','i'].includes(flags))return null;
      try{out.push({key,regex:new RegExp(v.slice(1,end),flags)});}catch{return null;}
    }else{
      if(key==='url'||v[0]==='/')return null;
      try{const val=JSON.parse(v);if(!allowed.has(key)&&typeof val!=='boolean')return null;out.push({key,val});}catch{return null;}
    }
    if(i===source.length)break;
    if(source.slice(i,i+2)!=='&&')return null;
    i+=2;if(i>=source.length)return null;
  }
  return out.some(t=>t.key==='url')?out:null;
}
function behavior(text,section,phase){
 const m=/^([\w.]+)\(/.exec(text);if(!m)return null;
 let i=m[0].length,depth=1,quoted=false,esc=false;
 for(;i<text.length&&depth;i++){
  const c=text[i];if(quoted){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')quoted=false;continue;}
  if(c==='"')quoted=true;else if(c==='(')depth++;else if(c===')')depth--;
 }
 if(depth!==0)return null;
 const tail=text.slice(i).trim(),n=m[1];
 if(section==='Script'){
  if(n!=='script'||(tail&&!/^with\s+(?:(?:requires_body=(?:true|false)|timeout=\d+|tag="(?:\\.|[^"\\])*")(?:,\s*|$))+$/.test(tail)))return null;
  return phase+'-script-'+(/\brequires_body=true\b/.test(tail)?'body':'header');
 }
 if(tail)return null;
 if(/^response\.(?:json\.jq|body\.(?:replace|mock))$/.test(n))return n.endsWith('mock')?'terminal':'response-rewrite-body';
 if(/^(request|response)\.header\.(?:set|del|replace)$/.test(n)&&n.startsWith(phase+'.'))return phase+'-rewrite-header';
 if(phase==='request'&&/^(?:reject_array|reject_dict|reject)$/.test(n))return 'terminal';
 return null;
}
function parse(source){
 let sec='';const switches=Object.create(null),rules=[],hosts=new Set(),issues=[];
 for(const [i,line] of source.split(/\r?\n/).entries()){
  const t=line.trim(),ln=i+1;
  if(!t||/^[#;]/.test(t))continue;
  if(/^\[[^\]]+\]$/.test(t)){sec=t.slice(1,-1);continue;}
  if(sec==='Argument'){
   const a=/^([\w-]+)\s*=\s*switch\s*,\s*(true|false)(?:\s*,|$)/.exec(t);
   if(!a||Object.hasOwn(switches,a[1])){if(a)switches[a[1]]=null;issues.push({ln,section:sec});}
   else switches[a[1]]=a[2]==='true';
  }
  if(sec==='MITM'){
   const m=/^hostname\s*=\s*(.*)$/.exec(t);
   if(!m){issues.push({ln,section:sec});continue;}
   for(const raw of m[1].split(',')){
    const n=raw.trim().toLowerCase();
    if(/^(?:[a-z0-9-]+\.)*[a-z0-9-]+$/.test(n))hosts.add(n);
    else if(n)issues.push({ln,section:sec});
   }
  }
  if(sec!=='Rewrite'&&sec!=='Script')continue;
  let clauses=null,phase=null,kind=null;
  const m=/^(request|response) if (.+?) then (.+)$/.exec(t);
  if(m){phase=m[1];clauses=conditions(m[2]);kind=behavior(m[3],sec,phase);}
  else if(sec==='Script'){
   const m=/^http-(request|response)\s+(\S+)\s+script-path=(\S+)(?:\s+(.+))?$/.exec(t);
   if(m&&(!m[4]||/^(?:requires-body=(?:true|false),?\s*|timeout=\d+,?\s*|tag=[^,]+,?\s*)+$/.test(m[4]))){
    phase=m[1];
    try{clauses=[{key:'url',regex:new RegExp(m[2])}];kind=phase+'-script-'+(/\brequires-body=true\b/.test(m[4]??'')?'body':'header');}catch{}
   }
  }else{
   const m=/^(\^\S+)\s+(?:url\s+)?(reject(?:-200|-array|-dict)?)$/.exec(t);
   if(m)try{phase='request';clauses=[{key:'url',regex:new RegExp(m[1])}];kind='terminal';}catch{}
  }
  if(!kind||!clauses){issues.push({ln,section:sec});kind='unknown';clauses=null;}
  rules.push({ln,section:sec,phase,kind,clauses});
 }
 return {switches,hosts:[...hosts],rules,issues};
}
function inventory(dir){
 const out=Object.create(null);
 for(const p of pins){
  const raw=fs.readFileSync(path.join(dir,p.file));
  const git=crypto.createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex');
  if(git!==p.blob)throw Error('Pinned source mismatch: '+p.id);
  out[p.id]={...p,...parse(raw.toString('utf8'))};
 }
 return out;
}
function match(rule,req,opts,version){
 if(opts?.enabled===false)return 'inactive';
 if(!rule.clauses)return 'unknown';
 let pending=opts?.enabled!==true||opts?.blob!==version.blob;
 for(const t of rule.clauses){
  if(t.regex){
   if(typeof req.url!=='string'||req.url.length>2048){pending=true;continue;}
   if(!t.regex.test(req.url))return 'no-match';
  }else{
   const val=t.key==='request.method'?req.method:t.key==='response.status'?req.status:opts?.switches?.[t.key];
   if(typeof val!==typeof t.val){pending=true;continue;}
   if(val!==t.val)return 'no-match';
  }
 }
 return pending?'unknown':'potential';
}
function diagnose(c,versions){
 if(!obj(c))return {id:null,conclusion:'insufficient',next:'obtain-exchange-record'};
 const r=obj(c.request)?c.request:{};
 const exchangeValid=typeof c.id==='string'&&c.id.trim().length>0;
 const log=exchangeValid&&obj(c.logs)&&c.logs.exchangeId===c.id?c.logs:null;
 const shape=exchangeValid&&obj(c.shape)&&c.shape.exchangeId===c.id?c.shape:null;
 const structural=shape?{mode:['full','delta'].includes(shape.mode)?shape.mode:'unknown',
   targetBefore:typeof shape.targetBefore==='boolean'?shape.targetBefore:null,
   targetAfter:typeof shape.targetAfter==='boolean'?shape.targetAfter:null,
   modifiedResponse:typeof shape.modifiedResponse==='boolean'?shape.modifiedResponse:null}:null;
 const usable=xs=>Array.isArray(xs)&&[...xs].every(x=>typeof x==='string');
 const rew=usable(log?.rewrite)?log.rewrite:null,scr=usable(log?.scripts)?log.scripts:null;
 let host;try{const url=new URL(r.url);if(['http:','https:'].includes(url.protocol))host=url.hostname;}catch{}
 const requestKnown=!!host&&typeof r.method==='string'&&r.method.trim().length>0&&Number.isInteger(r.status)&&r.status>=100&&r.status<=599;
 const supplied=obj(c.profiles),entries=supplied?Object.entries(c.profiles):[];
 const coverage={state:!supplied?'missing':!entries.length?'explicit-empty':'complete',unverified:[],disabled:[]};
 const rows=[],mitm=[];let contradictoryLog=false;
 for(const [key,opts] of entries){
  const v=Object.hasOwn(versions,key)?versions[key]:null;
  if(obj(opts)&&opts.enabled===false){
   coverage.disabled.push(key);
   if(v&&opts.blob===v.blob&&v.rules.some(rule=>(rule.section==='Script'?scr:rew)?.includes(key+':'+rule.ln)))contradictoryLog=true;
   continue;
  }
  if(!v||!obj(opts)||opts.enabled!==true||opts.blob!==v.blob)coverage.unverified.push(key);
  if(!v){mitm.push({id:key,configured:'unknown'});continue;}
  mitm.push({id:key,configured:!host?'unknown':v.hosts.includes(host)?'listed':v.issues.some(x=>x.section==='MITM')?'unknown':'not-listed'});
  for(const rule of v.rules){
   const ref=key+':'+rule.ln,state=match(rule,r,opts,v);
   const logged=(rule.section==='Script'?scr:rew)?.includes(ref)??null;
   if(state==='no-match'&&logged===true&&opts?.enabled===true&&opts.blob===v.blob)contradictoryLog=true;
   if(!['no-match','inactive'].includes(state)||logged===true)rows.push({ref,kind:rule.kind,state,logged});
  }
 }
 if(coverage.unverified.length)coverage.state='partial';
 const potential=k=>rows.filter(x=>x.kind===k&&x.state==='potential');
 const body=potential('response-rewrite-body'), rs=rows.filter(x=>/^response-script-/.test(x.kind)&&x.state==='potential');
 const knownBodyLogged=body.some(x=>x.logged===true),knownScriptLogged=rs.some(x=>x.logged===true);
 const conflictingObservations=knownBodyLogged&&knownScriptLogged;
 const risks=[];
 if(['missing','partial'].includes(coverage.state))risks.push('plugin-configuration-coverage-incomplete');
 if(contradictoryLog)risks.push('recorded-rule-inconsistent-with-verified-configuration');
 if(rows.some(x=>x.state==='unknown'))risks.push('unsupported-or-unverified-rule');
 if(rs.length>1)risks.push('multiple-eligible-response-scripts-check-effective-order');
 if(potential('request-script-header').length||potential('request-script-body').length)risks.push('preserve-request-navigation-and-headers');
 if(body.length>1)risks.push('verify-order-and-non-target-list-fields');
 if(shape?.duplicates===true)risks.push('duplicate-keys-no-rewrite');
 if(shape?.precisionVerified!==true)risks.push('verify-raw-numeric-tokens-and-navigation');
 let conclusion='insufficient',next='obtain-same-exchange-logs-and-effective-switches';
 if(!exchangeValid){conclusion='insufficient';next='attach-valid-exchange-id';}
 else if(!requestKnown){conclusion='insufficient';next='obtain-request-method-url-and-status';}
 else if(r.status===304){conclusion='no-fresh-body';next='capture-fresh-full-response-with-cache-evidence';}
 else if(c.mitm===false){conclusion='not-decrypted';next='check-host-and-mitm-without-expanding-scope';}
 else if(shape?.duplicates===true){conclusion='ambiguous-body';next='verify-raw-keys-and-fail-open';}
 else if(shape?.mode==='delta'&&shape?.empty===true){conclusion='empty-delta-only';next='capture-fresh-full-response-with-cursor';}
 else if(c.mitm===true&&(conflictingObservations||contradictoryLog)){conclusion='inconsistent-logs';next='check-event-provenance-and-effective-rule-order';}
 else if(c.mitm===true&&knownBodyLogged&&rs.length&&scr?.length===0&&shape?.modifiedResponse===true){
  conclusion='body-conflict-supported';next='isolate-same-response-body-rewrite';
 }else if(c.mitm===true&&knownScriptLogged){
  conclusion='script-recorded';next=structural?.targetAfter===null||!structural?'obtain-paired-original-and-rewritten-structure':'compare-paired-body-and-ui';
 }else if(c.mitm===true&&body.length&&rs.length){
  conclusion='potential-competition';next='verify-actual-body-rewrite-and-script-logs-on-same-exchange';
 }else if(['missing','partial'].includes(coverage.state)){
  conclusion='insufficient';next='confirm-active-configuration-and-pinned-versions';
 }else if(!rows.some(x=>x.state==='potential')&&!rows.some(x=>x.state==='unknown')){
  conclusion='no-static-candidate';next='check-effective-plugin-and-exact-url';
 }
 return {id:c.id??null,conclusion,next,mitm,rows,risks,structural,coverage};
}
module.exports={parse,match,diagnose,inventory};
if(require.main===module){
 const sources=inventory(process.argv[2]);
 const entries=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
 if(!Array.isArray(entries))throw Error('Expected redacted exchange list');
 console.log(JSON.stringify(entries.map(x=>diagnose(x,sources)),null,2));
}
