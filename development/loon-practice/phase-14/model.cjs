'use strict';
// Analyze owned configuration metadata offline. No input regexp is compiled or executed.
const MAX_PLUGINS=120,MAX_ROWS=3000,MAX_FINDINGS=300,MAX_PATTERN=700;
function patternForm(input){
 if(typeof input!=='string'||!input.length||input.length>MAX_PATTERN)return null;
 let p=input.trim(),flags='';
 if(p[0]==='/'){const i=p.lastIndexOf('/');if(i<=0)return null;flags=p.slice(i+1);p=p.slice(1,i);}
 if(!p.startsWith('^')||!['','i'].includes(flags)||/[^\x20-\x7e]/.test(p))return null;
 p=p.slice(1);
 let kind='prefix';
 const qtails=['(?:\\?|$)','(?:\\?.*)?$','(?:\\?.*)?(?:$)'];
 const tail=qtails.find(x=>p.endsWith(x));
 if(tail){p=p.slice(0,-tail.length);kind='query-boundary';}
 else if(p.endsWith('$')&&!p.endsWith('\\$')){p=p.slice(0,-1);kind='exact';}
 // Only regex literals and their simple escape spellings.
 let literal='';
 for(let i=0;i<p.length;i++){
  const c=p[i];
  if(c==='\\'){const sub=p[++i];if(!['/','.','-','?','+','(',')','[',']','$','^','*','|','{','}'].includes(sub))return null;literal+=sub;}
  else if(/[.+?*^$()[\]{}|\s]/.test(c))return null;
  else literal+=c;
 }
 // Literal host must be exact, separated from its path (no suffix, no auth).
 const m=/^(https?):\/\/([A-Za-z0-9.-]+(?::[0-9]{1,5})?)(\/[^#\s]*)$/.exec(literal);
 if(!m||m[2].startsWith('.')||m[2].endsWith('.')||/[\\@]/.test(m[3]))return null;
 if(kind==='query-boundary'&&m[3].includes('?'))return null;
 return {scheme:m[1],authority:m[2],target:m[3],kind,insensitive:flags==='i'};
}
// For opaque paths, use an anchored mandatory literal origin only when there is
// no top-level alternation and all group/class delimiters are balanced.
function fixedOrigin(input){
 if(typeof input!=='string'||input.length>MAX_PATTERN)return null;
 let p=input.trim(),f='';
 if(p[0]==='/'){const i=p.lastIndexOf('/');if(i<=0)return null;f=p.slice(i+1);p=p.slice(1,i);}
 if(!['','i'].includes(f))return null;
 const m=/^\^(https?):(?:\\\/|\/)(?:\\\/|\/)((?:[A-Za-z0-9-]+\\\.)+[A-Za-z0-9-]+(?::[0-9]{1,5})?)(?:\\\/|\/)/.exec(p);
 if(!m||/^[?*+{]/.test(p.slice(m[0].length)))return null;
 let depth=0,inClass=false,escaped=false;
 for(const c of p){
  if(escaped){escaped=false;continue;}
  if(c==='\\'){escaped=true;continue;}
  if(c==='['&&!inClass){inClass=true;continue;}
  if(c===']'&&inClass){inClass=false;continue;}
  if(inClass)continue;
  if(c==='(')depth++;
  else if(c===')'){if(--depth<0)return null;}
  else if(c==='|'&&depth===0)return null;
 }
 if(depth||inClass||escaped)return null;
 return {scheme:m[1],authority:m[2].replace(/\\\./g,'.'),insensitive:f==='i'};
}
function noOriginOverlap(a,b){
 return Boolean(a&&b&&(a.scheme!==b.scheme||
    (a.insensitive||b.insensitive?a.authority.toLowerCase()!==b.authority.toLowerCase():a.authority!==b.authority)));
}
function langAccept(form,target){
 const d=form.insensitive?target.toLowerCase():target;
 const path=form.insensitive?form.target.toLowerCase():form.target;
 if(form.kind==='prefix')return d.startsWith(path);
 if(form.kind==='query-boundary')return d===path||d.startsWith(path+'?');
 return d===path;
}
function common(a,b){
 // Construct at most one conceptual witness. Never return it (could be private).
 if(!a||!b)return 'unknown';
 if(noOriginOverlap(a,b))return 'disjoint';
 const x=a.insensitive?a.target.toLowerCase():a.target,y=b.insensitive?b.target.toLowerCase():b.target;
 if(a.insensitive===b.insensitive) return langAccept(a,y)||langAccept(b,x)?'overlap':'disjoint';
 const cs=a.insensitive?b:a, ci=a.insensitive?a:b, q=cs.target;
 if(langAccept(ci,q))return 'overlap';
 if(cs.kind==='exact')return 'disjoint';
 const c=ci.target.toLowerCase(),lower=q.toLowerCase();
 if(!c.startsWith(lower))return 'disjoint';
 const extension=q+c.slice(q.length);
 return langAccept(cs,extension)&&langAccept(ci,extension)?'overlap':'disjoint';
}
function overlap(left,right){return noOriginOverlap(fixedOrigin(left),fixedOrigin(right))?'disjoint':common(patternForm(left),patternForm(right));}
const ENCODING=new Set(['accept-encoding','content-encoding','content-length','transfer-encoding','content-type','vary']);
function direction(a,b){
 if(a.role==='terminal'||b.role==='terminal')return (a.role==='terminal'&&a.phase==='response'||b.role==='terminal'&&b.phase==='response')?'synthetic-response-terminal':'request-terminal';
 if(a.role==='header'||b.role==='header'){
  if(a.role==='header'&&b.role==='header'&&a.phase===b.phase&&a.header&&a.header===b.header)return 'same-header-writer';
  if([[a,b],[b,a]].some(([h,w])=>h.role==='header'&&ENCODING.has(h.header)&&['body','script'].includes(w.role)&&(h.phase===w.phase||(h.phase==='request'&&w.phase==='response'&&h.header==='accept-encoding'))))return 'encoding-dependency';
  if(a.role==='header'&&b.role==='header'&&a.phase===b.phase&&(!a.header||!b.header))return 'header-name-unknown';
  return null;
 }
 if(a.phase!==b.phase||!['request','response'].includes(a.phase))return null;
 if(a.role==='script'&&b.role==='script')return 'first-complete-script';
 if([a.role,b.role].includes('script')&&[a.role,b.role].includes('body'))return 'body-writer-suppresses-script';
 if(a.role==='body'&&b.role==='body')return 'body-order-sensitive';
 return null;
}
function mask(a,b,settings,same){
 const left=a.flags??{},right=b.flags??{};
 // A name in another plugin is independent. Never compare across scopes.
 if(same&&Object.keys(left).some(k=>Object.hasOwn(right,k)&&left[k]!==right[k])&&!a.opaque&&!b.opaque)return 'mutually-exclusive';
 let unspecified=Boolean(a.opaque||b.opaque);
 for(const row of [a,b]){
  const flags=row.flags??{}, map=settings&&Object.hasOwn(settings,row.source)?settings[row.source]:null;
  for(const [k,want] of Object.entries(flags)){
   if(!map||!Object.hasOwn(map,k)||typeof map[k]!=='boolean'){unspecified=true;continue;}
   if(map[k]!==want&&!row.opaque)return 'inactive';
  }
 }
 return unspecified?'unknown':'eligible';
}
function domainIntersection(a,b){
 const d=x=>typeof x==='string'&&/^[A-Za-z0-9.-]+$/.test(x)&&!x.startsWith('.')&&!x.endsWith('.')?x.toLowerCase():null;
 const x=d(a.domain),y=d(b.domain);
 if(!x||!y)return 'unknown';
 const ax=a.kind==='suffix', by=b.kind==='suffix';
 return x===y||ax&&y.endsWith('.'+x)||by&&x.endsWith('.'+y)?'overlap':'disjoint';
}
function analyze(configs,{settings=null,order=null}={}){
 if(!Array.isArray(configs)||configs.length>MAX_PLUGINS)throw Error('bounded plugin count exceeded');
 const ids=new Set(),by=new Map(),seen=new Map(),networkSeen=new Map(),buckets={'high-static':[],knownReview:[],review:[],info:[]};let totalFindings=0;const counts={pluginPairs:0,actionPairs:0,disjoint:0,overlap:0,unknown:0,inactive:0,conditional:0,exactDuplicates:0,routePolicy:0,dnsUnknown:0,mitmOverlap:0,mitmRouteOverlap:0,unknownLines:0,reportOmitted:0};
 if(configs.some(c=>typeof c.id!=='string'||! /^[a-zA-Z0-9_-]{1,63}$/.test(c.id)||ids.has(c.id)||(ids.add(c.id),false)))throw Error('unique plugin ID required');
 if(order!==null&&(!Array.isArray(order)||order.length!==ids.size||new Set(order).size!==ids.size||order.some(x=>!ids.has(x))))throw Error('incomplete load order');
 const rank=order&&new Map(order.map((x,i)=>[x,i]));
 const pos=x=>({plugin:x.source,line:x.line,phase:x.phase});
 const add=(code,severity,urlEvidence,a,b,condition='eligible',pairOrder=true)=>{
  totalFindings++; const rows=buckets[severity==='review'&&urlEvidence==='overlap'?'knownReview':severity]; if(rows.length===MAX_FINDINGS)return;
  const orderStatus=!pairOrder?'not-modeled':a.source===b.source?(a.line===b.line?(Number.isInteger(a.actionIndex)&&Number.isInteger(b.actionIndex)&&a.actionIndex!==b.actionIndex?(a.actionIndex<b.actionIndex?'left-first':'right-first'):'same-line-unknown'):(a.line<b.line?'left-first':'right-first')):rank===null?'unknown':rank.get(a.source)<rank.get(b.source)?'left-first':'right-first';
  const suggestion=({
   'first-complete-script':'核对实际装载顺序；让同一响应只有一个明确正文处理者。',
   'body-writer-suppresses-script':'以单正文处理者为候选，先做关闭与保护功能对照。',
   'body-order-sensitive':'用相同输入交换顺序，检查保留项与分页；不能只凭重叠判故障。',
   'request-terminal':'确认该请求早终止后，下游阶段是否应当执行。',
   'synthetic-response-terminal':'配置写在响应阶段，但受支持的 Mock 可在上游前生成响应；按试验记录判断。',
   'unbounded-path-prefix':'裸路径前缀不约束后续字符；用相似路径样本对照，不自动缩规则。',
   'same-header-writer':'对照头部目的与值，避免多个写入者改同一头。',
   'encoding-dependency':'仅检查已授权且可读的响应编码与头部一致性，不调整安全设置。',
   'header-name-unknown':'解析头部规则后再确认；未知动作不推断。',
   'exact-duplicate':'先核对来源与实际启用状态；报告本身不删规则。',
   'shared-mitm-metadata':'共用域名不等于冲突；只核对已授权加载配置。',
   'mitm-route-scope':'域名范围重叠不证明实际分流或拦截；核对最终配置。',
   'different-route-policy':'比较实际分流优先级和启用状态，不自动改策略。',
   'opaque-route-metadata':'通配符或未知语法未被解释，不下结论。'
  })[code]??'核对规则行号、真实开关及具体路由。';
  rows.push({code,severity,urlEvidence,condition,order:orderStatus,left:pos(a),right:pos(b),suggestion});
 };
 let n=0;
 for(const c of configs){
  counts.unknownLines+=c.unknown?.length??0;
  const rows=(c.rows??[]).map(r=>({...r,source:c.id,form:r.routeOpaque?null:patternForm(r.pattern),origin:r.routeOpaque?null:fixedOrigin(r.pattern)}));
  const mitm=(c.metadata?.mitm??[]).map(r=>({...r,source:c.id,phase:'network'})),route=(c.metadata?.route??[]).map(r=>({...r,source:c.id,phase:'network'}));
  n+=rows.length+mitm.length+route.length;if(n>MAX_ROWS)throw Error('bounded declaration count exceeded');
  by.set(c.id,{rows,mitm,route});
  for(const [kind,list] of [['mitm',mitm],['route',route]])for(const row of list)if(row.ruleKey){
   const k=kind+':'+row.ruleKey, previous=networkSeen.get(k);
   if(previous){counts.exactDuplicates++;add('exact-duplicate','info','metadata-only',previous,row,'metadata-only',false);}
   else networkSeen.set(k,row);
  }
  for(const row of rows)if(row.form?.kind==='prefix'&&!row.form.target.endsWith('/'))add('unbounded-path-prefix','review','scope-width',row,row,row.opaque?'unknown':'eligible',false);
  for(const row of rows)if(row.ruleKey&&row.pattern){
   const k=JSON.stringify([row.phase,row.role,row.pattern,row.declarationKey??row.ruleKey,Object.entries(row.flags??{}).sort(),row.opaque]);
   if(seen.has(k)){const a=seen.get(k);if(a.source===row.source&&a.line===row.line)continue;counts.exactDuplicates++;add('exact-duplicate','review',row.form?'overlap':'unknown',a,row,mask(a,row,settings,a.source===row.source));}
   else seen.set(k,row);
  }
 }
 const names=[...ids];
 for(let i=0;i<names.length;i++)for(let j=i;j<names.length;j++){
  const a=by.get(names[i]),b=by.get(names[j]),same=i===j;if(!same)counts.pluginPairs++;
  for(let x=0;x<a.rows.length;x++)for(let y=same?x+1:0;y<b.rows.length;y++){
   const l=a.rows[x],r=b.rows[y],why=direction(l,r);if(!why)continue;
   counts.actionPairs++;const cond=mask(l,r,settings,same);if(cond==='mutually-exclusive'||cond==='inactive'){counts.inactive++;continue;}
   const hit=noOriginOverlap(l.origin,r.origin)?'disjoint':common(l.form,r.form);counts[hit]++;
   if(hit==='disjoint')continue;
   if(cond==='unknown')counts.conditional++;
   add(why,hit==='unknown'||cond==='unknown'?'review':['encoding-dependency','same-header-writer','synthetic-response-terminal'].includes(why)?'review':'high-static',hit,l,r,cond);
  }
  if(!same)for(const p of a.mitm)for(const q of b.mitm){const z=domainIntersection(p,q);if(z==='overlap'){counts.mitmOverlap++;add('shared-mitm-metadata','info',z,p,q,'metadata-only',false);}else if(z==='unknown'){counts.dnsUnknown++;add('opaque-route-metadata','review',z,p,q,'metadata-only',false);}}
  if(!same)for(const [ma,rb] of [[a.mitm,b.route],[b.mitm,a.route]])for(const p of ma)for(const q of rb){const z=domainIntersection(p,q);if(z==='overlap'){counts.mitmRouteOverlap++;add('mitm-route-scope','info',z,p,q,'metadata-only',false);}else if(z==='unknown')counts.dnsUnknown++;}
  for(let x=0;x<a.route.length;x++)for(let y=same?x+1:0;y<b.route.length;y++){const p=a.route[x],q=b.route[y],z=domainIntersection(p,q);if(z==='unknown')counts.dnsUnknown++;else if(z==='overlap'&&p.policyKey&&q.policyKey&&p.policyKey!==q.policyKey){counts.routePolicy++;add('different-route-policy','review',z,p,q,'metadata-only',false);}}
 }
 const findings=[...buckets['high-static'],...buckets.knownReview,...buckets.review,...buckets.info].slice(0,MAX_FINDINGS);
 counts.reportOmitted=totalFindings-findings.length;
 return {evidence:'static-only',declaredPlugins:ids.size,declaredRows:n,loadOrder:order===null?'unknown':'supplied',settings:settings===null?'unknown':'supplied-partial',counts,findings};
}
module.exports={patternForm,fixedOrigin,langAccept,overlap,domainIntersection,analyze,MAX_PLUGINS,MAX_ROWS,MAX_FINDINGS};
