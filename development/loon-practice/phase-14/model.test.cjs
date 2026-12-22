'use strict';
const {test}=require('node:test'), A=require('node:assert/strict'), M=require('./model.cjs'),{parseConfig}=require('./parser.cjs');
const R=String.raw;
const base=R`^https:\/\/example\.invalid\/api`, lane=base+R`(?:\?|$)`, end=base+'$';
const v=(p,flag='')=>'/'+p+'/'+flag;
const row=(phase='response',role='body',pattern=v(lane),flags={},details={})=>({line:2,phase,role,pattern,flags,...details});
const pack=(id,rows,metadata={mitm:[],route:[]})=>({id,rows,metadata,unknown:[]});
test('labeled subset oracle incl query order, percent slash, path case, port and boundary',()=>{
 const label=[
   [v(end),v(lane),'overlap'],[v(end),v(base+'x$'),'disjoint'],[v(base),v(base+'x$'),'overlap'],
   [v(lane),v(base+'x$'),'disjoint'],[v(base+'/$'),v(end),'disjoint'],
   [v(end.replace('https','http')),v(end),'disjoint'],
   [v(end.replace('invalid','invalid:443')),v(end),'disjoint'],
   [v(end.replace('invalid','invalid.evil')),v(end),'unknown'], // unescaped regex dot remains opaque
   [v(R`^https:\/\/example\.invalid\.other\/api$`),v(end),'disjoint'],
   [v(base.replace('api','Api')+'$','i'),v(end),'overlap'],
   [v(base.replace('api','Api')+'$'),v(end),'disjoint'],
   [v(base+R`\?a=1&b=2$`),v(base+R`\?b=2&a=1$`),'disjoint'],
   [v(base+R`\?a=1&a=2$`),v(base+R`\?a=2&a=1$`),'disjoint'],
   [v(base+R`%2Ftest$`),v(base+R`\/test$`),'disjoint'],
   [v(base+R`\?a=1$`),v(lane),'overlap'],
   [v(base+'[abc]+$'),v(end),'unknown'],
   [v(base+'[abc]+$'),v(base+'[abc]+$'),'unknown'],
   [v(base+'(?!admin)$'),v(end),'unknown'],
   [v(end,'g'),v(end),'unknown']
 ];
 for(const [x,y,w] of label){A.equal(M.overlap(x,y),w,x+' against '+y);A.equal(M.overlap(y,x),w);}
});
test('normal multi-stage, early mock, explicit encoding dependency and header clash',()=>{
 const a=pack('a',[row('request','header',v(end),{},{header:'accept-encoding'}),row('response','header',v(end),{},{line:3,header:'content-type'})]);
 const b=pack('b',[row('response','body',v(end)),row('response','header',v(end),{},{line:3,header:'content-type'})]);
 const c=M.analyze([a,b]);
 A(c.findings.some(f=>f.code==='encoding-dependency'));A(c.findings.some(f=>f.code==='same-header-writer'));
 A(!M.analyze([pack('a',[row('request','header',v(end),{},{header:'x-ui'})]),pack('b',[row('response','script',v(end))])]).findings.length);
 A(M.analyze([pack('a',[row('response','terminal',v(end))]),pack('b',[row('request','script',v(end))])]).findings.some(f=>f.code==='synthetic-response-terminal'));
});
test('load order explicit, not inferred from supplied file order; inactive and same-name plugin switches',()=>{
 const one=pack('x',[row('response','script',v(end),{clean:true})]);
 const two=pack('y',[row('response','script',v(end),{clean:false})]);
 A.equal(M.analyze([one,two]).findings[0].order,'unknown');
 A.equal(M.analyze([one,two],{order:['y','x']}).findings[0].order,'right-first');
 A.equal(M.analyze([one,two],{settings:{x:{clean:false}}}).counts.inactive,1);
 A.equal(M.analyze([pack('x',[...one.rows,...two.rows])]).counts.inactive,1);
 A.throws(()=>M.analyze([one,two],{order:['x','x']}));
});
test('unrecognized OR may not prove disjoint, legacy matching stays opaque',()=>{
 const a=parseConfig('[Rewrite]\nresponse if ${url} ~= '+v(end)+' || ${ad} == true then response.json.jq(".")',{name:'a'});
 const b=pack('b',[row('response','body',v(base+'x$'))]);
 A.equal(a.rows[0].routeOpaque,true);
 A.equal(M.analyze([{...a,id:'a'},b]).counts.unknown,1);
 const old=parseConfig('[Script]\nhttp-response '+end+' script-path=never',{name:'a'});
 A.equal(old.rows[0].routeOpaque,true);
 A.equal(M.analyze([{...old,id:'a'},b]).counts.unknown,1);
});
test('unknown head details cannot imply same writer; same line duplicate actions not duplicate rules',()=>{
 const first=pack('a',[row('response','header',v(end))]),second=pack('b',[row('response','header',v(end))]);
 A.equal(M.analyze([first,second]).findings[0].code,'header-name-unknown');
 const d={ruleKey:'static-hash',declarationKey:'decl-a'};const one=pack('a',[row('response','body',v(end),{},d),row('response','body',v(end),{},d)]);
 A.equal(M.analyze([one]).counts.exactDuplicates,0);
 A.equal(M.analyze([one,pack('b',[row('response','body',v(end),{},d)])]).counts.exactDuplicates,1);
 A.equal(M.analyze([one,pack('b',[row('response','body',v(end),{},{...d,declarationKey:'different options'})])]).counts.exactDuplicates,0);
});
test('domain exact/suffix boundary, metadata only, not a clinical routing decision',()=>{
 A.equal(M.domainIntersection({kind:'suffix',domain:'example.invalid'},{domain:'evil-example.invalid'}),'disjoint');
 A.equal(M.domainIntersection({kind:'suffix',domain:'example.invalid'},{domain:'sub.example.invalid'}),'overlap');
 A.equal(M.domainIntersection({domain:'*.example.invalid'},{domain:'sub.example.invalid'}),'unknown');
 const one=pack('a',[],{mitm:[{domain:'a.example.invalid',line:1}],route:[{domain:'example.invalid',line:3,kind:'suffix',policyKey:'a'}]});
 const two=pack('b',[],{mitm:[{domain:'a.example.invalid',line:2}],route:[{domain:'a.example.invalid',line:4,policyKey:'b'}]});
 const m=M.analyze([one,two]);A.equal(m.counts.mitmOverlap,1);A.equal(m.counts.routePolicy,1);A.equal(m.counts.mitmRouteOverlap,2);A.equal(m.evidence,'static-only');
 A(!JSON.stringify(m).includes('example.invalid'));
});
test('80 plugins 3160 pairs: independent simplistic exact route oracle, dense and opaque budgets',()=>{
 const suites=['sparse','dense','opaque'];
 for(const scenario of suites){
  const p=Array.from({length:80},(_,i)=>pack('id'+i,[row('response','body',scenario==='opaque'?v(base+'[abc]+$'):v(base+(scenario==='sparse'?(i%10):'')+'$'))]));
  const m=M.analyze(p);A.equal(m.counts.pluginPairs,3160);A.equal(m.counts.actionPairs,3160);
  let equal=0;for(let i=0;i<80;i++)for(let j=i+1;j<80;j++)if(scenario==='dense'||scenario==='sparse'&&i%10===j%10)equal++;
  A.equal(m.counts.overlap,equal);A.equal(m.counts.unknown,scenario==='opaque'?3160:0);
  A(m.findings.length<=M.MAX_FINDINGS);A.deepEqual(M.analyze([...p].reverse()).counts,m.counts);
 }
 A.throws(()=>M.analyze(Array.from({length:121},(_,i)=>pack('id'+i,[]))));
});
test('preserve high-priority findings even after report cap; no payload reflection',()=>{
 const pattern=v(base+'[abc]+$');
 const p=Array.from({length:30},(_,i)=>pack('opaque'+i,[row('response','body',pattern)]));
 p.push(pack('lastone',[row('response','script',v(end))]),pack('lasttwo',[row('response','body',v(end))]));
 const result=M.analyze(p);A(result.counts.reportOmitted>0);A.equal(result.findings[0].severity,'high-static');
 A(!JSON.stringify(result).includes('example.invalid'));
});
test('mandatory fixed origin can prove disjoint even when path opaque; an alternative cannot',()=>{
 const other=R`^https:\/\/other\.invalid\/[a-z]+$`;
 const unknown=R`^https:\/\/example\.invalid\/(abc|xyz)[0-9]+$`;
 A.equal(M.overlap(v(other),v(unknown)),'disjoint');
 A.equal(M.overlap(v(other),v(unknown+'|'+other)),'unknown');
 A.equal(M.overlap(v(other,'m'),v(unknown)),'unknown');
 A.equal(M.overlap(v(other),v(R`^https:\/\/example\.invalid\/?anything$`)),'unknown');
 A.equal(M.overlap(v(other),v(base+'[abc]+$')),'disjoint');
});
test('query-marker with end guard is opaque rather than arbitrary query; action indices preserve same-line order',()=>{
 A.equal(M.overlap(v(base+R`(?:\?|$)$`),v(base+R`\?x$`)),'unknown');
 const c=parseConfig('[Rewrite]\nresponse if ${url} ~= '+v(end)+' then response.json.add("key", 1) | response.json.delete("other")',{name:'chain'});
 A.equal(M.analyze([{...c,id:'chain'}]).findings.find(x=>x.code==='body-order-sensitive').order,'left-first');
 A.equal(M.analyze([pack('a',[row('response','header',v(end),{},{header:'accept-encoding'})]),pack('b',[row('request','script',v(end))])]).findings.length,0);
});
test('unsupported predicate cannot warrant disjoint; Unicode Loon folding is unknown',()=>{
 const weird=parseConfig('[Rewrite]\nresponse if '+'$'+'{url} ~= '+v(end)+' && X ? Y : Z then response.json.jq(".")',{name:'weird'});
 A.equal(weird.rows[0].routeOpaque,true);
 A.equal(M.analyze([{...weird,id:'weird'},pack('other',[row('response','body',v(base+'x$'))])]).counts.unknown,1);
 A.equal(M.patternForm(v(base+'é$','i')),null);
});

test('known URL intersection with unknown toggles precedes opaque review under report truncation',()=>{
 const input=Array.from({length:30},(_,i)=>pack('prefix'+i,[row('response','body',v(base+'[abc]+$'))]));
 input.push(pack('explicit-a',[row('response','script',v(end),{maybe:true})]),pack('explicit-b',[row('response','body',v(end))]));
 const report=M.analyze(input);A(report.counts.reportOmitted>0);A.equal(report.findings[0].urlEvidence,'overlap');
});
