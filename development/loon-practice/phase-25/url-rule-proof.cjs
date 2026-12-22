'use strict';
const MAX_PATTERN=8192, MAX_BRANCHES=32;
const QUERY=String.raw`\?[A-Za-z0-9._~%=&+\-]*`;
const OPTIONAL='(?:'+QUERY+')?';
const PREFIX='https://';
const unknown=reason=>({status:'unknown',reason});
const keyOf=r=>r.host+r.path;
const bits=q=>q==='none'?1:q==='required'?2:q==='optional'?3:0;
const mode=b=>b===1?'none':b===2?'required':'optional';
function hostOK(host){
 if(typeof host!=='string'||host.length>149)return false;
 const parts=host.split('.');
 return parts.length>=2&&parts.length<=6&&parts.every(s=>s.length>=1&&s.length<=24&&
  /^[a-z0-9]/.test(s)&&/[a-z0-9]$/.test(s)&&!/[^a-z0-9-]/.test(s));
}
function pathOK(path){
 if(typeof path!=='string'||!path.startsWith('/')||path.length>200)return false;
 if(path==='/')return true;
 const parts=path.slice(1).split('/');
 return parts.length<=8&&parts.every(s=>s.length>=1&&s.length<=24&&!/[^a-z0-9-]/.test(s));
}
function merge(rows){
 const store=new Map();
 for(const r of rows){
  const key=keyOf(r), old=store.get(key);
  store.set(key,{host:r.host,path:r.path,query:mode(bits(r.query)|(old?bits(old.query):0))});
 }
 return [...store.keys()].sort().map(key=>store.get(key));
}
function parseRule(pattern){
 const bad=()=>unknown('unsupported-pattern');
 if(typeof pattern!=='string'||pattern.length>MAX_PATTERN||!pattern.startsWith('^')||!pattern.endsWith('$')||
  /[\r\n\u2028\u2029]/.test(pattern))return bad();
 let body=pattern.slice(1,-1);
 const union=body.startsWith('(?:')&&body.endsWith(')');
 if(union)body=body.slice(3,-1);
 const branches=body.split('|');
 if(branches.length>MAX_BRANCHES||(!union&&branches.length!==1))return bad();
 const rows=[];
 for(let branch of branches){
  branch=branch.split(String.raw`\/`).join('/');
  if(!branch.startsWith(PREFIX))return bad();
  let query='none';
  if(branch.endsWith(OPTIONAL)){branch=branch.slice(0,-OPTIONAL.length);query='optional';}
  else if(branch.endsWith(QUERY)){branch=branch.slice(0,-QUERY.length);query='required';}
  const cut=branch.indexOf('/',PREFIX.length);
  if(cut<0)return bad();
  const host=branch.slice(PREFIX.length,cut).split(String.raw`\.`).join('.');
  const path=branch.slice(cut);
  if(!hostOK(host)||!pathOK(path)||host.split('.').join(String.raw`\.`)!==branch.slice(PREFIX.length,cut))return bad();
  rows.push({host,path,query});
 }
 return {status:'supported',routes:merge(rows)};
}
function patternFromRoutes(routes){
 const bad=()=>unknown('invalid-routes');
 if(!Array.isArray(routes)||routes.length<1||routes.length>MAX_BRANCHES)return bad();
 const rows=[];
 for(let i=0;i<routes.length;i++){
  const d=Object.getOwnPropertyDescriptor(routes,String(i));
  if(!d||!Object.prototype.hasOwnProperty.call(d,'value'))return bad();
  const r=d.value;
  if(!r||typeof r!=='object'||Array.isArray(r))return bad();
  const values=['host','path','query'].map(k=>Object.getOwnPropertyDescriptor(r,k));
  if(values.some(v=>!v||!Object.prototype.hasOwnProperty.call(v,'value')))return bad();
  const [host,path,query]=values.map(v=>v.value);
  if(!hostOK(host)||!pathOK(path)||!bits(query))return bad();
  rows.push({host,path,query});
 }
 const branches=merge(rows).map(r=>PREFIX+r.host.split('.').join(String.raw`\.`)+r.path+
  (r.query==='required'?QUERY:r.query==='optional'?OPTIONAL:''));
 const pattern=branches.length===1?'^'+branches[0]+'$':'^(?:'+branches.join('|')+')$';
 return pattern.length>MAX_PATTERN?bad():{status:'generated',pattern};
}
function compareRules(before,after){
 const a=parseRule(before),b=parseRule(after);
 if(a.status!=='supported'||b.status!=='supported')return unknown('unsupported-pattern');
 const toMap=r=>new Map(r.routes.map(x=>[keyOf(x),bits(x.query)]));
 const aa=toMap(a),bb=toMap(b);
 for(const key of [...new Set([...aa.keys(),...bb.keys()])].sort()){
  for(const bit of [1,2]){
   const before=Boolean((aa.get(key)||0)&bit),after=Boolean((bb.get(key)||0)&bit);
   if(before!==after)return {status:'different',witness:PREFIX+key+(bit===2?'?':''),before,after};
  }
 }
 return {status:'proved-equivalent'};
}
module.exports={parseRule,patternFromRoutes,compareRules};
