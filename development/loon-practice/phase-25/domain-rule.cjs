'use strict';
// Canonical DNS names only; no normalization, DNS, native policy execution.
const host=s=>typeof s==='string'&&s.length<=253&&s.split('.').length>=2&&/[a-z]/.test(s.split('.').at(-1))&&s.split('.').every(x=>x.length<=63&&/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(x)&&!/[^a-z0-9-]/.test(x));
const policies=new Set(['DIRECT','PROXY','REJECT','REJECT-IMG','REJECT-VIDEO','REJECT-DICT','REJECT-ARRAY','REJECT-DROP','REJECT-NO-DROP','REJECT-IMG-NO-DROP','REJECT-VIDEO-NO-DROP','REJECT-DICT-NO-DROP','REJECT-ARRAY-NO-DROP']);
function parse(raw){
 const unknown={status:'unknown',raw};
 if(typeof raw!=='string'||raw.length>768||/[\r\n\u2028\u2029]/.test(raw))return unknown;
 const p=raw.split(',').map(x=>x.trim());
 if(p.length<2||p.length>3||!['DOMAIN','DOMAIN-SUFFIX'].includes(p[0])||!host(p[1])||/^\d+(?:\.\d+){3}$/.test(p[1]))return unknown;
 const policy=p.length===2?'DIRECT':p[2];if(!policies.has(policy))return unknown;
 return {status:'supported',raw,type:p[0],domain:p[1],policy};
}
function match(rule,domain){
 if(rule?.status!=='supported'||!host(domain))return null;
 return rule.type==='DOMAIN'?domain===rule.domain:domain===rule.domain||domain.endsWith('.'+rule.domain);
}
function compare(before,after){
 const a=parse(before),b=parse(after);
 if(a.status!=='supported'||b.status!=='supported')return {status:'unknown'};
 // One-rule proof in canonical profile only. Use both base names and one fresh child.
 const candidates=[a.domain,b.domain,'q.'+a.domain,'q.'+b.domain].filter(host);
 for(const domain of new Set(candidates)){
  const x=match(a,domain)?a.policy:null,y=match(b,domain)?b.policy:null;
  if(x!==y)return {status:'different',witness:domain,before:x,after:y};
 }
 // At 252/253 character lengths there cannot be a canonical child; remain conservative.
 if(a.type!==b.type||a.domain!==b.domain||a.policy!==b.policy)return {status:'unknown'};
 return {status:'proved-equivalent'};
}
module.exports={parse,match,compare};
