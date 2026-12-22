'use strict';
const P=require('./loon-rule-parser.js'),U=require('./url-rule-proof.cjs');
function risk(pattern){
 if(typeof pattern!=='string'||pattern.length>4096)return ['budget-exceeded'];
 const flags=new Set(),stack=[];let inClass=false,last=null;
 if(pattern[0]!=='^'||pattern.at(-1)!=='$')flags.add('not-fully-anchored');
 for(let i=0;i<pattern.length;i++){
  const c=pattern[i];
  if(c==='\\'){if(/[1-9]/.test(pattern[i+1]||'')||pattern[i+1]==='k')flags.add('backreference-review');i++;last='atom';continue}
  if(inClass){if(c===']'){inClass=false;last='atom'}continue}
  if(c==='['){inClass=true;continue}
  if(c==='('){if(pattern[i+1]==='?'&&pattern[i+2]!==':')flags.add('assertion-or-special-group-review');stack.push({repeat:false,alt:false});if(pattern.slice(i+1,i+3)==='?:')i+=2;last=null;continue}
  if(c===')'){last=stack.pop()||null;continue}
  if(c==='|'){if(stack.length)stack.at(-1).alt=true;last=null;continue}
  if(c==='*'||c==='+'||c==='?'||c==='{'){
   if(last&&typeof last==='object'&&(last.repeat||last.alt))flags.add('quantified-complex-group-review');
   if(c==='{'&&pattern.indexOf('}',i)>=0)i=pattern.indexOf('}',i);
   for(const g of stack)g.repeat=true;last='quantified';continue;
  }
  if(c==='.'&&pattern[i+1]==='*')flags.add('wildcard-review');
  last='atom';
 }
 if(!flags.size)flags.add('no-listed-hints-not-certified-safe');
 return [...flags].sort();
}
function audit(input){
 if(!Array.isArray(input)||input.length>64)throw Error('bounded inventory required');
 return input.map(file=>{
  const lines=file.source.split(/\r?\n/),types=Object.create(null),defaults=Object.create(null),records=[];let section='';
  for(let i=0;i<lines.length;i++){
   let l=lines[i].trim();if(!l||l.startsWith('#')||l.startsWith(';'))continue;
   if(l.startsWith('[')&&l.endsWith(']')){section=l.toLowerCase();continue;}
   let dialect=section==='[argument]'?'argument':section==='[rewrite]'?(/^\w+ if /.test(l)?'rewrite-v2':'rewrite-legacy'):section==='[script]'?(/^(request|response|generic|cron|network-changed)\b/.test(l)?'script-v2':'script-legacy'):null;
   if(!dialect)continue;
   const p=P.parse(l,{dialect,types});
   const rec={line:i+1,dialect,parsed:p.ok,code:p.ok?null:p.code,regexes:[]};
   if(p.ok){
    const a=p.ast;
    if(a.kind==='argument'){types[a.name]=a.type;if(a.hasDefault)defaults[a.name]=a.defaultValue;}
    const visit=n=>{if(!n||typeof n!=='object')return;if(n.kind==='regex')rec.regexes.push({risk:risk(n.source),finiteProfile:!n.flags&&U.parseRule(n.source).status==='supported'});Object.values(n).forEach(visit)};
    visit(a);
   }
   records.push(rec);
  }
  return {path:file.path,sha:file.sha,counts:{recognized:records.filter(r=>r.parsed).length,unknown:records.filter(r=>!r.parsed).length,regex:records.reduce((sum,r)=>sum+r.regexes.length,0)},records};
 });
}
module.exports={risk,audit};
if(require.main===module){const input=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));console.log(JSON.stringify(audit(input),null,2));}
